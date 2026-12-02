import assert from 'node:assert/strict';
import {streamBlocks} from './stream.mjs';

const chunks=[0,8,16,24].map(first=>({first,count:8}));
const track={frames:new Array(32)};
const resident=new Set(), requests=[];
const decoder={
  frame:-1,
  async prepare(first) {
    requests.push(first);
    await new Promise(resolve=>setTimeout(resolve,1));
    resident.add(first);
  },
  advance(frame){assert.ok(resident.has(frame-frame%8));this.frame=frame;},
  releaseExcept(keep){for(const first of resident) if(!keep.includes(first)) resident.delete(first);},
};
const player=streamBlocks(track,{chunks},decoder);
await player.prepare(0);
player.advance(0);
for(const frame of [7,11,16,30,31,0]) {
  await player.prepare(frame);
  player.advance(frame);
  assert.equal(player.frame,frame);
  assert.ok(resident.size<=2);
}
const old=player.prepare(20), newest=player.prepare(5);
assert.equal(await old,false);
assert.equal(await newest,true);
player.advance(5);
assert.equal(player.frame,5);
assert.ok(player.stats.peakResidentBlocks<=2);
assert.throws(()=>player.advance(40), RangeError);
console.log('Verified sequential, reverse and superseded seeks, wrap-around and bounded residency.',requests);
