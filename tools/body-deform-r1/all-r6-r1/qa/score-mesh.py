"""Measure frozen regional gates and exact triangle intersections on sampled meshes."""

import argparse
from concurrent.futures import ProcessPoolExecutor
import csv
from functools import lru_cache
from hashlib import sha256
import json
import os
from pathlib import Path
import sys
import time

# Numerical kernels here need one BLAS thread; a wide pool per worker wastes
# Windows commit memory and offers no benefit for these small contractions.
os.environ['OPENBLAS_NUM_THREADS'] = '1'
os.environ['OMP_NUM_THREADS'] = '1'
import numpy as np
from scipy.spatial.transform import Rotation


def read_json(path):
    return json.loads(path.read_bytes())


def raw(path, kind, columns):
    return np.fromfile(path, dtype=kind).reshape(-1, columns)


def init(repo, capture, jobs, early_fail):
    global CAPTURE, REPO, MeshAudit, measure, compare, JOBS, EARLY_FAIL
    CAPTURE = Path(capture)
    REPO = Path(repo)
    JOBS = {job['id']:job for job in read_json(jobs)} if jobs else {}
    EARLY_FAIL = early_fail
    core = REPO / 'tools/body-deform-r1'
    sys.path[:0] = [str(core), str(core / 'r2/audit')]
    from geometry import MeshAudit as FrozenAudit, _collisions, _morton_order
    import measure
    import compare

    class MeshAudit(FrozenAudit):
        def _intersections(self, points, normals):
            # A hierarchy rebuilt on posed triangles prunes extreme poses
            # better. It preserves the baseline welding, tolerance and exact
            # narrow-phase predicate. Morton order never decides a hit.
            tri = points[self.faces]
            order = _morton_order(tri.mean(axis=1))
            norms = np.linalg.norm(normals, axis=1, keepdims=True)
            unit = np.divide(normals, norms, out=np.zeros_like(normals), where=norms>self.tolerance**2)
            return np.sort(_collisions(tri, unit, self.welded, order, self.tolerance))


@lru_cache(maxsize=4)
def template(key):
    src = CAPTURE / 'meshes' / key
    meta = read_json(src / 'mesh.json')
    rest = raw(src / 'rest.f32', '<f4', 3)
    faces = raw(src / 'faces.i32', '<i4', 3)
    bones = raw(src / 'joints.u16', '<u2', 4)
    weights = raw(src / 'weights.f32', '<f4', 4)
    roi = measure.sampling_regions(rest, meta)
    engine = MeshAudit(rest, faces, roi)
    crotch = measure.crotch_rows(rest, measure.material_mask(meta, rest, 'pants'), meta['rest'])
    rest_rot = Rotation.from_quat([meta['rest'][name]['q'] for name in meta['bones']]).inv()
    base_normal = engine.rest_normals
    bind_chord = measure.crotch_chord(rest, crotch, Rotation.identity())
    return meta, rest, faces, bones, weights, roi, engine, crotch, rest_rot, base_normal, bind_chord


def metrics(key, info, folder, regional=True):
    meta, rest, faces, bones, weights, roi, audit, crotch, rest_rot, base_normal, bind_chord = template(key)
    pos = raw(folder / info['file'], '<f4', 3)
    pose = info['joints']
    regions = None
    if regional:
        base_axes = measure.axes(meta['rest'])
        posed_axes = measure.axes(pose)
        sections = {name: (axis, posed_axes[name]) for name, axis in base_axes.items()}
        # Same transported bind normals as measure.py, assembled in small
        # blocks to bound transient memory under concurrent QA.
        mats = (Rotation.from_quat([pose[name]['q'] for name in meta['bones']]) * rest_rot).as_matrix()
        blended = np.einsum('nk,nkij->nij', weights, mats[bones])
        reference = np.empty_like(base_normal)
        for start in range(0, len(faces), 16384):
            batch = slice(start, start+16384)
            reference[batch] = np.einsum('nij,nj->ni', blended[faces[batch]].mean(axis=1), base_normal[batch])
        regions, _ = audit.measure(pos, reference_normals=reference, sections=sections)
    relative = Rotation.from_quat(pose['pelvis']['q']) * Rotation.from_quat(meta['rest']['pelvis']['q']).inv()
    chord = measure.crotch_chord(pos, crotch, relative)
    return dict(regions=regions, positions=pos, crotchRoi=roi['crotch'],
                crotchBumpP90Mm=float(np.percentile(bind_chord - chord, 90)))


