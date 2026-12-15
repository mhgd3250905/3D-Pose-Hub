// Render just the chosen comparison poses with their original, pinned adapters.
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {createServer} from 'vite';
import {Vector3 as V, Quaternion} from 'three';
import {loadRecipe,openScene,stageAt} from '../action-package-v3/recipe-scene.mjs';
import {loadTheme,config} from '../../drill-anim/lib/config.mjs';
import {sampleTrack} from '../../drill-anim/specs/_draft-native8-r1.mjs';
import {install,visibleFixedMeshes} from './measure.mjs';

const [qa,folder,...ids]=process.argv.slice(2);
const out=path.resolve(qa,folder);
const read=p=>JSON.parse(fs.readFileSync(path.join(qa,p),'utf8'));
const hash=b=>createHash('sha256').update(b).digest('hex');
const lf=p=>hash(fs.readFileSync(p,'utf8').replaceAll('\r\n','\n'));
const preset={
 'h-bent-knee-inverted-row':[1,.21,.23],
 'h-straight-leg-v-up':[.23,.25,1],
 't-roll-adductors':[.3,.69,-1],
 't-roll-glutes':[.59,.42,-1],
 't-one-arm-front-support-press':[.28,.32,1],
 'h-wall-single-leg-tibialis-raise':[1,.08,.43],
 'h-wall-supported-tfl-stretch':[.32,.13,1],
 't-footwork-low-single-leg-kick-out':[.69,.18,1],
 't-footwork-single-leg-squat-hold':[.54,.17,1],
 'h-supine-cross-knee-press':[.28,.52,1],
 'o-bicycle-crunch':[.12,.52,1],
 'o-floor-glute-bridge':[.03,.2,1],
 't-supine-chin-tuck-head-lift':[.03,.12,1],
 't-supine-head-rotation':[.1,1,.14],
 't-prone-y-raise':[.12,1,.5],
 'h-supine-active-hamstring-stretch':[.12,.28,1],
 't-crab-reach':[.18,.32,1],
 'h-prone-pec-stretch':[.53,1,.43],
 's-figure4':[1,.55,.37],
 'n-windshield':[.48,.85,1],
 't-hollow-rock':[1,.18,.05],
 't-supine-straddle-open-close':[.72,.56,1],
 'h-supine-scissor-kick':[.53,1,.68],
 'h-supine-toe-tap':[.14,.25,1],
 'h-supine-twist':[.55,.96,.44],
 'n-leg-circles':[.45,.75,1],
 'h-supine-bilateral-leg-raise':[.11,.19,1],
 'h-supine-cactus-chest':[.06,1,.35],
 'h-supine-overhead-arm-raise':[.16,.22,1],
 'h-supine-pelvic-tilt':[.07,.05,1],
 'h-pilates-double-leg-stretch':[.16,.27,1],
 'h-reverse-crunch':[.18,.24,1],
 'h-sit-up':[.17,.26,1],
 'h-supine-alternating-leg-lower':[.2,.19,1],
 'h-crunch':[.12,.22,1],
 'h-frog-pump':[.68,.58,1],
 'h-hollow-arch-roll':[1,.28,.13],
 'h-knee-hug':[.16,.29,1],
 'h-banana':[.08,1,.38],
 'h-bridge-knee-open':[.69,.68,1],
 'h-bridge-overhead':[.11,.23,1],
 'h-butterfly-active':[.65,1,.28],
 'h-b-stance-bridge':[.11,.19,1],
 'h-side-plank-crunch':[.15,.24,1],
 'h-side-plank-reach-through-straight':[.35,.38,1],
 't-forearm-side-plank':[.12,.18,1],
 't-side-lying-straight-leg-abduction':[.18,.35,1],
 'w-clamshell':[-.45,.42,1],
 'h-inner-thigh':[.13,.36,1],
 'h-open-book':[.43,1,.25],
 'h-reverse-clam':[-.55,.42,1],
 'h-side-er':[.37,.36,1],
 'h-side-lying-double-leg-lift':[.12,.35,1],
 'h-side-lying-oblique-v-up':[-.14,.35,1],
 'h-superman':[.09,.25,1],
 'h-upward-dog':[-.21,.14,1],
 'n-prone-hip-ext':[.19,.24,1],
 'n-prone-ir':[-1,.4,.23],
 'scapular-A':[.16,1,.43],
 't-prone-t-w':[.24,1,.51],
 'w-prone-swimmer':[.12,1,.54],
 'h-prone-hand-behind-back-lift-off':[-.06,.85,1],
 'h-prone-lat-pulldown':[.06,1,.72],
 'h-prone-reverse-snow-angel':[.09,1,.65],
 'h-prone-scorpion':[-.12,.83,1],
 'h-prone-straight-leg-abduction':[.1,.76,1],
 'h-prone-w-raise':[.36,.94,1],
 'h-sphinx':[-.34,.18,1],
 'h-three-legged-dog':[.12,.18,1],
 'h-wild-thing':[-.18,.25,1],
 'h-bow-pose':[.38,.28,1],
 'h-cobra':[.22,.22,1],
 'h-elbow-lever-prep':[-.46,.19,1],
 'h-prone-alternating-leg-lift':[-.21,.27,1],
 'h-prone-y-back-extension-hold':[.35,.85,1],
 't-prone-straight-leg-raise':[.3,.49,1],
 'h-side-lying-triceps-press':[.18,.45,1],
 'h-full-bridge-controlled-hold':[1,.17,.13],
 'h-supine-active-straight-leg-raise':[.18,.20,1],
 'h-supine-straddle-upper-back-shift':[.74,.44,1],
 't-hollow-flutter-kick':[1,.3,.12],
 'h-dd-shoulder':[.15,.19,1],
 'h-dolphin-pose':[-.29,.25,1],
 'h-pike-scapular-elevation':[-.2,.18,1],
 't-standing-high-side-leg-hold':[.24,.15,1],
 't-standing-neck-extensor-stretch':[-1,.15,.45],
 't-standing-scalene-stretch':[.18,.1,1],
 't-standing-shrug-release':[.12,.11,1],
 'h-warrior-two':[.12,.16,1],
 'n-pelvis-circle':[.14,.12,1],
 'o-stand-sidebend':[.32,.12,1],
 't-standing-clasp-chest-opener':[-.88,.16,-1],
 't-standing-neck-isometric':[-.38,.1,1],
 't-standing-neck-side-stretch':[.12,.12,1],
 't-standing-straddle-hands-floor':[-.54,.28,1],
 't-standing-wrist-flexor-stretch':[-.8,.16,1],
 't-standing-levator-stretch':[.27,.17,1],
 'o-standing-glute-squeeze':[.58,.12,1],
 't-standing-chin-tuck':[1,.06,.2],
 'h-standing-knee-to-elbow':[.15,.15,1],
 'h-standing-side-crunch':[-.20,.12,1],
 'h-standing-trunk-rotation':[-.6,.28,1],
 'h-standing-wrist-extensor-stretch':[-1,.35,.49],
 'h-standing-y-raise':[-.4,.15,1],
 'h-sumo-shoulder-twist':[.18,.19,1],
 'h-toy-soldier-kick':[-1,.18,.52],
 'h-triangle-stretch':[-.24,.14,1],
 'h-warrior-one':[.32,.14,1],
 'h-warrior-three':[.26,.17,1],
 'h-rock-to-stand':[-1,.14,.26],
 'h-shoulder-cars':[-.6,.18,1],
 'h-side-leg-raise':[.23,.1,1],
 'h-split-stance-overhead-reach':[-.85,.18,1],
 'h-standing-arm-circles':[-.50,.16,1],
 'h-standing-arm-extension-stretch':[-1,.17,-.71],
 'h-standing-back-extension':[-1,.16,-.45],
 'h-standing-forearm-rotation':[-.73,.46,1],
 'h-inchworm-walkout':[1,.14,.22],
 'h-lateral-shuffle':[.24,.20,1],
 'h-overhead-triceps-stretch':[-.65,.1,1],
 'h-pyramid-pose':[1,.20,.35],
 'h-reverse-warrior':[.28,.13,1],
 'h-revolved-chair':[-1,.16,.46],
 'h-crossbody':[-.45,.14,1],
 'h-extended-side-angle':[.18,.12,1],
 'h-good-morning':[.85,.16,1],
 'h-high-knees':[.95,.11,1],
 'h-horse-stance-arm-opener':[.3,.12,1],
 'h-horse-stance-overhead-reach':[.47,.12,1],
 'h-horse-stance-side-bend':[.15,.1,1],
 'h-horse-stance-twist-reach':[.12,.32,1],
 'h-bent-knee-backward-walk':[1,.13,.32],
 'h-biceps-self':[-.6,.23,1],
 'h-bilateral-upper-back-hug':[.42,.18,1],
 'h-carioca-walk':[.24,.32,1],
 'h-chair-pose':[.42,.1,1],
 't-9090-back-knee-lift':[.98,.46,.36],
 't-lsit-vsit-circles':[.7,.32,1],
 't-seated-straddle-ext':[.45,.24,1],
 't-seated-straddle-lifts':[.61,.19,1],
 'lats-A':[.2,.095,1],
 'n-seated-straddle-active-fold':[.84,.39,1],
 's-butterfly':[.32,.53,1],
 's-seated-fold':[1,.24,.26],
 'h-rolling-like-a-ball':[1,.11,.12],
 'h-russian-twist':[.35,.42,1],
 'hip-flexors-A':[.18,.10,1],
 'h-cross-legged-sit-to-stand':[.55,.25,1],
 'h-double-pigeon':[.32,.30,1],
 'h-pilates-saw':[.24,.41,1],
 'quadriceps-A':[.26,.16,1],
 't-quadruped-wrist-circle':[-.48,1.1,1],
 't-quadruped-wrist-shift':[.23,.29,1],
 'h-boat-pose':[.2,.17,1],
 'h-kneeling-forearm-wiper':[-.55,1,.7],
 'h-puppy-pose':[-.22,.19,1],
 'h-shin-box-get-up':[.65,.52,1],
 'h-tall-kneeling-hip-hinge':[.24,.18,1],
 'h-tall-kneeling-overhead-reach':[.75,.17,1],
 'h-half-kneeling-overhead-reach':[.65,.18,1],
 's-kneel-hipflex':[1,.19,.35],
 'h-camel-pose':[.24,.22,1],
 'h-gate-pose':[.24,.23,1],
 'h-9090-liftoff':[1,.56,.28],
 'h-hands-free-active-9090-transfer':[.14,.59,1],
 't-straddle-active-lift':[.17,.29,1],
 't-neck-wrist-finger-wakeup':[.18,.10,1],
 'h-half-kneeling-hip-rock':[1,.23,.52],
 'h-wall-triceps-extension':[.33,.16,1],
 'h-doorframe-hamstring-stretch':[.17,.26,1],
 'h-supine-knee-to-opposite-shoulder':[-.42,.66,-1],
 't-roll-chest-opener':[.24,1,.72],
 't-quadruped-backhand-press':[.53,.22,1],
 'h-seated-towel-calf-stretch':[-.84,.40,.74],
 'h-side-lying-quad-stretch':[.12,.97,-.64],
 'h-self-resisted-row':[-.70,.40,1],
 'h-step-calf-stretch':[.38,.21,-1],
 't-roll-quads':[-.12,.35,1],
 't-roll-hamstrings':[.21,.26,1],
 't-roll-lateral-thigh':[.21,.30,1],
 't-roll-lats':[-.12,.33,1],
 'h-supported-shoulder-pendulum':[-1,.43,.68],
 'h-wall-slide-lift-off':[.37,.14,1],
 't-roll-upper-back':[-.13,.31,1],
 'h-wall-straddle':[-1,.56,.45],
 'hamstrings-B':[.16,.19,1],
 'hip-abductors-B':[1,.49,.49],
 'w-chair-hip-thrust':[.08,.16,1],
 'h-straight-leg-table-inverted-row':[1,.12,.67],
 'h-supine-band-leg-press':[.39,.34,1],
 'h-supine-db-serratus-punch':[.42,.25,1],
 'h-table-inverted-curl':[1,.15,.6],
 'h-towel-short-arc-quad':[.29,.25,-1],
 'h-wall-dead-bug':[.29,.27,1],
 'h-db-floor-fly':[.87,.72,.22],
 'h-db-floor-press':[.66,.54,1],
 'h-db-floor-pullover':[-.56,.6,1],
 'h-db-floor-skull-crusher':[-1,.54,.21],
 'h-db-glute-bridge':[.1,.06,1],
 'h-db-sit-up-press':[.78,.37,1],
 'h-db-tate-press':[.84,.72,.56],
 'o-supported-hip-ir':[-.34,.18,1],
 'o-supported-knee-curl':[-1,.14,-.36],
 'o-wall-hip-hinge-stretch':[-1,.13,-.28],
 'obliques-B':[-.8,.2,1],
 'obliques-C':[.25,.2,1],
 'quadriceps-B':[-1,.09,-.28],
 'rotator-cuff-B':[-.25,.42,1],
 'rotator-cuff-C':[.36,.18,1],
 'serratus-B':[-1,.15,-.45],
 't-wall-leg-arc-swing':[.36,.38,-1],
 'h-wall-palm-lift':[-1,.12,-.22],
 'h-wall-pec':[.90,.24,1],
 'h-wall-split-arm-slide':[-.54,.1,-1],
 'h-wall-wrist-flexor-stretch':[-1,.18,-.38],
 'h-wide-leg-fold-twist':[.76,.24,1],
 'hip-flexors-C':[-1,.17,.62],
 'lats-B':[-1,.21,.55],
 'n-slider-lateral':[-.12,.21,1],
 'n-wide-fold':[-1,.22,.46],
 'o-stand-crossreach':[-.26,.18,1],
 'o-stand-ham':[-1,.18,.6],
 'o-stand-quad':[-.96,.13,-.56],
 'h-towel-overhead-side-bend':[-.18,.1,1],
 'h-towel-pass':[-1,.15,.52],
 'h-towel-pulldown':[-.41,.16,1],
 'h-wall-angel':[-.38,.10,1],
 'h-wall-backhand-wrist-stretch':[-1,.19,-.34],
 'h-wall-calf':[-1,.17,-.26],
 'h-wall-calf-bent-knee':[-1,.17,-.26],
 'h-wall-elbow-abduction-hold':[-.39,.14,1],
 'h-wall-forearm-slide-lift-off':[-1,.09,-.15],
 'h-wall-lean-side-leg-abduction':[-.47,.2,1],
 'h-wall-leg-swing-fb':[-1,.19,.41],
 'h-wall-neck-bridge-hold':[-1,.12,.31],
 'h-split-stance-single-arm-band-row':[-1,.24,.53],
 'h-standing-band-hip-adduction':[-.46,.25,1],
 'h-standing-single-arm-band-curl':[-.63,.15,1],
 'h-standing-split':[-1,.13,.25],
 'h-standing-wrist-deviation':[-.23,1,.43],
 'h-suitcase-hold':[-.56,.16,1],
 'h-towel-behind':[-.85,.15,-1],
 'h-towel-isometric-deadlift':[-.92,.18,.73],
 'h-shoulder-height-band-external-rotation':[-1,.22,.52],
 'h-revolved-triangle':[1,.19,.75],
 'h-db-standing-alternating-front-raise':[-.65,.15,1],
 'h-db-suitcase-deadlift':[-.85,.14,1],
 'h-db-upright-row':[-.27,.14,1],
 'h-db-windmill':[.33,.15,1],
 'h-db-zottman-curl':[-.57,.26,1],
 'h-doorframe-behind-back-rotation':[.59,.18,-1],
 'h-doorframe-forearms-pec-native-r3':[.08,.21,1],
 'h-jefferson-curl':[-1,.12,.78],
 'h-kb-swing':[-.91,.15,1],
 'h-revolved-side-angle':[-1,.17,.65],
 'h-db-rdl':[-1,.14,.35],
 'h-db-rdl-to-row':[-1,.2,.37],
 'h-db-reverse-curl':[-.61,.15,1],
 'h-db-reverse-fly':[-.34,.17,1],
 'h-db-rotational-row':[-.66,.31,1],
 'h-db-row':[-1,.26,.50],
 'h-db-shrug':[-.30,.19,1],
 'h-db-side-bend':[-.12,.15,1],
 'h-db-single-arm-snatch':[-.44,.18,1],
 'h-db-staggered-stance-rdl':[-1,.16,.32],
 'h-db-cuban-press':[-.33,.15,1],
 'h-db-curl':[-.32,.18,1],
 'h-db-curl-to-press':[-.43,.12,1],
 'h-db-front-raise':[-1,.14,.49],
 'h-db-hammer-curl':[-.75,.16,1],
 'h-db-horse-stance-lateral-raise':[-.17,.28,1],
 'h-db-kickback':[-1,.17,.45],
 'h-db-lateral':[-.20,.13,1],
 'h-db-overhead-shrug':[-.18,.10,1],
 'h-db-press':[-.32,.12,1],
 'h-band-straight-leg-raise':[-1,.15,.55],
 'h-band-triceps-pressdown':[-1,.20,.40],
 'h-bilateral-farmer-hold-native':[.48,.29,1],
 'h-chair-elbow-triceps-stretch':[1,.22,.32],
 'h-chair-lat':[1,.22,.32],
 'h-chair-lateral-leg-swing':[-.28,.19,1],
 'h-chair-pigeon-hip-rock':[1,.28,.30],
 'h-countertop-wrist-weight-shift':[.38,.3,1],
 'h-db-arnold-press':[-.36,.19,1],
 'h-db-bent-press':[-.53,.20,1],
 'h-band-d2-raise':[-.4,.15,1],
 'h-band-face-pull':[1,.20,.65],
 'h-band-hip-extension':[-1,.15,-.50],
 'h-band-overhead-pull-apart':[-.42,.12,-.9],
 'h-band-pallof':[-.8,.20,1],
 'h-band-pull-apart':[0,.57,.82],
 'h-band-shoulder-ir':[-.75,.30,1],
 'h-band-standing-abduction':[-.30,.12,-1],
 'h-band-standing-adduction':[-.43,.22,1],
 'h-band-stepout':[.3,.15,1],
 'h-db-side-lying-lateral-raise':[.1,.30,1],
 'h-side-lying-neck-lift':[-.1,.21,1],
 'h-side-plank-band-row':[-.57,.6,1],
 'adductors-C':[-.6,.1,1],
 'chest-C':[-1,.14,.32],
 'g-cable-hip-abduction':[-.3,.12,-1],
 'g-cable-hip-extension':[-1,.15,-.5],
 'h-band-bent-over-row':[-.85,.15,.5],
 'h-band-biceps-curl':[.75,.15,1],
 'h-band-chest-fly':[-1,.3,1.4],
 'o-seated-ham':[1,.19,.55],
 'o-seated-hip-er':[.27,.22,1],
 'o-seated-sidebend':[.21,.18,1],
 'o-seated-twist':[-.86,.41,.68],
 'quadriceps-C':[-1,.2,.46],
 't-seated-forearm-rotation':[-.16,.36,1],
 't-supported-db-pronation':[-.15,.26,1],
 't-supported-db-supination':[-.15,.26,1],
 't-supported-db-wrist-lever':[-1,.23,.36],
 't-tuck-lsit-hold':[-1,.18,.54],
 'h-db-z-press':[.45,.16,1],
 'h-towel-isometric-lateral-raise':[.31,.16,1],
 'h-towel-isometric-press':[.29,.16,1],
 'hip-abductors-C':[.16,.54,1],
 'n-chair-wiper':[.17,.33,1],
 'n-seated-squeeze':[.16,.29,1],
 'n-straddle-fold':[.65,.46,1],
 'o-chair-knee-extension':[-1,.2,.55],
 'o-seated-catcow':[1,.17,.42],
 'o-seated-fig4':[-.58,.38,1],
 'h-chair-seated-arm-opener':[.28,.16,1],
 'h-chair-seated-db-concentration-curl':[.42,.12,1],
 'h-chair-seated-db-lateral-raise':[.22,.18,1],
 'h-chair-seated-db-shoulder-press':[.29,.16,1],
 'h-chair-seated-hinge-reach':[1,.12,.35],
 'h-chair-seated-hinge-reverse-fly':[.4,.24,1],
 'h-chair-seated-overhead-reach':[.55,.13,1],
 'h-chair-seated-thoracic-extension-reach':[.8,.14,.73],
 'h-chair-side-sit-hip-flexor-stretch':[1,.17,.38],
 'h-chair-sit-to-stand':[1,.14,.37],
 'hamstrings-C':[1,.18,.26],
 'abs-B':[-.93,.17,.52],
 'erectors-C':[1,.1,.52],
 'h-chair-dip':[1,.3,.68],
 's-pigeon':[-1,.38,.78],
 'erectors-B':[.4,.38,1],
 'glute-max-C':[1,.22,.23],
 'h-prone-bench-head-lift':[.36,.14,1],
 'forearms-B':[-.91,.32,.85],
 'h-band-row':[1,.34,.52],
 'h-db-pullover-crunch':[.12,.22,1],
 'deltoids-C':[-1,.16,.32],
 'h-chair-progressive-front-split-native':[-1,.23,.38],
 'h-half-kneeling-single-arm-band-pulldown':[1,.2,.19],
 'h-wall-half-kneeling-thoracic-sweep':[-1,.13,.35],
 'n-half-split':[-1,.26,.49],
 'h-chair-tspine':[-.14,.23,1],
 'h-kneeling-band-crunch':[.28,.14,1],
 'h-kneeling-forearm-plank-towel-reach':[-.37,.18,-1],
 'h-kneeling-slider-chest-fly':[.84,.34,1],
 'h-supported-dumbbell-wrist-ulnar-deviation':[-.94,.25,.62],
 't-self-resisted-wrist-extension':[-1,.24,.23],
 't-self-resisted-wrist-flexion':[-1,.24,.23],
 'forearms-C':[-1,.08,-.31],
 'h-db-farmer-walk':[.65,.12,1],
 'h-db-overhead-triceps-extension':[-1,.09,.21],
 'h-hip-gate':[-.24,.12,1],
 'h-wall-towel-shoulder-circle':[-1,.12,-.58],
 'deltoids-B':[-.32,.20,-1],
 'h-db-floor-fly-to-press':[-.93,.64,.51],
 'h-spiderman-pushup':[-.14,.36,1],
 'h-staggered-pushup':[-.29,.24,1],
 'h-tempo-pushup':[.10,.14,1],
 'h-wide-pushup':[-1,.23,.38],
 'h-bear-crawl-forward-back':[.19,.18,1],
 't-quadruped-neck-control':[-.12,.13,1],
 'n-passive-middle-split':[.12,.37,1],
 'h-wall-pushup':[.21,.115,1],
 'h-anchored-nordic-eccentric-pause':[1,.14,.06],
 'h-seated-band-hip-external-rotation':[-.29,.27,1],
 't-one-arm-reverse-plank-hip-lift':[.12,.15,1],
 't-one-arm-reverse-plank-hold':[-.18,.17,1],
 't-plyo-pushup':[-.20,.13,1],
 't-reverse-plank-hand-switch':[.43,.08,-1],
 'h-archer-pushup':[-1,.45,.20],
 'h-clap-pushup':[-1,.15,.49],
 'h-diamond-pushup':[.11,.16,1],
 'h-hand-release-pushup':[-.24,.11,1],
 'h-hindu-pushup':[-.075,.135,1],
 'h-pause-pushup':[.1,.12,1],
 'h-db-hang-clean':[-.82,.11,.67],
 'abs-A':[.09,.17,1],
 'erectors-A':[.24,.12,1],
 'h-fish-pose':[.23,.19,1],
 't-reverse-plank-hold':[.24,.12,1],
 'deltoids-A':[.05,.17,-1],
 'h-long-lever-copenhagen-hold':[.24,.18,1],
 'h-side-lying-elbow-push-reach':[.76,.27,1],
 'h-side-plank-hip-dip':[-.34,.19,1],
 'hip-abductors-A':[.10,.17,1],
 't-seated-shoulder-ext-slide':[1,.14,.15],
 't-floor-tuck-hold':[1,.12,.33],
 't-lsit-open-close':[0,.47,1],
 't-lsit-tuck':[1,.13,.23],
 't-lsit-wide':[.22,.25,1],
 't-straddle-hold':[.31,.14,1],
 't-vsit':[1,.12,.26],
 'w-bird-dog':[-.16,.13,1],
 'h-tabletop':[-.12,.12,1],
 'adductors-B':[.31,.21,1],
 'h-quadruped-open':[0.86, 0.25, 1],
 'obliques-A':[0.47, 0.32, 1],
 'h-kneeling-thread-needle':[1, 0.38, -0.38],
 'h-quadruped-rockback':[0.12, 0.17, 1],
 't-kneeling-wrist-flexor-stretch':[0.21, 0.17, 1],
 'h-bird-dog-crunch':[0.25, 0.1, 1],
 'h-catcow-quad':[0.11, 0.1, 1],
 'h-frog-rock':[1, 1.22, 0.34],
 'h-quadruped-alternating-arm-reach':[0.26, 0.2, 1],
 's-frog':[0.32, 1.36, -1],
 'h-cross-jack':[.46,.25,1],
 'h-curtsy-lunge':[.42,.18,1],
 'h-dancer-pose':[.90,.12,-.7],
 'h-db-calf-raise':[1,.10,-.35],
 'h-db-overhead-squat':[.39,.14,1],
 'h-db-reverse-lunge':[-1,.13,.37],
 'h-db-single-leg-rdl':[-1,.15,.32],
 'h-db-split-squat':[1,.15,.44],
 'h-db-squat-curl':[-.22,.14,1],
 'h-db-squat-press':[.12,.19,1],
 'h-db-sumo-squat':[.24,.15,1],
 'h-db-supported-calf-raise':[-1,.10,-.28],
 'h-deep-squat-heel-raise':[1,.12,.39],
 'h-duck-walk':[.72,.13,1],
 'h-forward-lunge':[-1,.13,.44],
 'h-frog-jump':[1,.13,.52],
 'h-goblet-squat':[.58,.12,1],
 'h-half-moon-pose':[.28,.18,1],
 'h-horse-stance':[.33,.15,1],
 'h-jump-lunge':[1,.13,.50],
 'h-jump-rope-sim':[.95,.08,.56],
 'h-kang-squat':[-1,.16,.39],
 'h-knee-wall-dorsiflexion-native':[1,.075,-.02],
 'h-lateral-line-hop':[.36,.06,1],
 'h-lateral-lunge-knee-drive':[.35,.18,1],
 'h-lateral-lunge-reach-rotation':[.16,.18,1],
 'h-lateral-step-lunge':[.54,.11,1],
 'h-overhead-reach-calf-raise':[1,.12,.4],
 'h-pistol-box-squat':[-1,.15,.48],
 'h-pop-squat':[.35,.13,1],
 'h-reverse-lunge':[1,.14,.35],
 'h-reverse-lunge-knee-drive':[1,.14,.50],
 'h-reverse-lunge-twist':[.86,.20,.69],
 'h-revolved-half-moon':[-1,.15,.34],
 'h-single-leg-rdl-knee-drive':[-.85,.12,.55],
 'h-skandasana-hold':[.24,.16,1],
 'h-skater-squat':[1,.16,.35],
 'h-squat-pulse':[.68,.13,1],
 'h-squat-side-leg-raise':[.25,.13,1],
 'h-table-assisted-cossack-squat':[.105,.26,1],
 'h-table-heel-loaded-hinge':[-1,.13,.22],
 'h-table-palm-lean-heel-raise':[1,.18,-.27],
 'h-tib-raise':[1,.045,.018],
 'h-towel-isometric-curl':[.65,.2,1],
 'h-tree-pose':[-.16,.05,1],
 'h-tuck-jump':[1,.1,.52],
 'h-unsupported-star-reach-native':[-1,.15,.32],
 'h-wall-hip-press-hold':[-.065,.18,1],
 'h-wall-rear-foot-split-squat':[-1,.13,.21],
 'h-wall-slide-squat-overhead':[.58,.18,.94],
 'h-wall-supported-bent-knee-single-leg-calf-raise':[1,.12,-.32],
 'h-sumo-pry':[0,.16,1],
 'h-sumo-squat-calf-raise':[.64,.14,1],
 'h-supported-single-leg-calf':[1,.10,-.45],
 'h-standing-figure4-squat':[-.22,.27,1],
 'h-star-jump':[.10,.07,1],
 'h-step-jack':[.03,.075,1],
 'h-squat-to-stand':[.53,.16,1],
 'h-stair-single-leg-full-range-calf-raise':[1,.13,.12],
 'h-band-squat-to-row':[-.88,.26,.69],
 'h-bent-knee-calf-raise':[1,.075,-.36],
 'h-bowler-squat':[.22,.16,1],
 'h-bulgarian':[.95,.16,.4],
 'h-burpee':[-.82,.19,.55],
 'h-butt-kicks':[-.8,.08,.7],
 'h-chair-kickback':[-1,.12,-.24],
 'h-chair-sissy-squat':[-.92,.27,.65],
 'h-chair-step-up':[1,-.062,.19],
 'h-close-stance-forward-fold-native':[1,.13,.32],
 'h-band-hip-ir':[-.14,.18,1],
 'h-chair-seated-heel-dig':[-1,.17,.44],
 'h-chair-seated-toe-raise':[1,.13,.39],
 'h-crab-toe-touch':[.30,.26,-1],
 'h-towel-isometric-row':[-1,.25,.51],
 'n-seated-ir-drop':[-.28,.52,1],
 'n-seated-knee-lift':[-.97,.15,.42],
 'o-seated-calf-raise':[1,.09,-.38],
 't-9090-hip-switch-planted':[.68,.32,1],
 't-tabletop-leg-raise':[.10,.18,1],
 'glute-max-B':[-.30,.27,1],
 'h-adductor-rock':[-.95,.46,-.63],
 'h-bear-to-squat':[1,.13,.22],
 'h-bear-foot-lift':[-.43,.12,1],
 'h-donkey-kick':[-.20,.14,1],
 'h-quad-cars':[.33,.34,1],
 'h-quadruped-palm-lift':[.25,.09,1],
 'h-quadruped-rainbow':[-.7,.30,1],
 't-quadruped-straight-leg-raise':[-.75,.46,1],
 'w-fire-hydrant':[-.85,.29,1],
 'h-half-kneeling-quad-stretch':[1,.13,.3],
 's-lizard':[.8,.42,.59],
 'h-doorway-bar-foot-assisted-full-pull-up':[.42,.1,1],
 'h-flexed-arm-hang-knee-raise':[.7,.18,1],
 'h-doorway-bar-full-chin-up':[.73,.05,1],
 'h-fixed-bar-vertical-pull':[.88,.09,1],
 'h-flexed-arm-hang':[.45,.06,1],
 'h-straight-arm-hang-native':[.9,.08,.58],
 'h-tuck-front-lever':[1,.09,.82],
 'scapular-B':[.28,.04,-1],
 't-hanging-leg-raise':[1,.07,.6],
 'h-floor-nordic-hand-reset':[1,.14,.25],
 'h-kneeling-ab-wheel-rollout':[1,.182,.33],
 'h-kneeling-pushup':[-.2,.15,1],
 't-kneeling-scap-pushup':[-.18,.13,1],
 't-kneeling-fingertip-plank':[-.24,.136,1],
 't-kneeling-fist-plank':[-.65,.13,1],
 'abs-C':[.82,.14,1],
 'lats-C':[.83,.12,1],
 'h-pike-pushup':[-.12,.16,1],
 'h-wall-hspu-negative':[1,.11,.24],
 't-chair-support-hold':[.45,.12,1],
 't-pbar-support-swing':[1,.12,.34],
 'triceps-B':[.95,.14,1],
 'triceps-C':[1,.15,.29],
 'chest-A':[.29,.15,1],
 'chest-B':[.24,.10,1],
 'h-db-plank-drag':[-.92,.45,-.83],
 'h-db-renegade-row':[-.37,.18,1],
 'h-forearm-plank':[-.39,.20,1],
 'h-forearm-plank-hip-twist':[-.54,.26,1],
 'h-forearm-plank-knee-tap':[-.23,.10,-1],
 'h-forearm-plank-rock':[-.15,.15,1],
 'h-incline-pushup':[-.21,.12,1],
 'h-lateral-plank-walk':[-1,.56,-.76],
 'h-plank-alternating-arm-reach':[-.28,.21,1],
 'h-plank-side-step':[1,.5,-.66],
 'h-plank-to-down-dog':[-.13,.14,1],
 'rotator-cuff-A':[1,.16,-.82],
 'serratus-A':[-.2,.13,1],
 'serratus-C':[-.38,.15,1],
 't-high-plank-back-kick':[-.42,.16,-1],
 't-pushup-plus':[.12,.11,1],
 't-straight-arm-side-plank-switch':[-.5,.35,.8],
 'h-push-up-shoulder-tap':[1,.16,.82],
 'h-slider-body-saw':[-.08,.09,1],
 'h-sphinx-pushup':[-.32,.14,1],
 'h-towel-slider-pike':[-.1,.12,1],
 'h-typewriter-pushup':[-1,.28,.35],
 't-lsit-tuck-planche-switch':[1,.13,.28],
 't-frog-stand':[1,.18,.44],
 't-straddle-planche':[.26,.49,-1],
 't-tuck-planche':[1,.16,.27],
 't-wall-handstand-hold':[1,.1,.22],
 't-wall-handstand-shift':[.27,.12,1],
 't-wall-handstand-straddle-lower':[.13,.17,1],
 't-kneeling-wrist-pushup':[-.24,.13,1],
 'h-kneel-to-squat':[-1,.13,.28],
 'h-kneeling-instep-stretch':[1,.20,.30],
 'h-toe-squat':[1,.09,.18],
 'h-downdog-calf-pedal':[.24,.12,1],
 'h-feet-elevated-pike-pushup':[-.19,.12,1],
 'w-wall-sit':[1,.14,.46],
 'h-mountain-climber':[-.15,.1,1],
 'h-plank-jack':[.32,.25,1],
 'h-prone-frog-heel-lift':[-1,.62,.26],
 'h-prone-cross-ankle-isometric-leg-curl':[-.60,.66,1],
 't-elevated-pike-hold':[.05,.15,1],
 'h-sumo-squat-overhead-reach':[.06,.21,1],
 'h-table-hands-behind-squat-lean':[1,.13,.32],
 'h-tandem-stance-head-turn':[.32,.15,1],
 'h-wall-single-leg-tibialis-long-hold':[1,.1,.30],
 't-wide-side-squat-shift':[.10,.18,1],
 'glute-max-A-straight-line':[.08,.06,1],
 'n-thomas-test':[.08,.39,1],
 'h-couch-stretch':[1,.14,.29],
 'h-db-half-kneeling-press':[.36,.12,1],
 'w-dead-bug':[-.17,.36,1],
 'h-doorframe-assisted-pistol-squat':[.86,.12,.58],
 'h-doorway-bar-negative-pull-up':[.66,.12,1],
 'h-pigeon-back-leg-lift':[-1,.24,.37],
 'h-kneeling-feet-out-sit-back':[.38,.21,1],
 'h-low-foot-assisted-elbow-support-shift':[1,.18,.21],
 'h-lunge-to-half-split-flow':[-1,.26,.16],
 'h-chair-feet-side-plank-hip-dip':[.12,.18,1],
 'h-short-side-plank':[.16,.17,1],
 's-9090':[.42,.78,1],
 'o-supported-march':[-.48,.13,1],
 'hamstrings-A':[.22,.10,1],
 'hip-flexors-B':[-1,.22,-.28],
 'n-squat-shift':[0,.14,1],
 'o-stand-lunge':[.9,.14,.47],
 'o-supported-hip-airplane':[-.32,.19,1],
 'o-supported-hip-hitch':[-.23,.07,-1],
 'o-supported-mini-squat':[-1,.18,.3],
 'o-supported-single-leg-rdl':[.18,.16,1],
 'o-supported-star-reach':[-1,.2,.4],
 'glute-max-A':[.05,.105,1],
 'h-band-leg-out':[.15,1,-.62],
 'h-bridge-march':[.18,.25,1],
 'h-chair-heels-reverse-plank':[1,.25,.25],
 'h-chair-single-leg-hip-thrust':[.55,.25,1],
 'h-single-leg-towel-slider-curl':[.14,.14,1],
 'h-supine-band-march':[.32,.32,1],
 'h-supine-bent-knee-fallout':[1,.42,.07],
 'h-supine-heel-slide':[.13,.18,-1],
 'h-supine-toe-reach-crunch':[.22,.38,1],
 'h-two-chair-bridge-leg-lift':[.15,.56,1],
 'w-feet-on-chair-bridge':[.12,.13,1],
 'h-single-leg-chair-sit-to-stand':[.96,.18,.5],
 'h-decline-pushup':[-.12,.15,1],
 'h-single-leg-pushup':[-.57,.105,1],
 'h-heel-walk':[-.92,.1,1],
 'h-jumping-jack':[0,.065,1],
 'h-lateral-squat-walk':[0,.06,1],
 'h-march-in-place':[.67,.12,1],
 'h-skater-bound':[-.44,.16,1],
 'h-step-back-squat-thrust':[1,.32,.41],
 'h-step-down-heel-tap':[-.85,.14,1],
 'o-squat-jump-stick':[1,.08,.35],
 't-spanish-squat':[1,.16,.38],
 'h-alternating-heel-touch':[.16,.88,1],
 'h-hamstring-bridge-walkout':[.18,.28,1],
 'h-happy-baby':[-.75,.42,-.6],
 't-flare-side-hold':[.2,.2,1],
 't-planche-lean':[0,.20,1],
 't-planche-lean-hold':[0,.20,1],
 'forearms-A':[.38,.24,1],
 'h-bear-bird-dog':[.17,.17,1],
 'h-bear-plank':[.35,.09,1],
 'h-bear-pushup':[.19,.11,1],
 'h-bear-rock-back':[.10,.13,1],
 'h-bear-shoulder-tap':[1,.19,-.89],
 'h-bear-to-pike':[.08,.16,1],
 'triceps-A':[-.42,.135,1],
 't-pike-hold':[.06,.12,1],
 't-pseudo-planche-pushup-v2':[0,.33,1],
 't-pseudo-planche-pushup':[0,.33,1],
 'h-seated-reachback':[1,.28,.38],
 'h-tabletop-fingers-out':[-.35,.3,1],
 't-seated-straddle-lift-1leg':[.30,.13,1],
 't-reverse-plank-hold-fingers-out':[0,.18,1],
 'h-supine-tabletop-toe-tap':[-.24,.12,1],
 'o-supported-ankle-inversion':[.24,.075,1],
 'o-supported-ankle-pump':[-1,.07,-.42],
 'o-supported-ankle-eversion':[-.15,.22,1],
 'h-seated-band-ankle-eversion':[-.16,.23,1],
 'h-squat':[.98,.13,.26],
 'h-calf-raise':[1,.10,-.41],
 'o-seated-glute-squeeze':[.95,.17,.38],
 'adductors-A':[.18,.14,1],
 't-supported-db-wrist-lever-low':[-.63,.27,1],
 't-step-jack-arm-circles':[.05,.10,1],
 'h-db-reverse-lunge-press':[-1,.17,.55],
 'h-db-waiter-march':[-.72,.11,1],
 'h-suitcase-march':[-.75,.16,1],
 'h-split-squat-shoelace-reach':[-1,.22,.25],
 'h-standard-pushup':[-.18,.12,1],
};
function camera(id,frames,dir){
  const d=new V(...(dir??preset[id]??[.65,.24,1])).normalize();
  const right=new V().crossVectors(new V(0,1,0),d).normalize();
  const up=new V().crossVectors(d,right);
  const points=frames.flatMap(f=>Object.entries(f.J).map(([k,p])=>[k,new V(...p)]));
  if(id.startsWith('t-supported-db-'))for(const f of frames){
    const plate=new V(-.1831,-.03677,.30578).applyQuaternion(new Quaternion(...f.Q.rightHand)).add(new V(...f.J.rightHand));
    points.push(['plate',plate]);
  }
  if(id==='h-side-plank-band-row')points.push(['anchor',new V(-.15,.30,.95)]);
  if(id==='h-band-chest-fly')points.push(['post',new V(-1,1.25,-.61)]);
  if(id==='adductors-C')points.push(['pulley',new V(.86,.16,.12)]);
  if(id==='chest-C')points.push(['pulley',new V(-.5,1.15,-1)]);
  if(id==='g-cable-hip-abduction'||id==='g-cable-hip-extension'){
    points.push(['base',new V(.62,0,.95)],['rail',new V(.65,1.56,.17)]);
  }
  if(id==='h-band-pallof'||id==='h-band-stepout')points.push(['post',new V(-.95,0,.33)]);
  if(id==='h-band-shoulder-ir')points.push(['post',new V(-.90,0,.32)]);
  if(id==='h-band-face-pull')points.push(['hook',new V(0,1.56,1.40)]);
  if(id==='h-band-hip-extension')points.push(['post',new V(-.13,0,.95)]);
  if(id==='h-band-standing-adduction')points.push(['post',new V(-1.05,0,.65)]);
  if(id==='h-band-standing-abduction')points.push(['post',new V(1.3,0,1.3)]);
  if(['h-band-hip-extension','h-band-standing-adduction','h-band-standing-abduction'].includes(id)){
    for(const z of [0,.67])points.push(['chair',new V(.62,0,z)]);
  }
  if(id==='h-band-straight-leg-raise')points.push(['post',new V(-.13,0,-.95)],['chair',new V(.62,0,.67)]);
  if(id==='h-band-triceps-pressdown')points.push(['post',new V(-.5,2.05,.65)],['base',new V(-.5,0,.65)]);
  if(id==='h-chair-lateral-leg-swing')points.push(['chair',new V(.75,0,.68)]);
  if(id==='h-band-squat-to-row')points.push(['anchor',new V(0,1.15,1.16)]);
  if(id==='h-floor-nordic-hand-reset')points.push(['bench',new V(0,.48,-.91)]);
  if(id==='t-chair-support-hold'){
    for(const x of [-.63,.63])for(const z of [-.265,.155])points.push(['chair',new V(x,0,z)]);
  }
  if(id==='h-kneeling-ab-wheel-rollout')points.push(['wheel',new V(0,.1,1.51)]);
  if(id==='h-db-plank-drag'){
    for(const x of [-.288,1.36])for(const z of [-.47,.47])points.push(['mat',new V(x,0,z)]);
  }
  if(id.startsWith('h-bear-')){
    for(const x of [-1.365,.465])for(const z of [-.305,.305])points.push(['mat',new V(x,0,z)]);
  }
  if(id==='h-lateral-plank-walk'){
    for(const x of [-.415,1.515])for(const z of [-.815,.335])points.push(['mat',new V(x,0,z)]);
  }
  if(id==='h-towel-slider-pike'){
    for(const x of [-.415,1.515])for(const z of [-.345,.345])points.push(['mat',new V(x,0,z)]);
  }
  if(['rotator-cuff-A','serratus-A','t-pushup-plus','t-high-plank-back-kick','t-straight-arm-side-plank-switch'].includes(id)){
    const sign=id==='rotator-cuff-A'?-1:1, z=id==='t-high-plank-back-kick'?.75:.305;
    for(const x of [-.365,1.465])for(const edge of [-z,z])points.push(['mat',new V(sign*x,0,edge)]);
  }
  if(id==='h-push-up-shoulder-tap'){
    for(const x of [-1.42,.58])for(const z of [-.38,.38])points.push(['mat',new V(x,0,z)]);
  }
  if(id==='h-typewriter-pushup'){
    for(const x of [-.455,1.495])for(const z of [-.62,.62])points.push(['mat',new V(x,0,z)]);
  }
  if(id==='h-plank-side-step'){
    for(const x of [-.288,1.36])for(const z of [-.47,.47])points.push(['mat',new V(x,0,z)]);
  }
  if(id==='t-spanish-squat')points.push(['post',new V(-.13,0,1.08)],['post',new V(.13,.76,.95)]);
  if(id==='h-stair-single-leg-full-range-calf-raise'){
    points.push(['step',new V(-.375,0,1.003)],['rail',new V(.409,1.54,.73)]);
  }
  if(id==='h-table-assisted-cossack-squat'){
    // Frame the front table legs as well as the feet behind them.
    for(const x of [-.343,.343])points.push(['table',new V(x,0,.795)]);
  }
  if(id==='h-chair-kickback')points.push(['chair',new V(.22,0,.65)]);
  if(id==='h-bulgarian')points.push(['chair',new V(-.22,0,-.78)]);
  if(id==='h-chair-step-up')points.push(['seat',new V(-.22,0,.73)]);
  if(['o-supported-hip-airplane','o-supported-single-leg-rdl'].includes(id)){
    // Include all four feet of the side-facing chair.
    for(const x of [.39,.81])for(const z of [-.095,.505])points.push(['chair',new V(x,0,z)]);
  }
  if(id==='h-reverse-lunge-knee-drive'){
    for(const x of [-.305,.305])for(const z of [-1.115,.715])points.push(['mat',new V(x,0,z)]);
  }
  if(id==='h-pistol-box-squat'){
    for(const y of [0,.87])points.push(['chair',new V(-.36,y,-.532)]);
  }
  if(id==='t-elevated-pike-hold'){
    for(const z of [-.22,.22])points.push(['seat',new V(1.40,.45,z)]);
  }
  if(id==='h-anchored-nordic-eccentric-pause'){
    points.push(['sofa',new V(0,.62,-.79)],['pad',new V(0,0,.96)]);
  }
  if(id==='h-seated-band-hip-external-rotation'){
    points.push(['post',new V(-.71,0,.344)]);
  }
  if(id==='h-wall-pushup')points.push(['wall',new V(-.08,1.54,0)]);
  if(id==='forearms-C')points.push(['bell',new V(-.26,1.87,.25)]);
  if(id==='h-db-overhead-triceps-extension')points.push(['weight',new V(-.16,2.07,0)]);
  if(id==='h-hip-gate')points.push(['chair',new V(.75,0,.17)]);
  if(id==='h-wall-towel-shoulder-circle')points.push(['wall',new V(-.48,1.84,.51)]);
  if(id==='h-db-floor-fly-to-press'){
    for(const f of frames)for(const side of ['left','right']){
      const bone=side+'Hand',p=new V(...f.J[bone]);
      for(const dx of [-.24,.24])for(const dz of [-.24,.24])
        points.push(['bell',p.clone().add(new V(dx,0,dz))]);
    }
  }
  const bounds=q=>{
    const vals=points.map(([k,v])=>[q.dot(v),k==='head'?.202:k.endsWith('Hand')?.183:k==='pelvis'?.155:.096]);
    return [Math.min(...vals.map(([v,r])=>v-r)),Math.max(...vals.map(([v,r])=>v+r))];
  };
  const axes=[right,up,d],box=axes.map(bounds);
  const target=axes.reduce((p,a,i)=>p.addScaledVector(a,(box[i][0]+box[i][1])/2),new V());
  const dx=box[0][1]-box[0][0],dy=box[1][1]-box[1][0];
  const aspect=Math.max(.93,Math.min(1.88,dx/dy));
  const w=800,h=Math.round(w/aspect);
  return {w,h,target:target.toArray(),dir:d.toArray(),span:Math.max(dy,dx/aspect)*1.13};
}
let current;
async function release(){
  if(!current)return;
  const {browser}=current;
  current=null;
  await browser.close();
}
async function getScene(loaded,record){
  const s=loaded.source;
  const r=loaded.prepared.recipe;
  const key=JSON.stringify([record.id,record.mode,r.model,r.hands,r.wristTwistRuntime,r.jointCorrections,
    loaded.prepared.handSetup.showDumbbells,r.fixedDumbbellsHidden,r.fixedKettlebell,
    // Identical finger angles can be played about different joint pivots.
    (s.v5r2?.head || (record.mode==='v5' && s.v5r2?.hands)) ? record.recipeHash : null,
    s.v5,s.v5r2?.head,record.mode==='v5'&&s.v5r2?.hands,s.v2plus?.handPose,s.renderAppearance,loaded.corrective, s.actionCorrective]);
  // Machines measure visible rest-pose mesh vertices to fit rollers and footrests.
  // Installing V5 hides that mesh. Rebuild before installing V5 for each still.
  if(current?.key===key && !s.props?.some(p=>['hipAbductor','legExtension'].includes(p.type))){
    await current.page.evaluate(({s,theme})=>{
      // The towel player retains its segment meshes across the grip cycle.
      // Its recipe hash is part of the scene key. Keep those live references.
      if(!s.v5r2?.towel){
        for(const o of __props.list)o.removeFromParent();
        __props.list.length=0;
      }
      const v=flareInspector.viewer;
      v.motion.reset();
      __drill._mc=null;
      __setHighlight(s.highlight||{groups:[],side:'both'});
      if(!s.v5r2?.towel)for(const prop of s.props||[])__props.add(theme,prop);
      v.motion.reset();
    },{s,theme:loadTheme()});
    return current;
  }
  await release();
  const report={pageErrors:[]};
  // Both cameras already fit the measured poses. Skip the production camera's
  // 60-pose framing pass, which is expensive for palm-contact solvers.
  const preview={...loaded,source:{...s,camera:{...s.camera,fitTimeline:false}}};
  const opened=await openScene(preview,{size:384,theme:loadTheme(),report});
  current={...opened,key,report};
  current.setup=await install(opened.page,loaded,record.mode);
  return current;
}
async function draw(record,f,camera){
  assert.equal(lf(record.spec),record.specHash);
  assert.equal(lf(record.recipe),record.recipeHash);
  const loaded=await loadRecipe(path.resolve(record.recipe)),s=loaded.source;
  const {page,report,setup}=await getScene(loaded,record);
  try{
    const t=f/record.fps;
    // A single call can use a different initial spine fit and hand contact.
    // Replay the short lead-in geometrically, drawing only the target.
    let warm=null;
    if(['lats-B-lfx1.js','o-stand-quad-vision1.js','h-wide-leg-fold-twist.js','obliques-B-lfx2.js','obliques-C-lfx1.js','obliques-C-r5.js','rotator-cuff-B-lfx1.js','rotator-cuff-C-lfx1.js'].some(k=>record.spec.endsWith('/'+k)) || record.spec.endsWith('/h-band-pallof-lfx2.js') || record.spec.endsWith('/adductors-C.js') || record.spec.endsWith('/s-9090-r7.js') || record.spec.endsWith('/abs-B-lfx1.js') || ['triceps-B','chest-B','serratus-C'].includes(record.id)){
      // The parallette solve depends on the previous frame's pelvis.
      // Reproduce its exact approach to the hold before taking the still.
      for(let i=record.spec.endsWith('/s-9090-r7.js')?Math.max(0,f-12):0;i<f;i++){
        const st=await stageAt(page,s,i/record.fps,warm);
        warm=st.x;
        await page.evaluate(t=>{window.__reviewPose(null,{},t)},i/record.fps);
      }
    }
    const {x}=await stageAt(page,s,t,warm);
    const pitch={};
    for(const side of ['left','right']){
      const key=s.v6?.forefoot?.[side];
      if(key)pitch[side+'Toe']=sampleTrack(s.timeline.tracks[key],s.timeline.duration,t);
    }
    const result=await page.evaluate(({solved,pitch,c,frame,t})=>{
      const v=flareInspector.viewer,T=__toonT,V=window.__v6||__v5;
      const {renderer:r,camera:cam}=v;
      r.setSize(c.w,c.h,false);
      cam.aspect=c.w/c.h;
      cam.fov=14;
      cam.zoom=1;
      cam.clearViewOffset();
      cam.far=150;
      cam.near=.05;
      cam.updateProjectionMatrix();
      const target=new T.Vector3(...c.target);
      cam.position.copy(target).addScaledVector(new T.Vector3(...c.dir),c.span/(2*Math.tan(cam.fov*Math.PI/360)));
      cam.lookAt(target);
      cam.updateMatrixWorld(true);
      window.__reviewPose(solved,pitch,t);
      window.__reviewDraw=true;
      const png=__v5.render();
      if(frame.towel){
        const bands=__props.list.filter(o=>o.userData.band);
        if(bands.length!==9)throw Error('Missing towel segments');
        for(const [i,[a,b]] of frame.towel.flat().entries()){
          const o=bands[i+1],curve=o.geometry.parameters.path;
          if(!o.parent || !o.visible ||
             curve.getPoint(0).distanceTo(new T.Vector3(...a))>.0031 ||
             curve.getPoint(1).distanceTo(new T.Vector3(...b))>.0031)
            throw Error('Visible towel differs from measured pose at '+i);
        }
      }

      window.__reviewDraw=false;
      const delta=Object.keys(frame.Q).map(k=>V.bones[k].getWorldPosition(new T.Vector3()).distanceTo(new T.Vector3(...frame.J[k]))*1000);
      if(frame.fingers){
        // A bone-only comparison cannot detect an incorrectly deformed fist.
        const bounds={};
        V.root.traverseVisible(o=>{
          if(!o.isSkinnedMesh||o.userData.__outline||o.userData.__eye)return;
          const {skinIndex:si,skinWeight:sw}=o.geometry.attributes;
          for(let i=0;i<si.count;i++){
            let k=0;
            for(let j=1;j<4;j++)if(sw.getComponent(i,j)>sw.getComponent(i,k))k=j;
            const name=o.skeleton.bones[si.getComponent(i,k)]?.name;
            if(!/^(left|right)Hand/.test(name))continue;
            const side=name.startsWith('left')?'left':'right';
            (bounds[side]??=new T.Box3()).expandByPoint(o.getVertexPosition(i,new T.Vector3()).applyMatrix4(o.matrixWorld));
          }
        });
        for(const side of Object.keys(frame.fingers)){
          const {lo,hi}=frame.handBounds[side];
          const err=1000*Math.max(bounds[side].min.distanceTo(new T.Vector3(...lo)),bounds[side].max.distanceTo(new T.Vector3(...hi)));
          if(!(err<.5))throw Error('Finger pose differs from measured surface (mm): '+err);
        }
      }
      return {png,edge:__v5.edge,error:Math.max(...delta)};
    },{solved:s.v5?.segmentedSpine?{x,time:t}:null,pitch,c:camera,frame:record.frames[f],t});
    assert.deepEqual(report.pageErrors,[]);
    const buf=Buffer.from(result.png.split(',')[1],'base64');
    assert(buf.length>3200,'Empty image');
    assert(result.error<4,'Divergent pose '+result.error);
    if(s.wristDb?.singleHeadOnly){
      const fixed=await visibleFixedMeshes(page);
      assert.deepEqual(fixed,record.setup.fixedMeshes,'Visible hand props differ from measured pose');
    }
    return {buf,edge:result.edge,maxJointErrorMm:result.error,rig:setup.joints?.length??20};
  }catch(err){await release();throw err}
}
async function pair(id){
  const review=read('reviews/'+id+'.json');
  const panels=[],jobs=[],cache=new Map();
  function recordAt(file){
    if(!cache.has(file))cache.set(file,read(file));
    return cache.get(file);
  }
  assert(review.panels.length>0 && review.panels.length%2===0);
  for(let pair=0;pair<review.panels.length/2;pair++){
    const take=pair===1 && review.staticStretch ? review.staticStretch : review;
    const n=pair*2;
    const records=[recordAt(take.before),recordAt(take.after)];
    const choices=review.panels.slice(n,n+2);
    const separateView=['obliques-A','h-quadruped-open','h-reverse-lunge-knee-drive','h-single-leg-rdl-knee-drive','h-unsupported-star-reach-native','o-supported-star-reach'].includes(id);
    const poses=review.staticStretch||separateView||['h-squat-to-stand','h-star-jump','h-sumo-pry','h-tuck-jump'].includes(id) ? choices : review.panels;
    const cam=id==='t-standing-neck-extensor-stretch'
      ? {w:800,h:610,target:[0,1.46,.04],dir:new V(...(pair===0?[-1,.17,.36]:[-.30,.21,-1])).normalize().toArray(),span:.96}
      : ['t-standing-scalene-stretch','t-standing-shrug-release'].includes(id)
      ? {w:800,h:740,target:[0,1.28,.04],dir:new V(.16,.14,1).normalize().toArray(),span:1.18}
      : id==='t-standing-wrist-flexor-stretch'
      ? {w:800,h:650,target:[0,1.35,.30],dir:new V(-1,.23,.78).normalize().toArray(),span:.90}
      : id==='t-standing-chin-tuck'
      ? {w:800,h:650,target:[0,1.50,.04],dir:new V(1,.04,.1).normalize().toArray(),span:.56}
      : id==='t-standing-neck-isometric'
      ? {w:800,h:620,target:[0,1.49,.04],dir:new V(...[[-1,.08,.57],[-.6,.14,1],[.6,.14,1],[-.34,.2,-1]][pair]).normalize().toArray(),span:.92}
      : ['t-standing-neck-side-stretch','t-standing-levator-stretch'].includes(id)
      ? {w:800,h:740,target:[0,1.385,.04],dir:new V(id==='t-standing-levator-stretch'?(pair===0?.32:-.32):.08,.16,1).normalize().toArray(),span:1.09}
      : id==='t-standing-clasp-chest-opener' && pair===1
      ? {w:800,h:635,target:[0,1.095,-.14],dir:new V(-.15,.08,-1).normalize().toArray(),span:.83}
      : id==='h-standing-wrist-extensor-stretch'
      ? {w:800,h:610,target:[-.17,1.350,.31],dir:new V(-1,.30,.33).normalize().toArray(),span:.80}
      : id==='h-standing-side-crunch' && pair===1
      ? {w:800,h:540,target:[0,1.49,-.05],dir:new V(-.23,.35,-1).normalize().toArray(),span:.68}
      : id==='h-standing-forearm-rotation'
      ? {w:800,h:740,target:[-.08,1.24,.20],dir:new V(-.73,.46,1).normalize().toArray(),span:1.12}
      : id==='h-overhead-triceps-stretch' && pair===0
      ? camera(id,choices.map((p,j)=>records[j].frames[p.frame]),[-1,.16,-.81])
      : id==='h-wall-half-kneeling-thoracic-sweep' && pair===0
      ? camera(id,choices.map((p,j)=>records[j].frames[p.frame]),[-.24,.16,1])
      : id==='h-supported-dumbbell-wrist-ulnar-deviation' && pair===0
      ? {w:800,h:520,target:[-.20,.706,.375],dir:new V(-1,.26,.28).normalize().toArray(),span:.425}
      : id.startsWith('t-self-resisted-wrist-')
      ? {w:800,h:540,target:[-.086,.552,.406],dir:new V(-1,.18,.32).normalize().toArray(),span:.44}
      : id==='h-spiderman-pushup' && pair===1
      ? camera(id,poses.map((p,j)=>records[j%2].frames[p.frame]),[-.14,.36,-1])
      : id==='h-staggered-pushup' && pair===1
      ? camera(id,poses.map((p,j)=>records[j%2].frames[p.frame]),[-1,.38,.22])
      : id==='h-bear-crawl-forward-back' && pair===1
      ? camera(id,poses.map((p,j)=>records[j%2].frames[p.frame]),[.19,.18,-1])
      : id==='h-diamond-pushup' && pair===1
      ? {w:800,h:465,target:[-.075,.025,0],dir:new V(-.95,1,.05).normalize().toArray(),span:.30}
      : id==='t-reverse-plank-hand-switch' && pair===1
      ? camera(id,poses.map((p,j)=>records[j%2].frames[p.frame]),[.43,.08,1])
      : id==='h-archer-pushup' && pair===1
      ? camera(id,poses.map((p,j)=>records[j%2].frames[p.frame]),[-1,.45,-.2])
      : id==='h-clap-pushup' && pair>0
      ? camera(id,poses.map((p,j)=>records[j%2].frames[p.frame]),[-.29,.12,1])
      : id==='adductors-B' && pair===2
      ? camera(id,choices.map((p,j)=>records[j].frames[p.frame]),[-.59,.35,-1])
      : id==='h-bear-shoulder-tap' && pair===1
      ? camera(id,poses.map((p,j)=>records[j%2].frames[p.frame]),[1,.19,.89])
      : id==='obliques-A' && pair>0
      ? camera(id,choices.map((p,j)=>records[j].frames[p.frame]),[1,.29,pair===1?.53:-.53])
      : id==='h-quadruped-open' && pair===1
      ? camera(id,choices.map((p,j)=>records[j].frames[p.frame]),[1,.14,.35])
      : id==='h-frog-rock' && pair===1
      ? camera(id,poses.map((p,j)=>records[j%2].frames[p.frame]),[-.32,.31,1])
      : id==='h-kneeling-thread-needle' && pair===1
      ? camera(id,poses.map((p,j)=>records[j%2].frames[p.frame]),[.49,.25,1])
      : id==='t-kneeling-wrist-flexor-stretch' && pair===1
      ? {w:800,h:475,target:[-.05,.062,.19],dir:new V(-.32,.25,1).normalize().toArray(),span:.29}
      : id==='s-frog' && pair===1
      ? camera(id,poses.map((p,j)=>records[j%2].frames[p.frame]),[1,.31,.32])
      : id==='forearms-A' && pair===1
      ? {w:800,h:475,target:[0,.083,0],dir:new V(1,.48,0).normalize().toArray(),span:.542}
      : id==='forearms-A' && pair>1
      ? {w:800,h:475,target:[-.055,.06,.181],dir:new V(-.25,.41,1).normalize().toArray(),span:.28}
      : id==='rotator-cuff-A' && pair===1
      ? camera(id,poses.map((p,j)=>records[j%2].frames[p.frame]),[1,.16,.82])
      : id==='t-high-plank-back-kick' && pair===1
      ? camera(id,poses.map((p,j)=>records[j%2].frames[p.frame]),[-.42,.16,1])
      : id==='t-straight-arm-side-plank-switch' && pair===1
      ? camera(id,poses.map((p,j)=>records[j%2].frames[p.frame]),[-.5,.35,-.8])
      : id==='h-db-renegade-row' && pair===1
      ? {w:800,h:490,target:[.03,.355,0],dir:new V(-.37,.20,-1).normalize().toArray(),span:.90}
      : id==='h-forearm-plank-knee-tap' && pair===1
      ? camera(id,poses.map((p,j)=>records[j%2].frames[p.frame]),[-.23,.10,1])
      : id==='t-reverse-plank-hold-fingers-out'
      ? {w:800,h:465,target:[.6,.295,0],dir:new V(0,.18,1).normalize().toArray(),span:1.20}
      : id==='t-lsit-tuck-planche-switch' && pair===2
      ? camera(id,poses.map((p,j)=>records[j%2].frames[p.frame]),[.15,.10,-1])
      : id==='t-frog-stand' && pair===1
      ? camera(id,poses.map((p,j)=>records[j%2].frames[p.frame]),[.41,.19,1])
      : id==='t-straddle-planche' && pair===1
      ? camera(id,poses.map((p,j)=>records[j%2].frames[p.frame]),[1,.15,.28])
      : id==='lats-C' && pair===1
      ? {w:800,h:440,target:[.25,1.17,0],dir:new V(.87,.16,-1).normalize().toArray(),span:.32}
      : id==='scapular-B'
      ? {w:800,h:610,target:[0,1.75,0],dir:new V(.21,.04,-1).normalize().toArray(),span:1.18}
      : id==='h-tuck-front-lever' && pair===0
      ? {w:800,h:600,target:[0,1.82,.035],dir:new V(1,.31,1.04).normalize().toArray(),span:1.075}
      : id==='t-hanging-leg-raise' && pair===1
      ? {w:800,h:480,target:[0,1.915,0],dir:new V(.57,.02,1).normalize().toArray(),span:.70}
      : id==='h-quadruped-palm-lift' && pair===1
      ? {w:800,h:430,target:[.035,.047,.19],dir:new V(.48,.09,1).normalize().toArray(),span:.132}
      : ['t-kneeling-fingertip-plank','t-kneeling-fist-plank','t-kneeling-wrist-pushup'].includes(id) && pair===1
      ? {w:800,h:450,target:[id==='t-kneeling-fist-plank'?.17:.092,.075,.19],dir:new V(-.58,.1,1).normalize().toArray(),span:.247}
      : id==='o-supported-ankle-inversion' && pair===1
      ? {w:800,h:430,target:[.34,1.057,-.04],dir:new V(-.66,.23,1).normalize().toArray(),span:.36}
      : id==='h-wall-rear-foot-split-squat' && pair===1
      ? {w:800,h:470,target:[-.082,.235,.21],dir:new V(-1,.08,.19).normalize().toArray(),span:.49}
      : id==='h-wall-supported-bent-knee-single-leg-calf-raise' && pair===1
      ? {w:800,h:430,target:[.128,.112,.106],dir:new V(1,.085,-.21).normalize().toArray(),span:.284}
      : id==='h-tuck-jump' && pair===1
      ? {w:800,h:430,target:[.073,.13,.108],dir:new V(1,.092,.28).normalize().toArray(),span:.324}
      : id==='h-towel-isometric-curl' && pair===1
      ? {w:800,h:430,target:[0,1.118,.208],dir:new V(.32,.54,1).normalize().toArray(),span:.54}
      : id==='h-heel-walk' && pair===1
      ? {w:800,h:430,target:[0,.13,.035],dir:new V(-1,.12,.47).normalize().toArray(),span:.30}
      : id==='h-alternating-heel-touch' && pair===1
      ? {w:800,h:430,target:[.254,.076,.168],dir:new V(.16,.89,1).normalize().toArray(),span:.251}
      : id==='h-happy-baby' && pair===1
      ? {w:800,h:470,target:[.18,.43,0],dir:new V(-.45,1,0).normalize().toArray(),span:.974}
      : id==='h-supine-tabletop-toe-tap' && pair===1
      ? {w:800,h:425,target:[.636,.113,.083],dir:new V(-.13,.18,1).normalize().toArray(),span:.322}
      : id==='t-flare-side-hold' && pair===1
      ? {w:800,h:430,target:[.633,.060,-.055],dir:new V(.5,.22,1).normalize().toArray(),span:.397}
      : ['t-planche-lean','t-planche-lean-hold','t-pseudo-planche-pushup','t-pseudo-planche-pushup-v2'].includes(id) && pair===1
      ? {w:800,h:430,target:[-.04,.045,.274],dir:new V(-.45,.92,1).normalize().toArray(),span:.348}
      : id==='t-spanish-squat' && pair===1
      ? {w:800,h:450,target:[0,.44,.015],dir:new V(.44,-.28,-1).normalize().toArray(),span:.295}
      : id==='o-squat-jump-stick' && pair===1
      ? {w:800,h:450,target:[0,.098,.056],dir:new V(1,.09,.55).normalize().toArray(),span:.365}
      : id==='h-step-jack' && pair===1
      ? {w:800,h:430,target:[-.355,.075,.075],dir:new V(-1,.09,.15).normalize().toArray(),span:.24}
      : id==='h-standing-figure4-squat' && pair===1
      ? {w:800,h:500,target:[-.118,.575,.19],dir:new V(.28,.16,1).normalize().toArray(),span:.445}
      : id==='h-db-overhead-shrug' && pair===1
      ? {w:800,h:540,target:[0,1.62,.015],dir:new V(-.16,.11,1).normalize().toArray(),span:1.01}
      : id==='h-db-horse-stance-lateral-raise' && pair===1
      ? {w:800,h:540,target:[0,.40,.065],dir:new V(-.12,.75,1).normalize().toArray(),span:.91}
      : id==='h-db-cuban-press' && pair===1
      ? {w:800,h:540,target:[0,1.44,0],dir:new V(-.44,.13,1).normalize().toArray(),span:1.03}
      : id==='h-overhead-reach-calf-raise' && pair===1
      ? {w:800,h:430,target:[.05,.118,.07],dir:new V(1,.105,-.38).normalize().toArray(),span:.29}
      : id==='h-band-hip-extension' && pair===1
      ? {w:800,h:540,target:[.33,1.095,.145],dir:new V(1,.24,.14).normalize().toArray(),span:.53}
      : id==='h-wall-pec' && pair===0
      ? {w:800,h:540,target:[-.14,1.32,-.07],dir:new V(.27,.48,-1).normalize().toArray(),span:1.05}
      : id==='h-wall-pec' && pair===1
      ? camera(id,poses.map((p,j)=>records[j%2].frames[p.frame]),[.23,.42,-1])
      : id==='h-wall-palm-lift' && pair===0
      ? {w:800,h:520,target:[-.23,1.544,.46],dir:[-1,0,0],span:.39}
      : id==='n-wide-fold' && pair===1
      ? camera(id,poses.map((p,j)=>records[j%2].frames[p.frame]),[-.27,.24,1])
      : id==='h-supine-db-serratus-punch' && pair===1
      ? camera(id,poses.map((p,j)=>records[j%2].frames[p.frame]),[.34,.93,-1])
      : id==='h-wall-dead-bug' && pair===0
      ? {w:800,h:540,target:[-.615,.172,.01],dir:new V(.29,.86,1).normalize().toArray(),span:.72}
      : id==='h-side-lying-quad-stretch' && pair===1
      ? camera(id,poses.map((p,j)=>records[j%2].frames[p.frame]),[.12,1,.33])
      : id==='h-self-resisted-row' && pair===1
      ? {w:800,h:540,target:[-.037,1.23,.34],dir:new V(.96,.53,.75).normalize().toArray(),span:.48}
      : id==='h-supine-knee-to-opposite-shoulder' && pair===1
      ? {w:800,h:540,target:[.015,.40,-.04],dir:new V(-.58,.97,.69).normalize().toArray(),span:.70}
      : id==='t-neck-wrist-finger-wakeup'
      ? {w:640,h:640,target:[0,1.29,.13],dir:new V(pair===1?.86:.23,.16,1).normalize().toArray(),span:1.12}
      : id==='h-9090-liftoff' && pair===1
      ? camera(id,poses.map((p,j)=>records[j%2].frames[p.frame]),[.38,1,.48])
      : id==='h-shin-box-get-up' && pair===0
      ? camera(id,choices.map((p,j)=>records[j].frames[p.frame]),[.8,3.7,1])
      : id==='h-puppy-pose' && pair===1
      ? camera(id,choices.map((p,j)=>records[j].frames[p.frame]),[1,.48,.63])
      : id==='t-quadruped-wrist-shift' && pair>0
      ? camera(id,poses.map((p,j)=>records[j%2].frames[p.frame]),[1,.41,.05])
      : id==='t-quadruped-wrist-circle' && pair===2
      ? camera(id,poses.map((p,j)=>records[j%2].frames[p.frame]),[1,1.5,.1])
      : id==='t-quadruped-wrist-circle'
      ? camera(id,poses.map((p,j)=>records[j%2].frames[p.frame]),[.44,.36,1])
      : id==='quadriceps-A' && pair===1
      ? camera(id,choices.map((p,j)=>records[j].frames[p.frame]),[1,.14,.29])
      : id==='h-gate-pose' && pair===1
      ? camera(id,choices.map((p,j)=>records[j].frames[p.frame]),[.62,.45,-1])
      : id==='s-kneel-hipflex' && pair===1
      ? camera(id,choices.map((p,j)=>records[j].frames[p.frame]),[.09,.27,1])
      : id==='t-straddle-active-lift' && pair===1
      ? camera(id,poses.map((p,j)=>records[j%2].frames[p.frame]),[-.83,.33,1])
      : id==='h-db-glute-bridge' && pair===1
      ? camera(id,poses.map((p,j)=>records[j%2].frames[p.frame]),[-.55,.92,1])
      : id==='h-wall-forearm-slide-lift-off' && (pair===0 || pair===2)
      ? {w:800,h:530,target:[0,1.545,.275],dir:[-1,0,0],span:.77}
      : id==='h-band-pallof' && pair===0
      ? {w:800,h:540,target:[0,1.29,.38],dir:new V(-.68,.78,1).normalize().toArray(),span:.72}
      : id==='t-supported-db-wrist-lever-low' && pair===1
      ? camera(id,poses.map((p,j)=>records[j%2].frames[p.frame]),[1,.22,-.58])
      : camera(id,poses.map((p,j)=>records[j%2].frames[p.frame]),separateView && pair===1?[.19,.10,1]:null);
    for(const [i,record] of records.entries()){
      const {frame,label}=choices[i], file=id+'-'+(n+i)+'.png';
      const view=id==='t-reverse-plank-hold-fingers-out' && i===1
        ? {...cam,dir:[0,1,0.0001]} : cam;
      jobs.push({index:n+i,record,frame,label,file,view});
    }
  }
  // Different head tracks or shoulder drivers need separate scenes.
  // Group these stills by version and restore pair order in the index.
  if(jobs.length>2||id.startsWith('t-supported-db-')||['h-wall-backhand-wrist-stretch','h-standing-band-hip-adduction','h-towel-isometric-deadlift','h-db-suitcase-deadlift','h-db-windmill','h-jefferson-curl','h-db-side-lying-lateral-raise','h-side-lying-neck-lift','forearms-A','h-catcow-quad','h-quadruped-open','h-quadruped-alternating-arm-reach',
      't-seated-straddle-ext','t-seated-shoulder-ext-slide','t-straddle-hold','h-tabletop','h-side-lying-elbow-push-reach','deltoids-A','h-wall-half-kneeling-thoracic-sweep','h-kneeling-slider-chest-fly','h-prone-bench-head-lift','h-chair-seated-thoracic-extension-reach','deltoids-B','t-quadruped-neck-control'].includes(id))jobs.sort((a,b)=>(a.index%2)-(b.index%2));
  for(const {index,record,frame,label,file,view} of jobs){
    const {buf,...meta}=await draw(record,frame,view);
    fs.writeFileSync(path.join(out,file),buf,{flag:'wx'});
    panels[index]={file,frame,label,sha256:hash(buf),model:record.mode,recipe:record.recipe,specHash:record.specHash,camera:view,...meta};
    console.log(id,frame,label,buf.length,meta.maxJointErrorMm.toFixed(2),JSON.stringify(meta.edge));
  }
  fs.writeFileSync(path.join(out,id+'.json'),JSON.stringify({id,panels},null,2),{flag:'wx'});
}
assert(ids.length>0 && ids.every(id=>/^[\w-]+$/.test(id)));
fs.mkdirSync(out,{recursive:true});
const cfg=config();
assert.equal(cfg.app_url,'http://127.0.0.1:'+cfg.app_port);
// During scene setup only the geometry is needed. Draw just the chosen still,
// including every shader, outline and the original correction wrappers.
const stillOnly={name:'pose-review-stills',enforce:'pre',transform(code,id){
  if(!id.endsWith('/src/viewer-armfix-r1.js'))return;
  const init=/this\.renderer\s*=\s*new THREE\.WebGLRenderer\([^;]+;/;
  if(!init.test(code))throw Error('Viewer initialization changed');
  return code.replace(init,match=>match+'\n{const draw=this.renderer.render.bind(this.renderer);this.renderer.render=(scene,camera)=>{if(window.__reviewDraw)return draw(scene,camera);scene.updateMatrixWorld(true);camera?.updateMatrixWorld?.(true);scene.onBeforeRender?.(this.renderer,scene,camera,null);scene.onAfterRender?.(this.renderer,scene,camera)};}');
}};
const server=await createServer({configFile:path.resolve('vite.config.js'),logLevel:'error',plugins:[stillOnly],
  server:{host:'127.0.0.1',port:Number(cfg.app_port),strictPort:true,open:false,watch:null}});
try{
  await server.listen();
  for(const id of ids){
    try{await pair(id)}
    catch(err){console.error(id,err);process.exitCode=1}
    finally{await release()}
  }
}finally{await server.close()}
