"""Regression fixtures for reusable geometry metrics. Run python geometry_test.py."""
import argparse
import json
import sys
import tempfile
import unittest
from pathlib import Path

import numpy as np
from scipy.spatial.transform import Rotation

from geometry import MeshAudit, triangle_normals, write_heatmap


class GeometryTests(unittest.TestCase):
    def setUp(self):
        self.box = np.array([[-1,-1,-1],[1,-1,-1],[1,1,-1],[-1,1,-1],
                             [-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]],float)
        self.faces = np.array([[0,2,1],[0,3,2],[4,5,6],[4,6,7],[0,1,5],[0,5,4],
                               [2,3,7],[2,7,6],[1,2,6],[1,6,5],[3,0,4],[3,4,7]])
        self.audit = MeshAudit(self.box,self.faces,{'box':range(8)})

    def test_rotated_translated_and_axial_squeeze(self):
        rotation = Rotation.from_rotvec([1.7,-.3,1.1])
        base_axis = np.array([0,0,1.])
        pose = rotation.apply(self.box*[.5,.5,1])+[5,2,3]
        reference = rotation.apply(triangle_normals(self.box,self.faces))
        rows, heat = self.audit.measure(pose,reference,{'box':(base_axis,rotation.apply(base_axis))})
        r = rows['box']
        self.assertAlmostEqual(r['volumeRatio'],.25)
        self.assertAlmostEqual(r['volumeLossPct'],75)
        self.assertAlmostEqual(r['sectionAreaMinRatio'],.25)
        self.assertAlmostEqual(r['axialProjectedSectionMinRatio'],.25)
        self.assertAlmostEqual(r['edgeMin'],.5)
        self.assertEqual(r['newIntersectingPairs'],0)
        self.assertEqual(r['flippedFaces'],0)
        self.assertGreater(heat.max(),.99)

    def test_normal_flip_and_heat_image(self):
        ref = triangle_normals(self.box,self.faces)
        ref[0] *= -1
        rows, heat = self.audit.measure(self.box,ref)
        self.assertEqual(rows['box']['flippedFaces'],1)
        self.assertEqual(set(np.flatnonzero(heat)),set(self.faces[0]))
        with tempfile.TemporaryDirectory() as temp:
            filename = Path(temp)/'heat.jpg'
            write_heatmap(filename,self.box,self.faces,heat)
            self.assertGreater(filename.stat().st_size,200)

    def test_new_proper_and_coplanar_intersection_counts(self):
        a = [[-1,-1,0],[1,-1,0],[0,1,0]]
        b = np.array([[0,-.5,-1],[0,-.5,1],[0,.5,0]],float)
        faces = np.array([[0,1,2],[3,4,5]])
        points = np.vstack((a,b+5))
        audit = MeshAudit(points,faces,{'both':range(6)})
        for moved in (b, [[-.5,-.5,0],[.5,-.5,0],[0,.5,0]]):
            rows,_ = audit.measure(np.vstack((a,moved)))
            self.assertEqual(rows['both']['newIntersectingPairs'],1)
            self.assertEqual(rows['both']['newIntersectingFacePct'],100)
        bind = np.vstack((a,b))
        rows,_ = MeshAudit(bind,faces,{'both':range(6)}).measure(bind)
        self.assertEqual(rows['both']['intersectingPairs'],1)
        self.assertEqual(rows['both']['newIntersectingPairs'],0)

    def test_shared_uv_seam_and_contact_are_excluded(self):
        f = np.array([[0,1,2],[3,4,5]])
        for rest in (np.array([[0,0,0],[1,0,0],[0,1,0],[0,0,0],[0,-1,0],[1,0,0.]]),
                     np.array([[0,0,0],[1,0,0],[0,1,0],[.25,0,0],[.75,0,0],[.5,-1,0]])):
            m = MeshAudit(rest,f,{'surface':range(6)})
            rows,_=m.measure(rest)
            self.assertEqual(rows['surface']['intersectingPairs'],0)

    def test_collapse_and_invalid_geometry(self):
        rows,_ = self.audit.measure(self.box*[0,0,1], sections={'box':([0,0,1],[0,0,1])})
        self.assertAlmostEqual(rows['box']['sectionAreaMinRatio'],0)
        self.assertAlmostEqual(rows['box']['volumeRatio'],0)
        self.assertGreater(rows['box']['degenerateFaces'],0)
        with self.assertRaises(ValueError):
            self.audit.measure(np.zeros((9,3)))


def float32_rigid_check(dump):
    rest = np.fromfile(dump/'rest.f32','<f4').reshape(-1,3)
    faces = np.fromfile(dump/'faces.i32','<i4').reshape(-1,3)
    audit = MeshAudit(rest,faces,{})
    rotation = Rotation.from_rotvec([2.1,-1.03,.4])
    pose = (rotation.apply(rest)+[.23,.41,-.83]).astype(np.float32).astype(float)
    pose_normals = triangle_normals(pose,faces)
    results = []
    for relative in [1e-9,2e-7]:
        audit.tolerance = relative * float(np.max(np.ptp(rest,axis=0)))
        before = audit._intersections(audit.rest,audit.rest_normals)
        after = audit._intersections(pose,pose_normals)
        results.append(dict(toleranceSpanFraction=relative,toleranceMetres=audit.tolerance,
                            before=len(before),after=len(after),
                            addedPairs=len(np.setdiff1d(after,before)),
                            removedPairs=len(np.setdiff1d(before,after))))
    return dict(triangleCount=len(faces),vertexCount=len(rest),rotationVectorRad=[2.1,-1.03,.4],
                translationM=[.23,.41,-.83],poseStorage="float32",results=results)


if __name__=="__main__":
    if "--rigid-dump" in sys.argv:
        parser=argparse.ArgumentParser(description="Measure contact noise under rigid float32 round-trip")
        parser.add_argument("--rigid-dump",type=Path,required=True)
        parser.add_argument("--out",type=Path,required=True)
        args=parser.parse_args()
        args.out.parent.mkdir(exist_ok=True,parents=True)
        args.out.write_text(json.dumps(float32_rigid_check(args.rigid_dump),indent=2)+"\n",encoding="utf-8")
    else:
        unittest.main()
