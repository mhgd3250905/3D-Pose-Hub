import original from './h-catcow-quad-r3.js';
import { keys } from '../lib/home-anim.mjs';

// Share the bend across the spine while keeping the shoulder endpoint.
// Follow the same two cycles with the chin, easing into both pauses.
const nod = keys([[0,0],[1,20],[1.6,20],[2.8,-16],[3.4,-16]],4);
const head = Array.from({length:240},(_,i)=>[nod(i/30),0,0]);
export default {
  ...original,id:'h-catcow-quad-r4',revisionOf:original.id,
  timeline:{...original.timeline,tracks:{...original.timeline.tracks,segmentedSpine:[[0,.62]]}},
  v5:{...original.v5,segmentedSpine:true,segmentedSpineAnchor:'chest'},
  v5r2:{...original.v5r2,head,fps:30},
};
