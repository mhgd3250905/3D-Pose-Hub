import original from './t-tuck-lsit-hold.js';
import {keys} from '../lib/home-anim.mjs';
import {track} from '../lib/ss-geo.mjs';

const {duration,tracks}=original.timeline;
const up=keys([[0,0],[.5,0],[1.4,1],[6.8,1],[7.6,0]],duration);
const {base}=original.pose;
const hand=(side,g)=>({...base.hands[side],clear:.00475,elbowTwist:g*60});
const constraints=base.constraints.map(c=>c.type==='reach'?{...c,angle:124.5}:c);
const [mat,...blocks]=original.props;
export default {
  ...original,id:'t-tuck-lsit-hold-r2',revisionOf:original.id,
  alignBendPlanes:true,solveShoulders:true,breath:0,
  timeline:{duration,tracks:{...tracks,up:track(duration,up)}},
  pose:{...original.pose,base:{...base,constraints,hands:{left:hand('left',1),right:hand('right',-1)}}},
  props:[{...mat,at:[0,0,.32],size:[1,1.24,.006]},...blocks],
  reviewed:false,userAccepted:false,releaseEligible:false,
};
