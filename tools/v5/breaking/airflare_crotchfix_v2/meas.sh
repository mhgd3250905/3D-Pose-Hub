# meas.sh tag anim frames(json list)
tag=$1; anim=$2; fr=$3
sed "s#__FRAMES__#$fr#" meas.js > /tmp/meas_$tag.js
for mode in off on def; do
  case $mode in off) q='&cf2=0';; on) q='&cf2=1';; def) q='';; esac
  QS="$q" node probe.mjs ps $anim m_${tag}_$mode.json /tmp/meas_$tag.js >/dev/null &
done; wait
