#!/usr/bin/env python3
"""r2-v46: voiceGuide drafts for the 7 fitness-1207 actions that shipped without one (STYLE §8 讲解不是指挥).
Writes catalog/production/v3-text/<id>.json voiceGuide (status script-only; pack build flips to ready). Idempotent."""
import json, pathlib
ROOT = pathlib.Path(__file__).resolve().parents[2]
TEXT = ROOT / 'catalog/production/v3-text'
BASE = {"format": "pose-hub-voice-guide@1", "status": "script-only"}
RATE = {"speechRate": {"zhCharsPerSecond": 4, "enWordsPerSecond": 2.5}, "sharedVocabulary": "catalog/voice-v2/script.json#common"}
def L(**k): return k
def reps(rep_s, rems, after, extra=None):
    d = {**BASE, "mode": "reps", **RATE, "repSeconds": rep_s}
    d.update(extra or {})
    d.update({"phaseCues": "none", "count": {"key": "n.{rep}", "at": "rep-end"}, "reminders": rems})
    d.update(after); return d
SIDE_L = {"sides": {"order": ["left", "right"], "perSide": "each-side-separately", "note": "一侧全部组做完再换边"}}
DRAFTS = {
 'h-chair-side-sit-hip-flexor-stretch': {**BASE, "mode": "hold", **RATE, "set": [
    {"at": 0, "key": "p.go"},
    L(at=4, role="posture", zh="靠椅那条大腿坐实，上身别往前倒", en="Keep the seated thigh down and your chest upright", **{"from": ["cue2", "commonErrors[0]"]}),
    L(at=13, role="halfway", zh="后腿膝盖朝着地，脚尖轻轻点地就行", en="Back knee faces the floor, toes barely touching", **{"from": ["cue3"]}),
    L(at=21, role="form", zh="胯往前送，送到大腿前面有拉伸感就够了", en="Ease your hips forward until the front of the thigh opens", **{"from": ["cue1", "cautions[1]"]}),
    {"at": 27, "key": "n.3"}, {"at": 28, "key": "n.2"}, {"at": 29, "key": "n.1"}],
    "afterSet": {"moreSetsSameSide": ["p.rest", "sec.15"], "sideDone": ["p.release", "p.switch_right"], "allDone": ["p.release", "p.nice"]},
    "sides": {"order": ["left", "right"], "perSide": "each-side-separately", "note": "一侧全部组做完再换边；换边准备 10 秒（training.sideSwitchSeconds，App 未接入）"}},
 'h-table-assisted-cossack-squat': reps(8.0, [
    L(afterRep=1, role="form", zh="蹲那侧整只脚贴着地，膝盖对着脚尖", en="Bent-side foot stays flat, knee follows the toes", **{"from": ["cue3", "commonErrors[0]"]}),
    L(afterRep=3, role="halfway", zh="桌子只用来扶稳，别靠手把身体拉向另一侧", en="The table is for balance, not for pulling yourself across", **{"from": ["cue2", "commonErrors[1]"]}),
    {"afterRep": 5, "key": "p.last_rep"}],
    {"before": ["p.right_first"], "afterSet": {"moreSets": ["p.rest", "sec.45"], "allDone": ["p.nice"]}}, {"repUnit": "left+right"}),
 'h-table-heel-loaded-hinge': reps(6.0, [
    L(afterRep=2, role="form", zh="背拉长放平，屁股往身后够，别低头弓背", en="Keep your back long and let your hips reach behind you", **{"from": ["cue1", "commonErrors[0]"]}),
    L(afterRep=5, role="halfway", zh="搭桌那条腿一直伸直，哑铃别碰到大腿", en="Raised leg stays straight and the dumbbell clears that thigh", **{"from": ["commonErrors[1]"]}),
    {"afterRep": 9, "key": "p.last_rep"}],
    {"afterSet": {"moreSets": ["p.rest", "sec.60"], "allDone": ["p.nice"], "sideDone": ["p.switch_right"]}, **SIDE_L}),
 'h-towel-isometric-lateral-raise': reps(10.5, [
    L(afterRep=1, role="form", zh="手留在原地不往上走，劲往两边使，肩膀离耳朵远一点", en="Hands stay put while you press outward, shoulders away from your ears", **{"from": ["cue1", "commonErrors[0]"]}),
    L(afterRep=3, role="halfway", zh="身子坐正别往一边歪，肩膀发紧就少使点劲", en="Sit square without leaning, and ease off if your shoulders strain", **{"from": ["commonErrors[0]", "cautions[0]"]}),
    {"afterRep": 4, "key": "p.last_rep"}],
    {"afterSet": {"moreSets": ["p.rest", "sec.60"], "allDone": ["p.nice"]}}),
 'h-wall-dead-bug': reps(4.0, [
    L(afterRep=2, role="form", zh="手臂伸直，手掌压着墙不滑", en="Arms straight, palms fixed on the wall", **{"from": ["cue1", "commonErrors[1]"]}),
    L(afterRep=5, role="halfway", zh="腰一翘起来，脚跟就抬高点", en="Back arching? Aim the heel higher", **{"from": ["commonErrors[0]", "cautions[0]"]}),
    {"afterRep": 9, "key": "p.last_rep"}],
    {"afterSet": {"moreSets": ["p.rest", "sec.45"], "allDone": ["p.nice"]}}),
 'h-wall-rear-foot-split-squat': reps(6.0, [
    L(afterRep=2, role="form", zh="前脚整只踩实，前膝对着脚尖别往里倒", en="Front foot flat, front knee tracking over the toes", **{"from": ["cue1", "commonErrors[0]"]}),
    L(afterRep=5, role="halfway", zh="上身立直，后脚背一直贴着墙", en="Chest tall and the back foot stays on the wall", **{"from": ["cue3", "commonErrors[1]"]}),
    {"afterRep": 7, "key": "p.last_rep"}],
    {"afterSet": {"moreSets": ["p.rest", "sec.60"], "allDone": ["p.nice"], "sideDone": ["p.switch_right"]}, **SIDE_L}),
 'h-wall-slide-squat-overhead': reps(6.0, [
    L(afterRep=2, role="form", zh="后脑、上背、屁股和手背都贴着墙", en="Head, upper back, hips and hands all touch the wall", **{"from": ["cue1", "commonErrors[1]"]}),
    L(afterRep=5, role="halfway", zh="脚跟踩实，侧面看膝盖不超过脚尖", en="Heels flat, knees stay behind your toes", **{"from": ["cue4", "commonErrors[0]"]}),
    {"afterRep": 9, "key": "p.last_rep"}],
    {"afterSet": {"moreSets": ["p.rest", "sec.45"], "allDone": ["p.nice"]}}),
}
if __name__ == '__main__':
    for aid, vg in DRAFTS.items():
        p = TEXT / f'{aid}.json'; t = json.loads(p.read_text('utf-8'))
        t['voiceGuide'] = vg
        p.write_text(json.dumps(t, ensure_ascii=False, indent=2) + '\n', 'utf-8')
        print('wrote', aid)
