# meas.sh tag anim frames qs
sed "s#__FRAMES__#$3#" meas.js > /tmp/meas3_$1.js; QS="$4" timeout 400 node probe.mjs ps $2 m_$1.json /tmp/meas3_$1.js
