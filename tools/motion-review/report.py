"""Build an offline HTML comparison and a separate CSV from motion reviews."""

import argparse
import csv
import hashlib
import json
import math
import tempfile
import time
from datetime import datetime
from pathlib import Path

from gallery import gallery

VERDICTS = ('保留', '已修复', '待复核', '待适配')
TEMPLATE = Path(__file__).with_name('report-template.html')

# Keep the exceptions visible when the wording of a detailed note changes.
# These are local motion-review observations, independent of release status.
MODEL_RECHECK = {
    'h-inchworm-walkout': '换模后重测交替掌撑、前脚掌落点及高平板支撑线。',
    'h-overhead-triceps-stretch': '换模后重测扶肘间隙和前臂与头部的距离。',
    'h-reverse-warrior': '换模时复查后手搭腿、后踝侧倾和上方手臂视线。',
    'h-revolved-chair': '换模后复查左手贴右大腿外侧和屈膝位置。',
    'h-crossbody': '换模时重测左掌与右上臂间隙，注意肩胛前移量和胸廓厚度。',
    'h-good-morning': '双手贴近后脑，换头型或发型后重测手指和后脑间隙。',
    'h-extended-side-angle': '保留 V5 逐指和头部控制，换模时复查前臂搭腿位置和视线。',
    'h-wall-palm-lift': '指尖间隙按 R3 中指指腹校准。换模后重测指尖贴墙和掌根抬起距离。',
    'h-wide-leg-fold-twist': '静撑采用分段脊柱并以胸部为锚点。换模后核对首尾姿势和右掌到砖顶、砖边的距离。',
    'o-stand-quad': '当前 V5 靠原有握持手型抓住鞋面靠近脚踝的位置。换模后重测指掌与鞋面、脚跟与臀部间距。',
    'h-wall-neck-bridge-hold': '后脑轻压毛巾，距主体约 0.47 毫米，和凸起包边重叠约 1.53 毫米。换模后按后脑轮廓和包边厚度重测，避免头部穿墙。',
    'h-wall-lean-side-leg-abduction': '叉腰的右手按 R3 髋部轨迹拟合，换模时复查手掌与髋部接触和右膝弯曲方向。',
    'h-standing-band-hip-adduction': '交叉时两侧大腿靠得近。换模后重测内侧网格、脚踝绑带和另一侧小腿间距。',
    'h-standing-single-arm-band-curl': '弹力带在鞋底下压扁，右脚外侧转向上方。换模后复查出带位置和右手握带。',
    'h-standing-split': '按 R3 手掌测点调整了双砖高度和位置。换模后重测掌面支撑、后脚尖方向和脚踝姿态。',
    'h-towel-behind': '握距约 40 厘米。换模后检查准备姿势下毛巾与臀部的间隙，以及两个握孔的方向。',
    'h-towel-isometric-deadlift': '本地审核配方使用 V5 逐指控制和 towel-release-r1 道具脚本。正式导出需接入同一脚本，重测松手时毛巾是否留在地面，抓紧时两端是否贴手。未模拟布料压缩。',
    'obliques-A': '垫子改为约 147 × 175 厘米。换模后复查前掌旋转支点和穿腿时两条腿的间隙。仅验证几何接触，没有模拟承重。',
    'h-quadruped-open': '用分段脊柱和头部轨道校准转胸动作，面部朝向近似表示视线。换模后重测头部与手的朝向及支撑掌位置。',
    'h-bird-dog-crunch': '两边分别测量肘膝表面。换模后检查收膝时的接触和中间经过时的离地高度。',
    'h-catcow-quad': '保留手膝支点。用分段脊柱和逐帧头部控制重测拱背和抬头，观察腰背轮廓和颈部过渡。',
    'h-frog-rock': '垫宽从 115 厘米加到 140 厘米。换模后复看脚内侧、膝盖和前臂接触，以及脚尖到垫边的距离。',
    'h-kneeling-thread-needle': '垫宽从 70 厘米加到 90 厘米，向穿手一侧移 10 厘米。换模时检查手背贴垫、头部与左臂间隙。',
    's-frog': '改用 140 × 175 厘米的垫子。后坐从 9 厘米缩短至约 2 厘米，保持 3.9 秒。换模后复测脚内侧与双掌。',
    't-kneeling-wrist-flexor-stretch': '按 R3 手掌接触点检查掌根和指垫。换模后重测指尖方向和掌根支撑。后坐从约 11 厘米缩短至约 6 厘米。',
    'forearms-A': '按口令从 8 秒延至 32 秒，每种手位摇四次。换模后复测手背贴垫和交替换手时的支撑，尤其要检查肩胛位移是否传到手上。',
    't-pseudo-planche-pushup-v2': '垫子从 183 × 61 厘米改为 193 × 80 厘米。换模后检查指尖到垫边的距离、手腕转角和肩膀前倾幅度。',
    'h-bear-plank': '落膝时按 R3 的膝部表面测量。原场景没有铺垫子，换模后检查落地时是否下陷、撑起时能否离地约 3 厘米。',
    'h-bear-shoulder-tap': '按原动作要求抬膝约 8 厘米。换模后复查左右掌触肩的位置、前臂和胸口的间隙。',
    'rotator-cuff-A': '两侧分别检查前臂与胸口的距离和掌心落点。复用俯卧撑接触肩的抬手段，每两秒换边。',
    'serratus-C': 'V5 固定握拳。双环握点离地 17 厘米，上缘外倾由 35° 调至 48°。换模需复测双拳与环轴、前臂与环框和吊带。',
    't-high-plank-back-kick': '按 R3 鞋形调节支撑脚。抬腿时鞋尖可以超出垫子投影，支撑脚始终留在垫上。',
    't-straight-arm-side-plank-switch': '采用 R3 鞋侧高度。两鞋横向间隙最小约 4 毫米，换鞋后检查换边时是否互穿、踩出垫边。',
    'h-lateral-plank-walk': '每边从 3 步改到 5 步，总时长从 6 秒改到 10 秒。步幅改为 9.6 厘米，单程仍为 48 厘米。换模时核对落脚和换向节奏。',
    'h-push-up-shoulder-tap': '换模时重测手掌与对侧肩头的距离，以及屈肘时前臂与胸部的间隙。两侧都要测。',
    'h-slider-body-saw': '前脚掌踩在 8 毫米厚的滑盘上。更换鞋形后重测盘面接触和前后滑动范围。',
    'h-towel-slider-pike': '8 毫米厚的毛巾按 R3 前脚掌位置移动。换模后重测趾底高度及毛巾前后位置。',
    'chest-A': '侧撑时两脚分别滚向鞋侧。足部离垫量按 R3 鞋形逐步校准，换鞋后重测转身、停顿和回落。',
    'chest-B': 'V5 双握，支架从高 16、间距 42 厘米改到高 36、间距 64 厘米。换模时核对双手握点和胸口下放深度。',
    'h-db-plank-drag': '右手为带哑铃的固定拳形，左手使用 V5 逐指控制。换模需重测哑铃两端、支撑掌和五指。',
    'h-db-renegade-row': '沿用 V5 双握和两个独立的六角哑铃。换模复查哑铃落地及握把处的手指。',
    'h-forearm-plank-knee-tap': '按 R3 膝盖表面确认轻点，左右膝最低离垫不到 1 毫米。换模时用膝盖表面复测。',
    'h-incline-pushup': '凳面加宽至 72 厘米，高度仍为 45 厘米。腕部弯曲最大角从 73° 增到 82°，鞋与小腿转角从 12° 增到 27°。换模复看推直时的手腕和前掌。',
    't-frog-stand': '按当前网格核对了膝与上臂的贴合及离地次序，未模拟实际受力。换模后复查膝盖支点。',
    't-lsit-tuck-planche-switch': '掌距从 44 改为 54 厘米。第 79 帧双臂和小腿之间已留出空间，但 R3 深屈膝时裤腿内侧仍有重叠。换模后复看第 79、131 帧。',
    't-tuck-planche': '掌距调到 50 厘米，腕前估算重心约 0.6 厘米。脚踝相对小腿转角从约 37° 增至 43°，换模后复查膝臂间隙和鞋尖高度。',
    't-wall-handstand-shift': '手距由 35 调至 38 厘米。支撑臂伸直，另一边抬起掌根。换模复查指尖和墙面接触。',
    'h-floor-nordic-hand-reset': '调整了长凳、支架和滚轴，以适配前掌贴垫的脚位。只核对几何接触，未模拟承重。',
    'h-kneeling-ab-wheel-rollout': '沿用 V5 双手握轮，跪垫加长。8 秒内由一次改作两次，换模时复核鞋尖和轮轴。',
    't-kneeling-fingertip-plank': '仅候选配方使用 V5 局部指节修正。手腕抬起从约 11 厘米改为 4.5 厘米，手腕最大扭转从 28.4° 增至 32.9°。换模后复核十指。',
    't-kneeling-fist-plank': '仅候选配方使用 V5 局部指节修正，保留原握拳角度。换模时检查拳形和食指、中指根的高度。',
    't-kneeling-wrist-pushup': '放平时由掌根和指尖触垫，V5 食指根仍留约 1 厘米间隙。换模复看掌面。',
    'abs-C': '大腿与上衣的交叉已消除。髋沟和膝窝处的裤面仍有局部折叠，换模后复看顶点。',
    'h-wall-hspu-negative': '补上屈膝下墙和交替移手复位，延长垫子。手腕扭转减小，最大弯曲从 77.3° 增至 88.9°。换模后复查腕部和头顶间隙。',
    'lats-C': '校正虚握后手腕最大偏折从 8.3° 增到 25°。换模复查双拳与握把贴合。',
    'h-tuck-front-lever': '大腿与上衣的交叉已消除。裤子在髋沟和膝窝处仍有相互重叠的三角面，髋沟处增加。换模后重点看第 120 帧。',
    'h-fixed-bar-vertical-pull': '按半程引体处理。单次上升约 15 厘米，顶端肘角约 91°，下巴停在杠下。',
    'h-flexed-arm-hang': '脚尖离地最小约 3.7 厘米。保留原循环，回到直臂后重新拉起，不包含松手下杠。',
    'h-straight-arm-hang-native': '保留专用握拳。手杠接触处约 0.15 毫米重叠，手腕偏折从 25.4° 增至 28.2°。换模时复查。',
    'scapular-B': '握距从 38 调至 40.8 厘米，手腕扭转减小，偏折从 30.6° 增至 32°。换模后复查肩宽和握距。',
    'h-alternating-heel-touch': 'V6 固定手型。两侧指尖离鞋跟约 0.32 毫米，换模后复看脚跟和指尖。',
    'h-hamstring-bridge-walkout': '步长保留 11 厘米，为避免走到最远时过度顶髋，抬髋高度从约 18 厘米改为 12 厘米。',
    'h-happy-baby': '双手扶在脚踝上方，V6 固定手型未做手指环握。后脑仍有 2 厘米薄垫。',
    'h-supine-tabletop-toe-tap': '来源为未合入主线的分支。点地侧膝角由约 90° 调至 73°，换模后复看点地和腰背贴合。',
    'h-seated-reachback': '两踝间距从 30 厘米改为约 53 厘米。垫子加宽至 82 厘米，换模后复查臀部贴垫和双膝朝向。',
    't-seated-straddle-lift-1leg': '支撑脚跟在垫内，抬起时鞋尖的投影超出垫侧边约 1.4 厘米。换模后复查指尖和垫边。',
    'h-skater-bound': '后脚改为交叉收回，摆腿速度峰值由每秒 1.89 米增加到 2.25 米。换模后复查双腿交叉和脚尖。',
    'o-squat-jump-stick': '按训练稿从小跳开始。最高点前掌离地从约 27 厘米改为 13 厘米。落稳后停留从 0.57 秒延长到 1 秒。',
    'h-step-back-squat-thrust': '站起时保留约 15° 的屈膝。双掌和腕部已核对，换模后仍需看手指张开角度。',
    't-spanish-squat': '按 V6 小腿轮廓绕带，未模拟弹力和裤面压缩。换模后复查膝后贴合。',
    'h-jumping-jack': '前掌起跳和落地需要脚趾独立转动。换模后复测鞋底和脚踝，尤其是宽站位的落地缓冲。',
    'h-march-in-place': '按项目训练稿每侧提膝 0.7 秒、还原 0.8 秒。8 秒内由 6 组左右踏步改为 2 组，首尾各留 1 秒。',
    'h-single-leg-chair-sit-to-stand': '原版来自未合入主线的分支。椅面从 48 厘米降低到 43 厘米，换模后复查坐姿和脚底接触。',
    'h-band-leg-out': 'V5 右手握带。新模型复查握拳内的两股带子与前掌底部的贴合。此次还加宽了垫子。',
    'h-supine-band-march': '鞋底用薄带表示受压部分，检查了几何间隙。未模拟弹力和鞋底形变，换模需重测。',
    'glute-max-A': '手掌的接触点在垫内，手指有一部分伸出垫边。换模时复看垫宽、肩部贴垫和肘部宽度。',
    'hip-flexors-B': '按项目现行口令改为双脚背套带。带子画到鞋底边缘，未模拟脚底受压部分和弹力。换模时复看贴合。',
    'h-towel-isometric-curl': '这里用 V5 握住直径 3 厘米的毛巾卷，未模拟布料压缩。换模后复查手指握持和鞋底接触。',
    'h-table-heel-loaded-hinge': '这里用 V5 左手握铃。换模时复看右手扶胯、哑铃与大腿的间隙，以及脚跟搭桌的位置。',
    'h-stair-single-leg-full-range-calf-raise': '当前用 V5 握住扶手。换模后复测握把、台阶边与前脚掌的接触，确认脚跟仍能低于踏面。',
    'h-squat-to-stand': '图中 V5 能弯指抓鞋，腰胯处衣料仍有局部重叠。V6 复测时大腿没有穿进腹部，换模后还需对齐手指与鞋面。',
    'h-lateral-lunge-reach-rotation': '转体时撑地手腕弯曲由约 57° 增到 73°，扭转由约 93° 降到 14°。换模后复查撑手和伸直侧脚踝。',
    'h-jump-rope-sim': 'V6 使用张开的原生手掌。换模后复看模拟握绳的手型，保留每跳一次转腕一圈。',
    'h-db-calf-raise': 'V5 双手握铃时使用刚性鞋尖支撑。换模后复查前掌贴地和提踵高度。',
    'h-db-supported-calf-raise': 'V5 的前掌不能独立弯折。换模后同时复查鞋底、扶墙手和哑铃。',
    'h-dancer-pose': '当前是开掌贴住内踝。换模后复查手指位置和踝部接触。',
    'h-burpee': '深蹲撑地时，靠近镜头的膝盖后侧仍有一小处尖折。换模后请复看第 30 帧的裤腿轮廓。',
    'h-towel-isometric-row': 'V5 握拳依赖逐指控制。换模时复测毛巾与手指接触，并确认下游使用修订后的 8 秒循环。',
    'h-quadruped-palm-lift': '本项依赖 V5 的逐指控制，换模时需重测指根与垫面的接触。',
    'w-dead-bug': '腰背与垫面还有空隙。',
    'h-low-foot-assisted-elbow-support-shift': '双肘仍比肩窄，支撑时手腕最大弯折从 71° 增至 78°。',
    'n-thomas-test': '放平的那条腿，大腿下方仍有约 2 厘米空隙。',
    'h-toe-squat': '坐到底时，大腿和小腿的表面仍有重叠。',
}
CUE_RECHECK = {
    'h-wall-elbow-abduction-hold': '沿用六秒示意循环，文字要求每侧撑二十秒。播放时按训练时长计时。',
    'h-supine-heel-slide': '脚跟滑动已修正。原动画高亮大腿，文案标签为腹肌。本轮保留原高亮，留待内容复核。',
    'o-supported-hip-hitch': '按现行每次 4 秒的口令，8 秒内由一次改为两次。请核对跟练节拍。',
    'h-tuck-jump': '保留原演示的 6 秒 3 跳，跟练口令按每跳 2.5 秒。换模时需核对节拍。',
    'h-sumo-pry': '本次按本地动作说明让手肘推膝，两轮由 8 秒改为 11 秒。旧口令只提示主动外撑，换模时请一起核对口令节奏。',
    'h-adductor-rock': '为让右脚整脚掌踩稳，脚尖朝双手方向斜转约 38°。小腿相对鞋面仍有约 44° 到 54° 的侧倾，需看右踝。',
    'h-wall-single-leg-tibialis-long-hold': '演示沿用发布版的 2 秒停顿，本地训练提示写了 5 秒。',
    'h-plank-jack': '口令要求肩臀同高。当前让肩、髋、踝接近一条直线，髋关节比肩低约 10 厘米。',
}


