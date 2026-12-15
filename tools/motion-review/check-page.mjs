// Exercise the local page without starting another WebGL browser.
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';

const dir=process.argv[2];
const read=p=>fs.readFileSync(path.join(dir,p),'utf8');
const json=p=>JSON.parse(read(p));
const source=read('动作对照.html');
const gallery=read('人体对照总览.html');
const input=source.match(/<script type="application\/json" id="data">([\s\S]*?)<\/script>/)[1];
const {items,total}=JSON.parse(input);
const elements={};
const element=id=>elements[id]??={
  value:'',innerHTML:'',textContent:'',open:false,addEventListener(){},
  showModal(){this.open=true},close(){this.open=false;this.onclose?.()},
  removeAttribute(k){delete this[k]},click(){this.onclick({target:this})}
};
element('data').textContent=input;
const ctx={window:{},history:{replaceState(){}},location:{hash:'',href:''},document:{getElementById:element}};
vm.runInNewContext(source.match(/<script>([\s\S]*?)<\/script>/)[1],ctx,{timeout:5000});
const plot=dataset=>element('plot').onclick({target:{dataset}});
let pictures=0;
const publishedSet=new Set();
for(const item of items){
  const {id,panels,stills}=item;
  assert(!publishedSet.has(id));
  publishedSet.add(id);
  ctx.location.hash='#'+encodeURIComponent(id);
  ctx.window.onhashchange();
  assert(element('detail').innerHTML.includes(item.name),id);
  if(id==='forearms-A'){
    assert(element('detail').innerHTML.includes('原版 240 帧 → 修订版 960 帧'));
  }
  if(id==='h-lateral-plank-walk'){
    assert(element('detail').innerHTML.includes('原版 180 帧 → 修订版 300 帧'));
  }
  if(id==='h-towel-isometric-row'){
    assert(element('detail').innerHTML.includes('原版 180 帧 → 修订版 240 帧'));
  }
  if(item.watch)assert(element('detail').innerHTML.includes(item.watch),id);
  if(id==='h-wall-rear-foot-split-squat'){
    assert.equal(item.verdict,'已修复');
    assert.equal(item.name,'后脚掌抵墙分腿蹲');
    assert(item.cue.includes('脚掌抵墙') && item.before!==item.after);
    assert.equal(stills.length,4);
    assert(stills[0].label.includes('脚背抵墙') && stills[1].label.includes('脚掌抵墙'));
  }
  assert.equal(stills.length,panels.length,'Missing still pair for '+id);
  const manifest=json('stills/'+id+'.json');
  const review=json('reviews/'+id+'.json');
  for(const [i,p] of stills.entries()){
    const key='stills/'+p.file;
    assert(gallery.includes(key) && element('detail').innerHTML.includes(key),key);
    const take=i>=2 && i<4 && review.staticStretch ? review.staticStretch : review;
    const record=json(i%2?take.after:take.before);
    if(i<2){
      const frames=i ? item.afterFrames??item.frames : item.frames;
      assert.equal(frames,record.N,id+' cycle length');
      if(i && item.frames!==frames){
        assert(element('detail').innerHTML.includes('原版 '+item.frames+' 帧 → 修订版 '+frames+' 帧'),id);
      }
    }
    const m=manifest.panels[i];
    assert.equal(m.specHash,record.specHash);
    assert.equal(m.recipe,record.recipe);
    assert.equal(p.frame,panels[i].frame);
    assert(m.maxJointErrorMm<4 && record.geometryOnly);
    const bytes=fs.readFileSync(path.join(dir,key));
    assert.equal(createHash('sha256').update(bytes).digest('hex'),m.sha256);
    assert.equal(bytes.readUInt32BE(16),m.camera.w);
    assert.equal(bytes.readUInt32BE(20),m.camera.h);
    plot({still:String(i)});
    assert(element('viewer').open && element('large').src===key);
    element('other').click();
    assert.equal(element('large').src,'stills/'+stills[i^1].file);
    element('dismiss').click();
    assert(!element('viewer').open);
    pictures++;
  }
  plot({mode:'bones'});
  for(const view of ['正面','侧面','斜视','俯视']){
    plot({view});
    assert(element('plot').innerHTML.includes('<svg') && !/NaN|Infinity/.test(element('plot').innerHTML),id);
  }
  plot({mode:'body'});
  assert(element('plot').innerHTML.includes(stills[0].file));
}
assert.equal((gallery.match(/<img /g)||[]).length,pictures);
// Check the actual gallery script without launching a browser.
const cards=[...gallery.matchAll(/<a id="([^"]+)" href="[^"]+#([^"]+)" data-watch="(\d)">(.*?)<\/a>/gs)]
  .map(([,id,hash,watch,html])=>({id,hash:'#'+hash,dataset:{watch},textContent:html.replace(/<[^>]*>/g,'')}));
assert.equal(cards.length,pictures/2);
const filters={q:{value:''},watch:{checked:false},count:{},order:{value:'planned'}};
let sorted=[];
const doc={getElementById:k=>filters[k],querySelectorAll:()=>cards,querySelector:()=>({append:(...a)=>{sorted=a;}})};
const galleryScript=gallery.match(/<script>([\s\S]*?)<\/script>/)[1];
vm.runInNewContext(galleryScript,{document:{...doc,location:{hash:'#watch'}}},{timeout:5000});
const flagged=new Set(items.filter(a=>a.watch).map(a=>'#'+a.id));
assert(filters.watch.checked);
assert.deepEqual(new Set(cards.filter(a=>!a.hidden).map(a=>a.hash)),flagged);
vm.runInNewContext(galleryScript,{document:doc},{timeout:5000});
assert(cards.every(a=>!a.hidden));
filters.watch.checked=true;
filters.watch.onchange();
assert(cards.every(a=>a.hidden===(a.dataset.watch==='0')));
filters.watch.checked=false;
filters.q.value='h-standard-pushup';
filters.q.oninput();
assert.deepEqual(cards.filter(a=>!a.hidden).map(a=>a.hash),['#h-standard-pushup']);
filters.order.value='recent';
filters.order.onchange();
assert.equal(sorted[0].hash,'#'+items[0].id);
filters.order.value='planned';
filters.order.onchange();
assert.deepEqual(sorted,cards);
vm.runInNewContext(galleryScript,{document:{...doc,location:{hash:'#recent'}}},{timeout:5000});
assert.equal(filters.order.value,'recent');
assert.equal(sorted[0].hash,'#'+items[0].id);
assert.deepEqual([...new Set(sorted.map(a=>a.hash))],items.map(a=>'#'+a.id));
const dance=/^(?:h-breaking-|breaking-|h-toprock-|vid-d-bboy-|vid-d-thomas-|vid-d-airflare-|vr7-baby-freeze)/;
assert(!items.some(({id})=>dance.test(id)));
assert.equal(total,Object.keys(json('动作来源.json').actions).filter(id=>!dance.test(id)).length);
element('query').value='h-standard-pushup';
element('query').oninput();
assert(element('detail').innerHTML.includes('标准俯卧撑'));
console.log(JSON.stringify({ids:items.length,total,pictures,flagged:flagged.size,detail:true,gallery:true,rigViews:4}));