def compare_geometry(approved, candidate, frame):
    fails = []
    tracked = ['volumeLossPct', 'newIntersectingFacePct', 'flippedPct', 'intersectingPairs', 'newIntersectingPairs']
    for region, a in approved.items():
        b = candidate[region]
        if region in compare.TARGETS:
            refs = [(name, '<=', a[name]) for name in tracked]
        elif region.endswith('_wrist'):
            refs = compare.WRIST_LIMITS
        else:
            continue
        for metric, direction, limit in refs:
            value = b[metric]
            if limit is None or value is None or not np.isfinite(value + limit):
                raise ValueError(f'Missing finite {region}/{metric} at f{frame}')
            if (direction == '<=' and value > limit) or (direction == '>=' and value < limit):
                fails.append(dict(frame=frame, region=region, metric=metric, direction=direction,
                                  limit=limit, approved=a[metric], candidate=value, delta=value-a[metric]))
    return fails


def crotch_delta(frame, base, off, on, floor_y):
    roi = base['crotchRoi']
    # Common triangle order and bind pants positions are asserted for the actor pair.
    b, x, y = (r['positions'][roi].astype(float) for r in (base, off, on))
    def diff(a, b):
        vals = 1000*np.linalg.norm(a-b, axis=1)
        return dict(p95Mm=float(np.percentile(vals,95)), maxMm=float(vals.max()))
    def floor_inc(a):
        return 1000*float(max(0, floor_y-a[:,1].min()) - max(0, floor_y-b[:,1].min()))
    return dict(frame=frame, vertices=len(roi), onVersusOff=diff(x,y),
                approvedVersusOff=diff(b,x), approvedVersusOn=diff(b,y),
                bumpP90Mm=dict(approved=base['crotchBumpP90Mm'], off=off['crotchBumpP90Mm'], on=on['crotchBumpP90Mm']),
                increasedFloorDepthMm=dict(off=floor_inc(x), on=floor_inc(y)))