def read_json(path):
    return json.loads(path.read_text(encoding='utf-8-sig'))


def coordinates(panel):
    """Keep only finite world positions. Missing joints leave a gap."""
    out = {}
    for name, xyz in (panel.get('joints') or {}).items():
        if (isinstance(xyz, list) and len(xyz) == 3
                and all(type(v) in (int, float) and math.isfinite(v) for v in xyz)):
            out[name] = [round(v, 5) for v in xyz]
    return out


def paired_stills(root, key, count, review):
    """Expose only complete local sets. A run may still be writing the next pair."""
    folder = root / 'stills'
    try:
        meta = read_json(folder / f'{key}.json')
        if not isinstance(meta, dict) or meta.get('id') != key:
            return []
        panels = meta.get('panels')
        if not isinstance(panels, list) or len(panels) != count or count % 2:
            return []
        expected = {f'{key}-{i}.png' for i in range(count)}
        stills = []
        for i, panel in enumerate(panels):
            if not isinstance(panel, dict):
                return []
            name, frame, label = (panel.get(k) for k in ('file', 'frame', 'label'))
            if (not isinstance(name, str) or name not in expected
                    or type(frame) is not int or frame < 0
                    or not isinstance(label, str) or not label.strip()):
                return []
            expected.remove(name)
            if i % 2 and panel.get('camera') != panels[i - 1].get('camera'):
                # Two angles of the very same retained hold. All revision
                # comparisons still require identical cameras.
                prev=panels[i-1]
                if not (key=='t-reverse-plank-hold-fingers-out' and review['verdict']=='保留'
                        and review['before']==review['after'] and prev['frame']==frame
                        and prev['specHash']==panel['specHash']==review['specHash']
                        and prev['recipe']==panel['recipe']==review['recipe']
                        and all(prev['camera'][k]==panel['camera'][k] for k in ('w','h','span','target'))):
                    return []
            evidence=review.get('staticStretch',review) if 2<=i<4 else review
            if i%2 and panel.get('specHash') and panel['specHash']!=evidence.get('specHash'):
                return []
            image = (folder / name).read_bytes()
            if (not image.startswith(b'\x89PNG\r\n\x1a\n')
                    or not image.endswith(b'\0\0\0\0IEND\xae\x42\x60\x82')
                    or 'sha256' in panel and hashlib.sha256(image).hexdigest() != panel['sha256']):
                return []
            stills.append(dict(file=name, frame=frame, label=label))
        return stills
    except (OSError, ValueError):
        return []


