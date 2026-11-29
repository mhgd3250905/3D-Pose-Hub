"""Build an additive v4 experiment from the lossless candidate-decode output in Blender."""
import argparse
import hashlib
import json
import math
import struct
import sys
from pathlib import Path
import bpy
import numpy as np

SOURCE = 'ce9b7f1fcde5a780a1ef48af93ab558ef71a135ff582009f51d905b548a54e52'
DTYPES = {5121:'<u1', 5122:'<i2', 5123:'<u2', 5125:'<u4', 5126:'<f4'}
WIDTHS = {'SCALAR':1, 'VEC3':3, 'VEC4':4, 'MAT4':16}


def unit(vector):
    return vector / np.maximum(np.linalg.norm(vector, axis=-1, keepdims=True), 1e-15)


def pad(data, fill=b'\0'):
    return data + fill * (-len(data) % 4)


class MeshFile:
    def __init__(self, source):
        raw = source.read_bytes()
        n = struct.unpack_from('<I', raw, 12)[0]
        self.doc = json.loads(raw[20:20+n])
        self.source = raw[28+n:]
        self.out = bytearray()
        self.views, self.accessors = [], []

    def read(self, idx):
        a = self.doc['accessors'][idx]
        v = self.doc['bufferViews'][a['bufferView']]
        dt = np.dtype(DTYPES[a['componentType']])
        width = WIDTHS[a['type']]
        return np.ndarray((a['count'], width), dt, self.source, v.get('byteOffset',0)+a.get('byteOffset',0),
                          (v.get('byteStride',dt.itemsize*width),dt.itemsize)).copy()

    def view(self, array, target=None):
        data = np.ascontiguousarray(array).tobytes()
        v = dict(buffer=0, byteOffset=len(self.out), byteLength=len(data))
        if target:
            v['target'] = target
        self.views.append(v)
        self.out.extend(pad(data))
        return len(self.views)-1

    def attribute(self, array, kind, dtype, target=None, bounds=False, sparse=False):
        data = np.ascontiguousarray(array, dtype=np.dtype(DTYPES[dtype]))
        a = dict(componentType=dtype, type=kind, count=len(data))
        if bounds:
            a.update(min=data.min(axis=0).tolist(), max=data.max(axis=0).tolist())
        if sparse:
            nonzero = np.flatnonzero(np.any(data != 0, axis=1))
            if len(nonzero):
                a['sparse'] = dict(count=len(nonzero), indices=dict(bufferView=self.view(nonzero.astype('<u4')),
                                                                  componentType=5125),
                                   values=dict(bufferView=self.view(data[nonzero])))
        else:
            a['bufferView'] = self.view(data, target)
        self.accessors.append(a)
        return len(self.accessors)-1

    def write(self, output):
        doc = self.doc
        doc.update(accessors=self.accessors, bufferViews=self.views, buffers=[dict(byteLength=len(self.out))])
        doc.pop('extensionsRequired', None)
        doc.pop('extensionsUsed', None)
        enc = pad(json.dumps(doc, separators=(',',':')).encode(), b' ')
        header = struct.pack('<4sIIII', b'glTF', 2, 28+len(enc)+len(self.out), len(enc), 0x4e4f534a)
        with output.open('xb') as f:
            f.write(header + enc + struct.pack('<I4s',len(self.out),b'BIN\0') + self.out)