def score(jobdir):
    capture = read_json(jobdir/'capture.json')
    ref_key = capture['baselineKey']
    out_key = capture['candidateKey']
    base_meta, base_rest, base_faces, *_ = template(ref_key)
    out_meta, out_rest, out_faces, *_ = template(out_key)
    if base_meta['meshes'] != out_meta['meshes'] or not np.array_equal(base_faces, out_faces):
        raise ValueError('Unexpected topology change for ' + capture['id'])
    pants = next(m for m in base_meta['meshes'] if m['material'] == 'pants')
    region = slice(pants['offset'], pants['offset']+pants['size'])
    if np.linalg.norm(base_rest[region]-out_rest[region], axis=1).max() > 2e-6:
        raise ValueError('Unexpected baseline pants position at bind')
    fails, crotch, body_floor, sampled = [], [], [], []
    planned = capture['geometry']
    full_set = capture['id']=='breaking-airflare' or any('candidateWithAfLayers' in entry for entry in planned)
    if EARLY_FAIL and not full_set:
        track = read_json(Path(JOBS[capture['id']]['source']))['frames']
        joints = ('leftThigh','rightThigh','leftShin','rightShin','leftUpperArm','rightUpperArm',
                  'leftForearm','rightForearm','leftHand','rightHand')
        def priority(row):
            sample = track[row['frame']]
            angles = [1-abs(sample['q'][k][3]) for k in joints]
            return (max(angles),sum(angles),-row['frame'])
        planned = sorted(planned,key=priority,reverse=True)
    for entry in planned:
        frame = entry['frame']
        sampled.append(frame)
        a = metrics(ref_key, entry['approved'], jobdir)
        b = metrics(out_key, entry['candidate'], jobdir)
        fails.extend(compare_geometry(a['regions'], b['regions'], frame))
        floor = capture['floorY']
        old_min = float(a['positions'][:,1].min())
        new_min = float(b['positions'][:,1].min())
        new_depth = max(0, floor-new_min) - max(0, floor-old_min)
        if new_depth > .002:
            body_floor.append(dict(frame=frame, approvedMinMm=1000*(old_min-floor),
                                   candidateMinMm=1000*(new_min-floor), increasedDepthMm=1000*new_depth))
        if 'candidateWithAfLayers' in entry:
            layer = metrics('r6-af-layers', entry['candidateWithAfLayers'], jobdir, regional=False)
            crotch.append(crotch_delta(frame, a, b, layer, floor))
        if EARLY_FAIL and not full_set and (fails or body_floor):
            # Contact gates have already scanned every source frame. At this
            # point every regional metric has run and one required gate failed.
            break
    contacts = capture['contact']
    contact_names = ('flips','excessRoll','newHandPenetration','newShoePenetration')
    contact_failed = any(contacts[key] for key in contact_names)
    blockers = list(capture['sourceLimitations'])
    if capture['specialHands']:
        blockers.append('V5 grip or hub-grasp mesh substitution unresolved for ' + ', '.join(capture['specialHands']))
    policy = dict(afLayers='enabled' if capture['id']=='breaking-airflare' else 'disabled',
                  regionalGeometryFrames=sampled, plannedGeometryFrames=len(planned),
                  stoppedAfterFailure=len(sampled)<len(planned), palmsAndShoesFrames=capture['frames'])
    failed = bool(fails or body_floor or contact_failed)
    status = 'fail' if failed else 'blocked' if blockers else 'pass'
    return dict(id=capture['id'], status=status, geometryEvaluated=True, measuredFailed=failed,
                policy=policy, blockers=blockers, sourceSha256=capture['sourceSha256'],
                modelSha256=dict(approved=capture['approvedModelSha256'], candidate=capture['candidateModelSha256']),
                contactAssumption=capture['contactAssumption'], floorY=capture['floorY'], contact=contacts,
                regionalFailures=fails, newBodyFloorDepth=body_floor, crotchLayerComparison=crotch)


def write_json(path, data):
    path.write_text(json.dumps(data, ensure_ascii=False, allow_nan=False, indent=2)+'\n', encoding='utf-8', newline='\n')


