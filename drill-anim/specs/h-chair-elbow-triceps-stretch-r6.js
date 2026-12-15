import source from './h-chair-elbow-triceps-stretch-r5.js';

// Keep the bend, foot anchors and timing. Re-seat both elbows on the rear posts
// after the leg-height adjustment in kn1, allowing for elbow contour changes.
const s=structuredClone(source);
s.id='h-chair-elbow-triceps-stretch-r6';
s.revisionOf=source.id;
s.alignBendPlanes=true;
s.breath=0;
s.props[0].width=.388;
s.props[0].back=.423;
delete s.contactCalibration;
const {kn1y,sink}=s.timeline.tracks;
kn1y.forEach((p,i)=>{p[1]-=.014* sink[i][1]});
export default s;