def add_rings(point, tri, cuts):
    # Split every incident triangle at exactly the same edge parameter. The new
    # edges are intersections of the skin with transverse planes about each joint.
    edges, face_edges = np.unique(np.sort(tri[:,[[0,1],[1,2],[2,0]]],axis=2).reshape(-1,2),
                                  return_inverse=True,axis=0)
    face_edges = face_edges.reshape(-1,3)
    pa, pb = point[edges[:,0]], point[edges[:,1]]
    mark = np.full(len(edges), -1)
    fractions = np.zeros(len(edges))
    totals = {}
    for label, pivot, axis, radius in cuts:
        da, db = (pa-pivot) @ axis, (pb-pivot) @ axis
        crossing = np.flatnonzero((da*db < -1e-11) & (mark < 0))
        t = da[crossing] / (da[crossing]-db[crossing])
        contact = pa[crossing]*(1-t[:,None]) + pb[crossing]*t[:,None]
        valid = (np.linalg.norm(contact-pivot,axis=1) < radius) & (t>.035) & (t<.965)
        crossing, t = crossing[valid], t[valid]
        totals[label] = len(crossing)
        fractions[crossing] = t
        mark[crossing] = 1
    hits = np.flatnonzero(mark>=0)
    mark[hits] = np.arange(len(point),len(point)+len(hits))
    split = mark[face_edges]
    change = np.any(split>=0,axis=1)
    replacement = []
    for abc, xyz in zip(tri[change],split[change]):
        n = sum(x >= 0 for x in xyz)
        if n == 3:
            a,b,c=abc; x,y,z=xyz
            replacement.extend([(a,x,z),(x,b,y),(y,c,z),(x,y,z)])
        elif n == 1:
            k = int(np.flatnonzero(xyz>=0)[0])
            a,b,c = np.roll(abc,-k); x=xyz[k]
            replacement.extend([(a,x,c),(x,b,c)])
        else:
            k = (int(np.flatnonzero(xyz<0)[0])+1)%3
            a,b,c=np.roll(abc,-k); x,y,_=np.roll(xyz,-k)
            replacement.extend([(x,b,y),(a,x,y),(a,y,c)])
    faces = np.concatenate([tri[~change],np.array(replacement,dtype=int).reshape(-1,3)])
    return edges[hits], fractions[hits,None], faces, totals


def extended(data, edge, alpha):
    return np.concatenate([data,data[edge[:,0]]*(1-alpha)+data[edge[:,1]]*alpha])


def authoring_rules(pivots):
    rules = dict(schema='posehub.body-deform/1', sourceSha256=SOURCE, twists=[], morphs=[],
                 angleConvention='absolute components of the shortest relative rotation vector in parent bind axes; degrees',
                 weightCurve='clamped smoothstep, normalized if the weights of one joint sum above one')
    cuts, shape_params = [], {}
    for side in ('left','right'):
        def name(joint):
            return side + joint
        for segment, distal, reference, mode in [('UpperArm','Forearm','Scapula','remove-proximal'),
                ('Forearm','Hand','Hand','share-distal'),('Thigh','Shin','pelvis','remove-proximal')]:
            base, end = pivots[name(segment)], pivots[name(distal)]
            axis=unit(end-base)
            helper_rules=[]
            for k,fraction in enumerate(tuple(i/8 for i in range(1,9)) if mode == "share-distal" else ((1/3,2/3) if segment=='Thigh' else (0.0,1/3,2/3))):
                helper_rules.append(dict(name=name(segment)+'RollR1_'+str(k+1), station=fraction,
                    rotationFraction=(fraction if mode=='share-distal' else 1-fraction)))
            rules['twists'].append(dict(source=name(segment), distal=name(distal),
                reference=reference if reference=='pelvis' else name(reference),
                axis=axis.tolist(), mode=mode, helpers=helper_rules,
                bend=([dict(name=name('WristBendR1_'+str(k)),station=1,rotationFraction=k/3) for k in (1,2)] if segment=='Forearm' else [])))
        # Each corrective is calibrated on the 2-bone radial LBS loss for an
        # isolated bend. Its signed displacement is stored as a bind-space key.
        for joint, parent, distal, axes, radius, cap, start, end in [
            ('Thigh','pelvis','Shin','xz',.155,.011,23,98),('UpperArm','Scapula','Forearm','yz',.105,.008,27,106),
            ('Forearm','UpperArm','Hand','yz',.074,.008,24,118),('Shin','Thigh','Foot','x',.103,.009,25,125),
            ('Hand','Forearm',None,'yz',.051,.004,20,85)]:
            source=name(joint)
            parent=parent if parent=='pelvis' else name(parent)
            pivot=pivots[source]
            limb_axis=unit((pivots[name(distal)]-pivot) if distal else (pivot-pivots[parent]))
            for distance in (-.014,.014):
                cuts.append((source+('%+.3f'%distance),pivot+distance*limb_axis,limb_axis,radius))
            for direction in axes:
                axis=np.eye(3)['xyz'.index(direction)]
                key=source+'_'+direction.upper()+'_volume'
                rules['morphs'].append(dict(name=key,bone=source,parent=parent,axis=axis.tolist(),
                                            degrees=[start,end]))
                shape_params[key]=(pivot,limb_axis,radius,cap,end)
    for direction in 'xz':
        axis=np.eye(3)['xyz'.index(direction)]
        key='waist_'+direction.upper()+'_volume'
        rules['morphs'].append(dict(name=key,bone='spineLower',parent='pelvis',axis=axis.tolist(),degrees=[12,50]))
        shape_params[key]=(pivots['spineLower'],np.array([0.,1.,0.]),.19,.005,50)
    return rules,cuts,shape_params


