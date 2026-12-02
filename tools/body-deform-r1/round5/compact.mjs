export {loadCompactTrack} from './compact-track.mjs';

// Actor construction, material installation and rendering use the same rig as r4.
export async function installCompact(actor,renderer) {
  const [{createR7},{createV31}]=await Promise.all([
    import('./r7/runtime.mjs'),import('./v31/runtime.mjs')
  ]);
  const r7=await createR7(actor.rig);
  const v31=await createV31(actor.rig,renderer);
  actor.layers=[r7,v31];
  const previous=actor.scene.onBeforeRender;
  actor.scene.onBeforeRender=function(...args) {
    previous?.apply(this,args);
    r7.update();
    v31.update();
  };
  return actor;
}
