// A voyage's imaginary position drifts gradually, independent of real location.
export function navigationCoordinates(seaId, seed, time = Date.now()) {
  const drift = time / 60000;
  const latitude = Math.max(-85,Math.min(85,Math.sin(seed*.00013 + seaId*1.7)*65 + Math.sin(drift*.14)*.45));
  const longitude = Math.sin(seed*.00029 + seaId*2.3)*160 + Math.cos(drift*.11)*.7;
  const format = (value,positive,negative) => {
    const minutes=Math.round(Math.abs(value)*60),degrees=Math.floor(minutes/60);
    return `${String(degrees).padStart(2,'0')}° ${String(minutes%60).padStart(2,'0')}' ${value>=0?positive:negative}`;
  };
  return `${format(latitude,'N','S')}, ${format(longitude,'E','W')}`;
}
