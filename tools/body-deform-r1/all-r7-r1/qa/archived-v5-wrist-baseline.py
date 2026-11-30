"""Recheck frozen absolute wrist limits on the stock-hand V5 CPU archive samples."""

import argparse
from functools import lru_cache
import json
import os
from pathlib import Path
import sys

os.environ['OPENBLAS_NUM_THREADS'] = '1'
os.environ['OMP_NUM_THREADS'] = '1'
import numpy as np


def read(path):
    return json.loads(path.read_bytes())


def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument('--repo',type=Path,required=True)
    p.add_argument('--r6-capture',type=Path,required=True)
    p.add_argument('--out',type=Path,required=True)
    a = p.parse_args()
    body = a.repo/'tools/body-deform-r1'
    sys.path[:0] = [str(body),str(body/'r2/audit')]
    from geometry import MeshAudit, hull, patch_volume, section_area, section_samples
    from measure import axes, sampling_regions
    from compare import WRIST_LIMITS

    def vertices(file):
        return np.fromfile(file,'<f4').reshape(-1,3)

    @lru_cache
    def template(mode):
        root = a.r6_capture/'meshes'/mode
        meta = read(root/'mesh.json')
        rest = vertices(root/'rest.f32')
        faces = np.fromfile(root/'faces.i32','<i4').reshape(-1,3)
        wrists = {k:v for k,v in sampling_regions(rest,meta).items() if k.endswith('_wrist')}
        engine = MeshAudit(rest,faces,wrists)
        stations = {k:section_samples(rest,engine.edges[region[2]],axes(meta['rest'])[k]) for k,region in engine.regions.items()}
        return engine, stations

    result = []
    excluded = []
    for name in sorted(a.r6_capture.glob('*/capture.json')):
        d = read(name)
        id=d['id']
        if id == 'breaking-airflare' or d['specialHands']:
            excluded.append(dict(id=id,reason='existing AF independent evidence' if id=='breaking-airflare' else 'stock-hand capture cannot represent this archived grip or finger mesh'))
            continue
        engine, stations = template(d['baselineKey'])
        failures = []
        complete = True
        for frame in d['geometry']:
            pos = vertices(name.parent/frame['approved']['file']).astype(float)
            lengths = np.linalg.norm(np.diff(pos[engine.edges],axis=1)[:,0],axis=1)/engine.rest_lengths
            for joint,(ids,fi,ei,rings,method,base) in engine.regions.items():
                volume = patch_volume(pos,engine.faces[fi],rings) if method.startswith('boundary') else hull(pos[ids])
                if volume is None or not base or not stations[joint]:
                    complete = False
                    continue
                metrics = dict(volumeLossPct=max(0,100*(1-volume/base)),edgeP99=float(np.percentile(lengths[ei],99)),
                    sectionAreaMinRatio=min(float(section_area(pos,edges,alpha,None)/area) for edges,alpha,area in stations[joint]))
                for key,operator,limit in WRIST_LIMITS:
                    value = metrics[key]
                    if (operator=='<=' and value>limit) or (operator=='>=' and value<limit):
                        failures.append(dict(frame=frame['frame'],joint=joint,metric=key,value=value,limit=limit,operator=operator))
        result.append(dict(id=id,allSelectedMetricsAvailable=complete,frames=[f['frame'] for f in d['geometry']],failures=failures))
    counts = dict(stockHandActions=len(result),poseSamples=sum(len(r['frames']) for r in result),
                  priorAbsoluteWristFailureActions=sum(bool(r['failures']) for r in result),
                  incompleteMetricActions=sum(not r['allSelectedMetricsAvailable'] for r in result),excludedActions=len(excluded))
    report = dict(format='posehub.archived-v5-wrist-baseline-samples/1',counts=counts,
                  scope='Historical V5 stock-hand mesh samples only. Existing absolute failures are inherited if the candidate keeps the actual native V5 geometry; this archival check is not a live new candidate or alternate hand replay.',
                  rows=result,excluded=excluded)
    with a.out.open('x',encoding='utf-8',newline='\n') as out:
        json.dump(report,out,ensure_ascii=False,indent=2,allow_nan=False)
        out.write('\n')
    print(json.dumps(counts))


if __name__ == '__main__':
    main()