# Keep source sequence numbers stable, including rows outside the training review.
# The six-step was classified as stability in the source catalog.
def dance_item(key):
    return key.startswith(('h-breaking-', 'breaking-', 'h-toprock-', 'vid-d-bboy-', 'vid-d-thomas-', 'vid-d-airflare-', 'vr7-baby-freeze'))


def collect(root, actions):
    results = []
    for path in (root / 'reviews').glob('*.json'):
        r = read_json(path)
        key = r.get('id')
        if key not in actions or key != path.stem or r.get('verdict') not in VERDICTS:
            raise ValueError(f'检查文件名、动作 ID 和审核结论 {path}')
        if dance_item(key):
            continue
        a = actions[key]
        mtime = path.stat().st_mtime_ns
        entry = {k: r.get(k) for k in (
            'id', 'verdict', 'summary', 'model', 'frames', 'metrics', 'metricLabels',
            'note', 'before', 'after', 'spec', 'specHash', 'recipe', 'view', 'focus',
            'issueFrames', 'issueType', 'modelFollowup',
            'staticStretch',
            'afterFrames',
        )}
        if key in ('h-towel-isometric-row','h-sumo-pry','h-lateral-plank-walk','forearms-A'):
            entry['afterFrames']=read_json(root/r['after'])['N']
        entry.update(
            name=a['name'], seq=a['sequence'], source=a.get('source'),
            published=(a.get('published') or {}).get('name'),
            updated=datetime.fromtimestamp(mtime / 1e9).strftime('%m-%d %H:%M'),
            panels=[dict(label=p.get('label'), frame=p.get('frame'), joints=coordinates(p))
                    for p in (r.get('panels') or [])],
        )
        if key in ('h-band-hip-ir','n-seated-ir-drop'):
            entry.update(view='正面',focus='rightShin')
        if key=='h-wall-rear-foot-split-squat':
            text=read_json(Path(r['recipe']).parent.parent/'text'/(key+'.json'))
            entry['name']=text['name']['zh']
            entry['cue']=text['cues'][0]['text']['zh']
        entry['stills'] = paired_stills(root, key, len(entry['panels']) or 2, r)
        entry['modelFollowup'] = entry['modelFollowup'] or MODEL_RECHECK.get(key)
        entry['watch'] = CUE_RECHECK.get(key) or entry['modelFollowup']
        results.append((mtime, a['sequence'], entry))
    return dict(total=sum(not dance_item(key) for key in actions), items=[x[2] for x in sorted(results, reverse=True)])


