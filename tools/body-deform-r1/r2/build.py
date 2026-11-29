"""Build the wrist-strip rig from a losslessly decoded, fingerprinted v3r3 GLB."""
import argparse
import hashlib
import importlib.util
import json
import struct
import sys
from pathlib import Path

import numpy as np

here = Path(__file__).resolve().parent
lib = importlib.util.spec_from_file_location("coach_build", here.parent / "candidate-build.py")
shared = importlib.util.module_from_spec(lib)
lib.loader.exec_module(shared)


def compact(doc, blob):
    # This frozen source has a single static mesh and no textures or animations.
    # Remove superseded attributes while copying each surviving view verbatim.
    if any(key in doc for key in ('animations','images')) or any('targets' in p for m in doc['meshes'] for p in m['primitives']):
        raise ValueError('Unsupported source for static skeleton compaction')
    refs=[]
    for mesh in doc['meshes']:
        for prim in mesh['primitives']:
            refs.append((prim,'indices'))
            refs.extend((prim['attributes'],key) for key in prim['attributes'])
    refs.extend((skin,'inverseBindMatrices') for skin in doc['skins'])
    retained=sorted({owner[key] for owner,key in refs})
    new_indices={old:new for new,old in enumerate(retained)}
    for owner,key in refs:
        owner[key]=new_indices[owner[key]]
    doc['accessors']=[doc['accessors'][i] for i in retained]
    if any('sparse' in a for a in doc['accessors']):
        raise ValueError('Unexpected sparse attribute')
    views=doc['bufferViews']
    keep=sorted({a['bufferView'] for a in doc['accessors']})
    remap={old:new for new,old in enumerate(keep)}
    dst=bytearray()
    doc['bufferViews']=[]
    for old in keep:
        v=views[old].copy()
        off=v.get('byteOffset',0)
        v['byteOffset']=len(dst)
        dst.extend(shared.pad(blob[off:off+v['byteLength']]))
        doc['bufferViews'].append(v)
    for accessor in doc['accessors']:
        accessor['bufferView']=remap[accessor['bufferView']]
    doc['buffers']=[dict(byteLength=len(dst))]
    return dst


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('decoded',type=Path)
    ap.add_argument('outdir',type=Path)
    ap.add_argument('--start',type=float,default=-.034)
    ap.add_argument('--end',type=float,default=.050)
    ap.add_argument('--steps',type=int,default=14)
    ap.add_argument('--volume-gain',type=float,default=.018)
    args = ap.parse_args(sys.argv[sys.argv.index('--')+1:])
    if not (-.04 <= args.start < 0 < args.end < .11) or not (3 <= args.steps <= 96) or not (0 <= args.volume_gain <= .1):
        raise ValueError('Invalid wrist-strip dimensions')
    args.outdir.mkdir(parents=True,exist_ok=True)
    output=args.outdir/'coach-v4-candidate-r2.glb'
    rules_path=args.outdir/'coach-v4-candidate-r2.rules.json'
    receipt=args.outdir/'coach-v4-candidate-r2.build.json'
    if any(p.exists() for p in [output,rules_path,receipt]):
        raise FileExistsError('Use a new output directory')
    decoded_hash=hashlib.sha256(args.decoded.read_bytes()).hexdigest()
    if decoded_hash!='f06037411184b833b0cd579b04408f61a89a4793f8f21820f9dbce48d2a97344':
        raise ValueError('The decoded artifact does not match candidate-decode.mjs output for v3r3')
    g=shared.MeshFile(args.decoded)
    doc=g.doc
    if doc['asset']['extras']['sourceSha256']!=shared.SOURCE:
        raise ValueError('Expected approved v3r3 source')
    # Keep original quantized positions/normals, material attributes, index
    # order and every original inverse bind. Append only updated skin weights.
    g.views=doc['bufferViews'].copy()
    g.accessors=doc['accessors'].copy()
    g.out=bytearray(g.source)
    skin=doc['skins'][0]
    main_ids=skin['joints'].copy()
    names=[doc['nodes'][i]['name'] for i in main_ids]
    base=np.array([doc['nodes'][i]['translation'] for i in main_ids])
    inv=g.read(skin['inverseBindMatrices']).reshape(-1,4,4).transpose(0,2,1)
    all_inv=list(inv)
    scale=inv[0,0,0]
    shift=inv[0,:3,3]+base[0]
    # Source bones are scene siblings until the movement player attaches them.
    # This identity node declares the common root required by glTF validators.
    root=len(doc['nodes'])
    doc['nodes'].append(dict(name='CoachRigRoot',children=main_ids.copy()))
    roots=doc['scenes'][0]['nodes']
    doc['scenes'][0]['nodes']=[root]+[idx for idx in roots if idx not in main_ids]
    skin['skeleton']=root
    chains=[]
    rules=dict(schema='posehub.wrist-strip/2',sourceSha256=shared.SOURCE,chains=[],volumeGain=args.volume_gain,
        volumeCurve='sin(pi * station) * smoothstep(volumeTwistDegrees, absTwist) * min(1, squared half-angle sine of swing plus squared half-angle sine of twist)',
        volumeTwistDegrees=[30,100],
        palmDrive=dict(endM=min(.020,args.end),twistDegrees=[30,85]))
    for side in ['left','right']:
        fore,hand=[names.index(side+n) for n in ('Forearm','Hand')]
        length=base[hand]-base[fore]
        axis=length/np.linalg.norm(length)
        ids=[fore]
        helpers=[]
        for k in range(1,args.steps):
            f=k/args.steps
            name=f'{side}WristStripR2_{k:02d}'
            node=len(doc['nodes'])
            doc['nodes'].append(dict(name=name,translation=length.tolist()))
            doc['nodes'][main_ids[fore]].setdefault('children',[]).append(node)
            ids.append(len(skin['joints']))
            skin['joints'].append(node)
            all_inv.append(inv[hand].copy())
            helpers.append(dict(name=name,twist=f,bend=f))
        ids.append(hand)
        chains.append((fore,hand,axis,np.array(ids)))
        rules['chains'].append(dict(source=side+'Forearm',target=side+'Hand',axis=axis.tolist(),
            intervalM=[args.start,args.end],angleDegrees=[-180,180],helpers=helpers))
    counts=dict()
    for p in doc['meshes'][0]['primitives']:
        a=p['attributes']
        oldj=g.read(a['JOINTS_0']); oldw=g.read(a['WEIGHTS_0'])
        pos=np.maximum(-1,g.read(a['POSITION']).astype('f8')/32767)*scale+shift
        js=oldj.copy(); ws=oldw.copy()
        changed=np.zeros(len(pos),bool)
        for fore,hand,axis,stations in chains:
            s=(pos-base[hand])@axis
            wf=np.where(oldj==fore,oldw,0).sum(1); wh=np.where(oldj==hand,oldw,0).sum(1)
            mask=(s>args.start)&(s<args.end)&((wf+wh)==255)
            idx=np.flatnonzero(mask)
            fraction=np.clip((s[idx]-args.start)/(args.end-args.start),0,1)*args.steps
            lo=np.minimum(np.floor(fraction).astype(int),args.steps-1)
            w1=np.rint(255*(fraction-lo)).astype(np.uint8)
            js[idx]=0
            ws[idx]=0
            js[idx,0]=stations[lo]
            js[idx,1]=stations[lo+1]
            ws[idx,0]=255-w1
            ws[idx,1]=w1
            js[idx[:,None],[0,1]]=np.where(ws[idx,:2]>0,js[idx,:2],0)
            changed[idx]=True
        if changed.any():
            a['JOINTS_0']=g.attribute(js,'VEC4',5121,34962)
            a['WEIGHTS_0']=g.attribute(ws,'VEC4',5121,34962)
            g.accessors[a['WEIGHTS_0']]['normalized']=True
        counts[str(len(counts))]=int(changed.sum())
    skin['inverseBindMatrices']=g.attribute(np.array(all_inv).transpose(0,2,1).reshape(-1,16),'MAT4',5126)
    doc.update(bufferViews=g.views, accessors=g.accessors,buffers=[dict(byteLength=len(g.out))])
    g.out=compact(doc,g.out)
    raw=shared.pad(json.dumps(doc,separators=(',',':')).encode(),b' ')
    with output.open('xb') as stream:
        stream.write(struct.pack('<4sIIII',b'glTF',2,28+len(raw)+len(g.out),len(raw),0x4e4f534a))
        stream.write(raw)
        stream.write(struct.pack('<I4s',len(g.out),b'BIN\0'))
        stream.write(g.out)
    rules_path.write_text(json.dumps(rules,indent=2)+'\n',encoding='utf8',newline='\r\n')
    receipt.write_text(json.dumps(dict(modelSha256=hashlib.sha256(output.read_bytes()).hexdigest(),
        rulesSha256=hashlib.sha256(rules_path.read_bytes()).hexdigest(),changedVerticesByPrimitive=counts,
        inputSha256=shared.SOURCE,baseBones=len(names),addedBones=len(all_inv)-len(names),addedVertices=0,
        triangles=263299),indent=2)+'\n',encoding='utf8',newline='\r\n')


if __name__=='__main__':
    main()