def blender_mesh(label, xyz, faces):
    # Blender Z up. All audit/export math uses the source's Y up, metres.
    mesh = bpy.data.meshes.new(label)
    mesh.from_pydata(xyz[:,[0,2,1]] * [1,-1,1], [], faces)
    mesh.update()
    if mesh.validate(verbose=False, clean_customdata=False):
        raise ValueError('Invalid candidate triangles: '+label)
    obj=bpy.data.objects.new(label,mesh)
    bpy.context.scene.collection.objects.link(obj)
    obj.shape_key_add(name='Basis',from_mix=False)
    return obj


def weld_smooth(point, face, weights, pivots):
    # Smooth on a position-welded adjacency graph; separate attribute seams
    # receive the same neighbourhood. Restrict to joints and near-boundary weights.
    _,idx=np.unique(np.rint(point*1e6).astype(np.int64),axis=0,return_inverse=True)
    idx=idx.ravel()
    edges=np.unique(np.sort(idx[face[:,[[0,1],[1,2],[2,0]]]].reshape(-1,2),axis=1),axis=0)
    edges=edges[edges[:,0]!=edges[:,1]]
    count=np.bincount(idx)
    source=np.zeros((len(count),weights.shape[1]))
    np.add.at(source,idx,weights)
    source/=count[:,None]
    average=np.zeros_like(source)
    np.add.at(average,edges[:,0],source[edges[:,1]])
    np.add.at(average,edges[:,1],source[edges[:,0]])
    degree=np.bincount(edges.ravel(),minlength=len(count))
    average/=np.maximum(degree,1)[:,None]
    blend=np.zeros(len(point))
    for pivot,radius in pivots:
        blend=np.maximum(blend,np.clip(1-np.linalg.norm(point-pivot,axis=1)/radius,0,1)**2)
    return weights+(average[idx]-weights)*(.28*blend*(degree[idx]>0))[:,None]


def angular_delta(point, rule, params, weights, names, scale):
    pivot,limb_axis,radius,cap,end=params
    offset=point-pivot
    axis=np.array(rule['axis'])
    radial=offset-(offset@axis)[:,None]*axis
    size=np.linalg.norm(radial,axis=1)
    along=offset@limb_axis
    source_idx=names.index(rule['bone'])
    parent_idx=names.index(rule['parent'])
    moving=weights[:,source_idx].copy()
    if rule['bone'].endswith('Shin'):
        moving+=weights[:,names.index(rule['bone'].replace('Shin','Patella'))]
    fixed=weights[:,parent_idx].copy()
    # Scapula is a zero-length helper. Torso and clavicle both anchor the shoulder.
    if rule['parent'].endswith('Scapula'):
        fixed+=weights[:,names.index('torso')]
    mixed=4*moving*fixed
    shrink=np.sqrt(np.maximum(.05,1-mixed*math.sin(math.radians(end)/2)**2))
    gain=np.minimum((1/shrink-1)*.78,cap/np.maximum(size,1e-8))
    dist=np.linalg.norm(offset,axis=1)/radius
    taper=np.clip(1-dist**2,0,1)**2
    if rule['bone'].endswith('Hand'):
        taper*=np.clip((.028-along)/.018,0,1)
    result=radial*(gain*taper/scale)[:,None]
    result[np.linalg.norm(result,axis=1)<.000003]=0
    return result


def face_normals(point, tri):
    n = np.cross(point[tri[:,1]]-point[tri[:,0]],point[tri[:,2]]-point[tri[:,0]])
    sums = np.zeros_like(point)
    for col in range(3):
        np.add.at(sums,tri[:,col],n)
    return unit(sums)