def initial_rows(root, actions):
    plan = root / '逐项审核.csv'
    if plan.exists():
        with plan.open(encoding='utf-8-sig', newline='') as f:
            rows = list(csv.DictReader(f))
        if len(rows) != len(actions) or {r['ID'] for r in rows} != set(actions):
            raise ValueError('逐项审核.csv 与动作来源.json 的 ID 不一致')
        return rows
    return [dict(序号=a['sequence'], ID=key, 动作=a['name'], 审核状态='待审核')
            for key, a in actions.items()]


def observations(review, side):
    return '；'.join(f"{m['label']} {m[side]}" for m in review.get('metrics') or []
                    if m.get(side) is not None)


def update_row(row, r):
    """Distinguish sampled phases of a single take from two distinct revisions."""
    # Preserve candidate metrics and provenance even when the change needs review.
    fixed = r['verdict'] == '已修复' or (
        r['verdict'] == '待复核' and bool(r.get('after')) and r['after'] != r.get('before'))
    panels = r['panels']
    labels = [p['label'] or '姿势' for p in panels]
    frames = [f"{label} 第 {p['frame']} 帧" for label, p in zip(labels, panels)
              if p['frame'] is not None]
    before, after = observations(r, 'before'), observations(r, 'after')
    original = ''
    if not fixed:
        if before == after or not before or not after:
            original = before or after
        else:
            pair = r.get('metricLabels') or labels
            if len(pair) != 2:
                pair = ['观察一', '观察二']
            original = f'【{pair[0]}】{before} 【{pair[1]}】{after}'
    if r.get('cue'):
        row['本地首条要领']=r['cue']
    row.update(
        动作=r['name'], 审核状态=r['verdict'], 审核结论=r['summary'], 实测模型=r['model'],
        帧数=r['frames'], 修订帧数=(r['afterFrames'] or r['frames']) if fixed else '',
        对照帧=' / '.join(frames), 原轨实测=original,
        问题帧或区间=r['issueFrames'], 问题归属=r['issueType'],
        修前实测=before if fixed else '', 修后实测=after if fixed else '',
        修订规格=r['spec'] if fixed else '', 修订配方=r['recipe'] if fixed else '',
        证据位置=f"reviews/{r['id']}.json", 原始测量=r['before'],
        修后测量=r['after'] if fixed else '', 复核说明=r['note'],
        留待新模型复核=r['modelFollowup'] or (r['note'] if r['verdict'] == '待适配' else ''),
        提示与动作待核对=CUE_RECHECK.get(r['id'], ''),
        更新日期=r['updated'],
    )
    row['实测规格 SHA256 LF'] = r['specHash']
    if other:=r.get('staticStretch'):
        row.update(同编号静态规格=other['spec'],同编号静态配方=other['recipe'],
                   同编号静态原测量=other['before'],同编号静态修后测量=other['after'],
                   同编号静态规格指纹=other['specHash'])