def score_and_save(batch):
    folder, results = batch
    try:
        result = score(folder)
    except (ValueError, KeyError, OSError, MemoryError) as exc:
        result = dict(id=folder.name, status='blocked', geometryEvaluated=False, blockers=[str(exc)])
    write_json(results/(folder.name+'.json'), result)
    return result['id'], result['status']


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--repo', type=Path, required=True)
    parser.add_argument('--capture', type=Path, required=True)
    parser.add_argument('--out', type=Path, required=True)
    parser.add_argument('--workers', default=2, type=int)
    parser.add_argument('--expected', default=None, type=int,
                        help='Wait for this many captures while scoring ready jobs')
    parser.add_argument('--jobs', type=Path)
    parser.add_argument('--early-fail', action='store_true')
    a = parser.parse_args()
    a.out.mkdir(parents=True, exist_ok=True)
    if a.early_fail and a.jobs is None:
        raise ValueError('--early-fail requires source jobs for deterministic pose scheduling')
    results = a.out/'actions'
    results.mkdir(exist_ok=True)
    with ProcessPoolExecutor(max_workers=a.workers, initializer=init,
                             initargs=(a.repo,a.capture,a.jobs,a.early_fail)) as pool:
        while True:
            inputs = sorted(p.parent for p in a.capture.glob('*/capture.json'))
            if not inputs and a.expected is None:
                raise ValueError('No recorded capture jobs')
            pending = [p for p in inputs if not (results/(p.name+'.json')).is_file()]
            for id, status in pool.map(score_and_save, ((p,results) for p in pending)):
                print(id, status, flush=True)
            if a.expected is None or len(inputs) >= a.expected:
                break
            time.sleep(2)
    reports = [read_json(results/(p.name+'.json')) for p in inputs]
    groups = {k:[r['id'] for r in reports if r['status']==k] for k in ('pass','fail','blocked')}
    source_files = ('geometry.py','measure.py','r2/audit/compare.py')
    files = {name:sha256((a.repo/'tools/body-deform-r1'/name).read_bytes()).hexdigest() for name in source_files}
    flattened = []
    for r in reports:
        action = dict(id=r['id'],status=r['status'],geometryEvaluated=r['geometryEvaluated'],blockers=r['blockers'])
        if r['geometryEvaluated']:
            failures = r['regionalFailures']
            worst = {}
            for row in failures:
                key = row['metric']
                if key not in worst or abs(row['delta']) > abs(worst[key]['delta']):
                    worst[key] = row
            actual_regressions = [row for row in failures if
                (row['metric'] in ('intersectingPairs','newIntersectingPairs') and row['delta'] >= 1) or
                (row['metric'] in ('volumeLossPct','newIntersectingFacePct','flippedPct') and row['delta'] >= 1)]
            action.update(policy=r['policy'],regionalFailures=len(failures),worstByMetric=worst,
                          higherSignalRegionalRegressions=len(actual_regressions),
                          contact=r['contact'],newBodyFloorDepth=r['newBodyFloorDepth'],
                          crotchLayerComparison=r['crotchLayerComparison'])
        flattened.append(action)
    measured = [action for action in flattened if action['geometryEvaluated']]
    contact_metrics = ('flips','excessRoll','newHandPenetration','newShoePenetration')
    totals = dict(geometryActions=len(measured), actualGeometryPoseChecks=sum(len(a['policy']['regionalGeometryFrames']) for a in measured),
                  earlyExitActions=sum(a['policy']['stoppedAfterFailure'] for a in measured),
                  fullMotionFrames=sum(a['policy']['palmsAndShoesFrames'] for a in measured),
                  supportSideObservations=sum(a['contact']['supportCandidates'] for a in measured),
                  alternateHandEvidenceMissingActions=sum(bool(r['blockers']) for r in reports),
                  regionalFailureActions=sum(bool(a['regionalFailures']) for a in measured),
                  higherSignalRegionalFailureActions=sum(bool(a['higherSignalRegionalRegressions']) for a in measured),
                  bodyFloorDepthRegressionActions=sum(bool(a['newBodyFloorDepth']) for a in measured))
    contact = {key:dict(observations=sum(action['contact'][key] for action in measured),
                        actions=[action['id'] for action in measured if action['contact'][key]]) for key in contact_metrics}
    detail = dict(algorithmSha256=files, measuredActions=len(inputs), groups=groups, totals=totals,
                  contact=contact, actions=flattened)
    write_json(a.out/'summary.json', detail)
    fields = ['id','status','geometryFrames','sourceFrames','regionalFailures','higherSignalRegressions',
              'bodyFloorRegressionFrames','supportObservations',*contact_metrics,'blockers']
    with (a.out/'actions.csv').open('w',encoding='utf-8',newline='') as stream:
        writer = csv.DictWriter(stream,fieldnames=fields,lineterminator='\n')
        writer.writeheader()
        for item in flattened:
            row = dict(id=item['id'],status=item['status'],blockers=' | '.join(item['blockers']))
            if item['geometryEvaluated']:
                row.update(geometryFrames=' '.join(map(str,item['policy']['regionalGeometryFrames'])),
                           sourceFrames=item['policy']['palmsAndShoesFrames'], regionalFailures=item['regionalFailures'],
                           higherSignalRegressions=item['higherSignalRegionalRegressions'],
                           bodyFloorRegressionFrames=len(item['newBodyFloorDepth']),
                           supportObservations=item['contact']['supportCandidates'],
                           **{key:item['contact'][key] for key in contact_metrics})
            writer.writerow(row)
    print(json.dumps({k:len(v) for k,v in groups.items()}), flush=True)


if __name__ == '__main__':
    main()