def pose_space(training, modes=12):
    # Fit PCA on the original pants displacement. Only the example joints and
    # RBF coefficients are retained at runtime, independent of time and action.
    data=json.loads((training/'manifest.json').read_text())
    examples=data['examples']
    x=np.stack([np.fromfile(training/(str(i)+'.f32'),'<f4') for i in range(len(examples))])
    gram=(x@x.T).astype('f8')
    eigen,v=np.linalg.eigh(gram)
    vals=np.maximum(eigen[-modes:][::-1],1e-12)
    v=v[:,-modes:][:,::-1]
    basis=(v.T@x)/np.sqrt(vals)[:,None]
    scores=v*np.sqrt(vals)
    # Make principal axes deterministic even if LAPACK chooses opposite signs.
    alignment=np.sign(basis[np.arange(modes),np.argmax(np.abs(basis),axis=1)])
    peak=np.max(np.abs(scores),axis=0)*alignment
    basis=(basis*peak[:,None]).reshape(modes,-1,3)
    scores/=peak
    q=np.array([e['descriptor'] for e in examples])
    q=unit(q)
    sqdist=np.maximum(0,2-(q[:,0]@q[:,0].T)**2-(q[:,1]@q[:,1].T)**2)
    # Validation folds hold out consecutive source examples in blocks. No AF
    # acceptance frame or its +/-6-frame neighbourhood enters this search.
    fold=(np.arange(len(q))//4)%5
    best=None
    for sigma in (.13,.22,.35,.50):
        kernel=np.exp(-sqdist/(2*sigma**2))
        for ridge in (.0001,.001,.01):
            err=0
            for k in range(5):
                fit=fold!=k
                c=np.linalg.solve(kernel[fit][:,fit]+ridge*np.eye(fit.sum()),scores[fit])
                residual=(np.clip(kernel[~fit][:,fit]@c,-1.12,1.12)-scores[~fit])*peak
                err+=np.sum(residual**2)
            item=(err,sigma,ridge)
            if best is None or item<best:
                best=item
    err,sigma,ridge=best
    kernel=np.exp(-sqdist/(2*sigma**2))
    coeff=np.linalg.solve(kernel+ridge*np.eye(len(q)),scores)
    keys=['pelvisPosePC%02d'%(i+1) for i in range(modes)]
    settings=dict(bones=['leftThigh','rightThigh'],reference='pelvis',axes='full relative XYZW rotations',
                  curve='gaussian of sum of squared half-angle sines, clamp resulting scores',sigma=sigma,
                  activation=dict(axis=[0,-1,0],openingDegrees=[50,60],axialTwistDegrees=[40,50],
                                  curve='max of two clamped smoothstep gates'),
                  ridge=ridge,limit=1.12,keys=keys,centres=q.round(9).tolist(),coefficients=coeff.round(8).tolist())
    report=dict(examples=len(q),pcaModes=modes,retainedEnergy=round(float(vals.sum()/np.trace(gram)),6),
                blockCVRelativeRms=round(float(np.sqrt(err/np.trace(gram))),5),sigma=sigma,ridge=ridge,
                excludedAFRadiusFrames=6,excludedOtherTrackRadiusFrames=3,
                examplesBySource={src:sum(e['source']==src for e in examples) for src in sorted(set(e['source'] for e in examples))})
    return basis,settings,report


def main():
    cli=argparse.ArgumentParser()
    cli.add_argument('decoded',type=Path)
    cli.add_argument('outdir',type=Path)
    cli.add_argument('training',type=Path)
    args=cli.parse_args(sys.argv[sys.argv.index('--')+1:])
    output=args.outdir/'coach-v4-candidate.glb'
    rules_file=args.outdir/'coach-v4-candidate.rules.json'
    receipt_file=args.outdir/'coach-v4-candidate.build.json'
    for path in [output,rules_file,receipt_file]:
        if path.exists():
            raise FileExistsError(path)
    glb=MeshFile(args.decoded)
    doc=glb.doc
    if doc['asset']['extras']['sourceSha256']!=SOURCE:
        raise ValueError('Input must come from candidate-decode.mjs')
    skin=doc['skins'][0]
    main_nodes=skin['joints'].copy()
    names=[doc['nodes'][i]['name'] for i in main_nodes]
    pivots={doc['nodes'][i]['name']:np.array(doc['nodes'][i]['translation']) for i in main_nodes}
    rules,cuts,shape_params=authoring_rules(pivots)
    pca,settings,fit_report=pose_space(args.training)
    rules['poseSpace']=settings
    rules['upperLimbDriveScale']=0.45
    keys=[r['name'] for r in rules['morphs']]+settings['keys']
    ibm=glb.read(skin['inverseBindMatrices']).reshape(-1,4,4).transpose(0,2,1)
    scale=ibm[0,0,0]
    shift=ibm[0,:3,3]+pivots['pelvis']
    for i,name in enumerate(names):
        assert np.allclose(ibm[i,:3,:3],np.eye(3)*scale)
        assert np.allclose(ibm[i,:3,3]+pivots[name],shift,atol=1e-6)
    # V3r3 declares the pelvis a skeleton root even though its bones are flat
    # scene roots. Group at identity so glTF's optional skeleton pointer is valid.
    old_roots=doc['scenes'][0]['nodes']
    skeleton_root=len(doc['nodes'])
    doc['nodes'].append(dict(name='CoachRigRoot',children=main_nodes.copy()))
    doc['scenes'][0]['nodes']=[skeleton_root]+[i for i in old_roots if i not in main_nodes]
    skin['skeleton']=skeleton_root
    inverse=list(ibm)
    helper_names=[]
    for t in rules['twists']:
        source_id=main_nodes[names.index(t['source'])]
        origin = pivots[t['source']]
        length = pivots[t['distal']]-origin
        for h in t['helpers']+t['bend']:
            offset=length*h['station']
            node_id=len(doc['nodes'])
            doc['nodes'].append(dict(name=h['name'],translation=offset.tolist()))
            doc['nodes'][source_id].setdefault('children',[]).append(node_id)
            skin['joints'].append(node_id)
            helper_names.append(h['name'])
            matrix=ibm[names.index(t['source'])].copy()
            matrix[:3,3]-=offset
            inverse.append(matrix)
    skin['inverseBindMatrices']=glb.attribute(np.array(inverse).transpose(0,2,1).reshape(-1,16),'MAT4',5126)
    all_names=names+helper_names
    mesh=doc['meshes'][0]
    mesh.setdefault('extras',{})['targetNames']=keys
    mesh['weights']=[0.0]*len(keys)
    receipt=dict(poseSpace=fit_report,blender=bpy.app.version_string,sourceSha256=SOURCE,mainBones=len(names),helpers=helper_names,
                 originalUvSets=0,newUvSets=0,materials=[m['name'] for m in doc['materials']],
                 primitives=[],shapeVertices={k:0 for k in keys},ringEdgeSplits={c[0]:0 for c in cuts})
    for pi,p in enumerate(mesh['primitives']):
        at=p['attributes'].copy()
        def values(name):
            access=doc['accessors'][at[name]]
            arr=glb.read(at[name])
            if access.get('normalized'):
                return np.maximum(-1,arr.astype('f8')/np.iinfo(arr.dtype).max)
            return arr
        pos=values('POSITION')
        raw_n=values('NORMAL')
        world0=pos*scale+shift
        triangles=glb.read(p['indices']).reshape(-1,3).astype(int)
        joints,sw=values('JOINTS_0'),values('WEIGHTS_0')
        # Accumulate duplicate index slots rather than overwriting the weight.
        source_w=np.zeros((len(pos),len(names)))
        for slot in range(4):
            np.add.at(source_w,(np.arange(len(pos)),joints[:,slot]),sw[:,slot])
        source_w/=source_w.sum(axis=1,keepdims=True)
        edge,t,faces,totals=add_rings(world0,triangles,cuts)
        for label,num in totals.items():
            receipt['ringEdgeSplits'][label]+=num
        wpos=extended(world0,edge,t)
        bindpos=extended(pos,edge,t).astype('f4')
        normals=np.concatenate([raw_n,unit(raw_n[edge[:,0]]*(1-t)+raw_n[edge[:,1]]*t)])
        original=extended(source_w,edge,t)
        w=weld_smooth(wpos,faces,original,[(v[0],v[2]) for v in shape_params.values()])
        # The fitted pants keys were authored against the original hip blend.
        # Preserve that support field across the crotch and outer hip.
        if doc['materials'][p['material']]['name']=='pants':
            retain=np.clip((wpos[:,1]-.69)/.06,0,1)[:,None]
            w=w*(1-retain)+original*retain
        w=np.clip(w,0,1)
        w/=np.maximum(1e-12,w.sum(axis=1,keepdims=True))
        # Keep each original segment's total influence before subdividing roll.
        # Four-slot elbow/hip vertices keep their mixed joint weights. Away from
        # those blends, spend a spare slot interpolating between two roll bones.
        order=np.argsort(-w,axis=1,kind='stable')[:,:4]
        selected=np.take_along_axis(w,order,axis=1)
        selected[selected<.001]=0
        lost=1-selected.sum(axis=1)
        selected/=selected.sum(axis=1,keepdims=True)
        grouped=np.zeros_like(w)
        np.put_along_axis(grouped,order,selected,axis=1)
        weight_full=np.pad(grouped,[(0,0),(0,len(helper_names))])
        spare=4-np.count_nonzero(selected,axis=1)
        candidates=[]
        for twist in rules['twists']:
            src=names.index(twist['source'])
            dx=pivots[twist['distal']]-pivots[twist['source']]
            station=np.clip(((wpos-pivots[twist['source']]) @ dx)/(dx@dx),0,1)
            factor=.86*station if twist['mode']=='share-distal' else .70*(1-station)
            candidates.append((twist,src,factor))
        merits=np.stack([grouped[:,src]*factor for _,src,factor in candidates],axis=1)
        rank=np.argsort(np.argsort(-merits,axis=1,kind='stable'),axis=1,kind='stable')
        for k,(twist,src,factor) in enumerate(candidates):
            dx=pivots[twist['distal']]-pivots[twist['source']]
            station=np.clip(((wpos-pivots[twist['source']]) @ dx)/(dx@dx),0,1)
            if twist['source'].endswith('UpperArm'):
                # Two adjacent roll transforms keep shoulder weights continuous.
                full=factor
                amount=grouped[:,src]*((rank[:,k]<spare)&(merits[:,k]>.001))
                step=3
            elif twist['source'].endswith('Forearm'):
                # Start roll distal to the mid-forearm test section; rotate a
                # cross-section rigidly using adjacent eighths rather than
                # blending a full wrist rotation back to the unrotated bone.
                u=np.clip((station-.65)/.32,0,1)
                full=u*u*(3-2*u)
                amount=grouped[:,src]*(rank[:,k]<spare)
                step=8
            else:
                full=1-station
                ramp=np.clip((grouped[:,src]-.88)/.10,0,1)*np.clip((station-.36)/.18,0,1)
                amount=grouped[:,src]*.12*ramp*(spare>=2)
                step=3
            weight_full[:,src]-=amount
            weight_full[:,src]+=amount*np.maximum(0,1-step*full)
            for h in twist['helpers']:
                basis=np.maximum(0,1-step*np.abs(full-h['rotationFraction']))
                weight_full[:,all_names.index(h['name'])]=amount*basis
            if not twist['bend']:
                continue
            # Inside the hand/forearm crease, use the two neighbouring bend
            # frames at the wrist pivot. The original hand endpoint is exact.
            hand=names.index(twist['distal'])
            total=grouped[:,src]+grouped[:,hand]
            u=grouped[:,hand]/np.maximum(total,1e-12)
            mid=(station>.82)&(total>.98)&(u>.03)&(u<.97)
            if np.any(mid):
                weight_full[mid,src]=0
                for h in twist['helpers']:
                    weight_full[mid,all_names.index(h['name'])]=0
                weight_full[mid,hand]=total[mid]*np.maximum(0,1-3*(1-u[mid]))
                weight_full[mid,all_names.index(twist['helpers'][-1]['name'])]=total[mid]*np.maximum(0,1-3*u[mid])
                for h in twist['bend']:
                    weight_full[mid,all_names.index(h['name'])]=total[mid]*np.maximum(0,1-3*np.abs(u[mid]-h['rotationFraction']))
        weight_full[weight_full<1e-10]=0
        if np.max(np.count_nonzero(weight_full,axis=1))>4 or not np.allclose(weight_full.sum(axis=1),1):
            raise ValueError('Invalid helper allocation')
        chosen=np.argsort(-weight_full,axis=1,kind='stable')[:,:4]
        kept=np.take_along_axis(weight_full,chosen,axis=1)
        chosen[kept==0]=0
        p['indices']=glb.attribute(faces.ravel()[:,None],'SCALAR',5125,34963)
        attr=dict(POSITION=glb.attribute(bindpos,'VEC3',5126,34962,True),
                  NORMAL=glb.attribute(normals,'VEC3',5126,34962),
                  JOINTS_0=glb.attribute(chosen,'VEC4',5121,34962),
                  WEIGHTS_0=glb.attribute(kept,'VEC4',5126,34962))
        if set(at)-{'POSITION','NORMAL','JOINTS_0','WEIGHTS_0','COLOR_0','_REGION'}:
            raise ValueError('Unexpected vertex attributes')
        attr['COLOR_0']=glb.attribute(extended(values('COLOR_0'),edge,t),'VEC4',5126,34962)
        region=values('_REGION')
        attr['_REGION']=glb.attribute(np.concatenate([region,np.where(t<.5,region[edge[:,0]],region[edge[:,1]])]),'SCALAR',5126,34962)
        p['attributes']=attr
        label=doc['materials'][p['material']]['name']+'_'+str(pi)
        obj=blender_mesh(label,wpos,faces)
        base_blender=wpos[:,[0,2,1]]*[1,-1,1]
        baseline_normal=face_normals(wpos,faces)
        p['targets']=[]
        for key_idx,key in enumerate(keys):
            if key_idx<len(rules['morphs']):
                rule=rules['morphs'][key_idx]
                delta=angular_delta(wpos,rule,shape_params[key],w,names,scale)
                if rule['bone'].endswith('Thigh') and label.startswith('pants'):
                    delta*=.06
            elif label.startswith('pants'):
                delta=extended(pca[key_idx-len(rules['morphs'])],edge,t)
            else:
                delta=np.zeros_like(wpos)
            affected=np.any(delta!=0,axis=1)
            receipt['shapeVertices'][key]+=int(np.sum(affected))
            block=obj.shape_key_add(name=key,from_mix=False)
            if np.any(affected):
                authored=base_blender+(scale*delta)[:,[0,2,1]]*[1,-1,1]
                block.data.foreach_set('co',authored.astype('f4').ravel())
                out=np.empty((len(authored),3),dtype='f4')
                block.data.foreach_get('co',out.ravel())
                delta[affected]=((out[affected]-base_blender[affected])*[1,-1,1])[:,[0,2,1]]/scale
                dnorm=face_normals(wpos+scale*delta,faces)-baseline_normal
                dnorm[np.linalg.norm(dnorm,axis=1)<1e-5]=0
            else:
                dnorm=np.zeros_like(delta)
            p['targets'].append(dict(POSITION=glb.attribute(delta,'VEC3',5126,bounds=True,sparse=True),
                                     NORMAL=glb.attribute(dnorm,'VEC3',5126,sparse=True)))
        receipt['primitives'].append(dict(material=label,baseVertices=len(pos),vertices=len(bindpos),baseTriangles=len(triangles),
                                           triangles=len(faces),maxDroppedWeight=round(float(lost.max()),5),
                                           maxOriginalRestDriftM=round(float(np.max(np.abs(bindpos[:len(pos)]*scale+shift-world0))),9)))
        print(label,receipt['primitives'][-1],flush=True)
        mesh_id=obj.data
        bpy.data.objects.remove(obj,do_unlink=True)
        bpy.data.meshes.remove(mesh_id)
    if not all(receipt['shapeVertices'].values()) or not all(receipt['ringEdgeSplits'].values()):
        raise ValueError('A requested region has no geometry')
    glb.write(output)
    receipt['candidateSha256']=hashlib.sha256(output.read_bytes()).hexdigest()
    rules_file.write_text(json.dumps(rules,indent=2)+'\n',encoding='utf-8')
    receipt_file.write_text(json.dumps(receipt,indent=2)+'\n',encoding='utf-8')


if __name__=='__main__':
    main()