def csv_cell(value):
    # Display untrusted text as text when the CSV is opened in Excel.
    if isinstance(value, str) and value.lstrip().startswith(('=', '+', '-', '@')):
        return "'" + value
    return value


def write_progress(draft, rows, reviews):
    by_id = {r['id']: r for r in reviews}
    for row in rows:
        if dance_item(row['ID']):
            row.update(审核状态='跳过', 审核结论='舞蹈动作，不计入训练与拉伸审核')
        elif row['ID'] in by_id:
            update_row(row, by_id[row['ID']])
    fields = ['序号', 'ID', '动作', '审核状态', '审核结论', '实测模型', '帧数', '修订帧数', '对照帧',
              '原轨实测', '修前实测', '修后实测', '复核说明', '证据位置', '更新日期',
              '批次', '分组', '来源', '修订规格', '修订配方', '实测规格 SHA256 LF',
              '原始测量', '修后测量', '问题帧或区间', '问题归属', '留待新模型复核']
    fields.extend(k for k in dict.fromkeys(k for row in rows for k in row) if k not in fields)
    with draft.open('w', encoding='utf-8-sig', newline='') as f:
        writer = csv.DictWriter(f, fieldnames=fields)
        writer.writeheader()
        for row in rows:
            writer.writerow({k: csv_cell(v) for k, v in row.items()})


