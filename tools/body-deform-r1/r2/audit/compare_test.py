"""Exercise strict frame-local gates, including display-rounding boundary cases."""
import copy
import unittest

from compare import MEASURES, TARGETS, emit_tables, pair_diagnostics


class AuditGates(unittest.TestCase):
    def test_hidden_regressions(self):
        base = dict.fromkeys(MEASURES,0.0)
        base.update(triangleCount=12, volumeMethod="same", volumeLossPct=10.,
                    newIntersectingFacePct=5.959234, flippedPct=.50)
        old = {("s-pigeon",114): {"regions":{"right_hip":base}},
               ("other",0): {"regions":{"right_hip":dict(base,volumeLossPct=99.)}}}
        new = copy.deepcopy(old)
        updated = new["s-pigeon",114]["regions"]["right_hip"]
        updated.update(volumeLossPct=10.1,newIntersectingFacePct=5.959731)
        _,checks=emit_tables({"approved":old,"r2":new},old.keys())
        misses=[r["metric"] for r in checks if not r["r2_pass"]]
        self.assertEqual(misses,["volumeLossPct","newIntersectingFacePct"])
        self.assertEqual(round(base["newIntersectingFacePct"],2),round(updated["newIntersectingFacePct"],2))

    def test_exact_wrist_limits_and_absent_fraction(self):
        row = dict.fromkeys(MEASURES,0.0)
        row.update(triangleCount=10,volumeMethod="same",edgeP99=2.,volumeLossPct=5.,
                   sectionAreaMinRatio=.9)
        data = {("x",0):{"regions":{"left_wrist":row}}}
        _,checks=emit_tables({"approved":data,"r2":data},data.keys())
        self.assertTrue(all(c["r2_pass"] for c in checks))
        row["sectionAreaMinRatio"]=None
        with self.assertRaises(ValueError):
            emit_tables({"approved":data,"r2":data},data.keys())

    def test_pair_count_may_grow_while_affected_face_rate_falls(self):
        data={("sample",0):{"regions":{r:dict(intersectingPairs=10,newIntersectingPairs=8,
                          newIntersectingFacePct=5.) for r in TARGETS}}}
        next_pose=copy.deepcopy(data)
        next_pose["sample",0]["regions"]["left_shoulder"].update(
            intersectingPairs=11,newIntersectingPairs=9,newIntersectingFacePct=4.)
        checks=pair_diagnostics(dict(approved=data,r2=next_pose))
        self.assertEqual(checks["checked"],20)
        self.assertEqual(checks["nonIncreasing"],18)
        self.assertEqual(checks["byMetric"]["newIntersectingPairs"]["checked"],10)
        self.assertEqual({r["joint"] for r in checks["increases"]},{"left_shoulder"})


if __name__=="__main__":
    unittest.main()
