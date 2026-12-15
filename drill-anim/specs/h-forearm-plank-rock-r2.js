import old from './h-forearm-plank-rock.js';
import {forearmBase,forearmSpec} from './h-forearm-plank-r2.js';

// The shoulder moves past the fixed elbow while the shoe rocks about the
// same point on the mat. Preserve the forward pause and direction changes in the source six-second loop.
const {rock}=old.timeline.tracks;
const pivot=forearmBase(63).toe;
function saw(t) {
  const pitch=63+34.5*rock[Math.round(t*30)%rock.length][1];
  let b=forearmBase(pitch);
  for(let i=0;i<3;i++){
    const shift=b.X.shoulder('left')[0]+pivot-b.toe;
    b=forearmBase(pitch,shift);
  }
  return b;
}
export default forearmSpec(old,'h-forearm-plank-rock-r2',saw,{rock});
