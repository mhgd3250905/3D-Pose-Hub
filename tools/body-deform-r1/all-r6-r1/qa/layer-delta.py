"""Compare approved V5 trousers with the same R6 pose, AF layers off and on."""

import argparse
from functools import lru_cache
import json
from pathlib import Path
import sys

import numpy as np
from scipy.spatial.transform import Rotation


def read(path):
    return json.loads(path.read_bytes())


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--repo', type=Path, required=True)
    parser.add_argument('--capture', type=Path, required=True)
    parser.add_argument('--out', type=Path, required=True)
    parser.add_argument('ids', nargs='+')
    args = parser.parse_args()
    sys.path.insert(0, str(args.repo/'tools/body-deform-r1'))
    from measure import crotch_chord, crotch_rows, material_mask, sampling_regions

    def positions(path):
        return np.fromfile(path, '<f4').reshape(-1,3)

    def index(key):
        return np.fromfile(args.capture/'meshes'/key/'faces.i32', '<i4')

    @lru_cache
    def bind(key):
        root = args.capture/'meshes'/key
        meta = read(root/'mesh.json')
        rest = positions(root/'rest.f32')
        rows = crotch_rows(rest,material_mask(meta,rest,'pants'),meta['rest'])
        reference = crotch_chord(rest,rows,Rotation.identity())
        return meta, rest, rows, reference

    def measure(key, folder, entry):
        meta, rest, rows, reference = bind(key)
        pose = positions(folder/entry['file'])
        q = Rotation.from_quat(entry['joints']['pelvis']['q']) * Rotation.from_quat(meta['rest']['pelvis']['q']).inv()
        bump = float(np.percentile(reference-crotch_chord(pose,rows,q),90))
        return pose.astype(float), bump

    result = []
    for id in args.ids:
        action = args.capture/id
        d = read(action/'capture.json')
        ref_key = d['baselineKey']
        r6_key = d['candidateKey']
        ref_meta, ref_rest, *_ = bind(ref_key)
        r6_meta, r6_rest, *_ = bind(r6_key)
        roi = sampling_regions(ref_rest,ref_meta)['crotch']
        pants = next(m for m in ref_meta['meshes'] if m['material']=='pants')
        selected = slice(pants['offset'],pants['offset']+pants['size'])
        bind_delta = float(np.linalg.norm(ref_rest[selected]-r6_rest[selected],axis=1).max())
        faces = index(ref_key)
        if ref_meta['meshes'] != r6_meta['meshes'] or bind_delta > 2e-6 or not np.array_equal(faces,index(r6_key)):
            raise ValueError('Cannot correspond crotch material vertices: '+id)
        rec = []
        floor = d['floorY']
        for entry in d['geometry']:
            a, a_bump = measure(ref_key,action,entry['approved'])
            o, o_bump = measure(r6_key,action,entry['candidate'])
            y, y_bump = measure('r6-af-layers',action,entry['candidateWithAfLayers'])
            n = entry['frame']
            def peak(x,y):
                t = 1000*np.linalg.norm(x[roi]-y[roi],axis=1)
                return dict(p95Mm=float(np.percentile(t,95)),maxMm=float(t.max()))
            def depth(pos):
                return float(max(0,1000*(floor-pos[roi][:,1].min())))
            a_joints = entry['approved']['joints']
            o_joints = entry['candidate']['joints']
            trunk = ('pelvis','spineLower','spineUpper','torso','leftThigh','rightThigh')
            pose_difference = max(np.linalg.norm(np.asarray(a_joints[bone]['p'])-o_joints[bone]['p']) for bone in trunk)
            rec.append(dict(frame=n,sourceVertexCount=len(roi),trunkPivotMaxDifferenceMm=1000*float(pose_difference),
                            offVersusApproved=peak(o,a),onVersusApproved=peak(y,a),
                            onVersusOff=peak(y,o),chordBumpP90Mm=dict(approved=a_bump,off=o_bump,on=y_bump),
                            floorDepthMm=dict(approved=depth(a),off=depth(o),on=depth(y))))
        worst = {k:max(rec,key=lambda r:r[k]['p95Mm']) for k in ('offVersusApproved','onVersusApproved','onVersusOff')}
        result.append(dict(id=id,frames=[a['frame'] for a in rec],legacyPatch=ref_meta['mode']['patch'],
                           meshEvidence=dict(approvedSha256=ref_meta['sha256'], r6Sha256=r6_meta['sha256'],
                                             pantsVertices=pants['size'], equalBodyTriangleIndices=len(faces)//3,
                                             maxBindPantsDifferenceMm=1000*bind_delta),
                           materialDifference=max(a['onVersusOff']['p95Mm'] for a in rec)>5,
                           worstByP95=worst,poses=rec))
        print(id, {k:round(v[k]['p95Mm'],3) for k,v in worst.items()}, flush=True)
    def weights(key):
        p = args.capture/'meshes'/key
        doc = read(p/'mesh.json')
        pants = next(m for m in doc['meshes'] if m['material']=='pants')
        short = slice(pants['offset'],pants['offset']+pants['size'])
        values = np.fromfile(p/'weights.f32','<f4').reshape(-1,4)[short]
        bones = np.fromfile(p/'joints.u16','<u2').reshape(-1,4)[short]
        return np.asarray(doc['bones'])[bones], values
    a_n, a_w = weights('v5-original')
    b_n, b_w = weights('r6-off')
    active = np.unique(np.r_[a_n[a_w>0],b_n[b_w>0]])
    l1 = sum(np.abs(np.where(a_n==n,a_w,0).sum(1)-np.where(b_n==n,b_w,0).sum(1)) for n in active)
    weights_evidence = dict(matchingVertices=len(l1), primaryBones=active.tolist(), changedWeightsByBoneRows=int((l1>1e-6).sum()),
                            l1DeltaP95=float(np.percentile(l1,95)), l1DeltaMax=float(l1.max()))
    record = dict(method='Common matched crotch vertices, 3D Euclidean distance and frozen pelvis-frame chord. Screenshots still require an identical V5 camera and material.',
                  materialDifferenceP95Mm=5, legacyPatchesMeasured=True, unpatchedV5VersusR6BindWeights=weights_evidence,
                  actions=result)
    with args.out.open('x',encoding='utf-8',newline='\n') as f:
        json.dump(record,f,ensure_ascii=False,indent=2,allow_nan=False)
        f.write('\n')


if __name__ == '__main__':
    main()