def publish(draft, destination):
    """Windows may still hold the just-read report open for a moment."""
    for delay in (0.05, 0.1, 0.25, 0.5, 1):
        try:
            draft.replace(destination)
            return
        except PermissionError:
            time.sleep(delay)
    draft.replace(destination)


def build(root):
    actions = read_json(root / '动作来源.json')['actions']
    data = collect(root, actions)
    rows = initial_rows(root, actions)
    body = json.dumps(data, ensure_ascii=False, allow_nan=False, separators=(',', ':'))
    template = TEMPLATE.read_text(encoding='utf-8')
    assert template.count('__REVIEWS__') == 1
    html = template.replace('__REVIEWS__', body.replace('<', r'\u003c'))
    output = root / '动作对照.html'
    progress = root / '审核进度.csv'
    # Never rewrite the source plan. Each output is replaced atomically.
    with tempfile.TemporaryDirectory(dir=root) as temp:
        draft = Path(temp) / output.name
        sheet = Path(temp) / progress.name
        draft.write_text(html, encoding='utf-8')
        write_progress(sheet, rows, data['items'])
        overview=Path(temp)/'人体对照总览.html'
        overview.write_text(gallery(data),encoding='utf-8')
        publish(overview,root/overview.name)
        publish(draft, output)
        publish(sheet, progress)
    print(f'{len(data["items"])} / {data["total"]}  {output}  {progress}')


if __name__ == '__main__':
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument('--root', type=Path, required=True, help='包含动作来源.json 和 reviews 的目录')
    build(p.parse_args().root)
