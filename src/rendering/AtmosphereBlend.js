const fields=['top','middle','horizon','sunColor','sunGlow'];
const rgb=color=>{const s=String(color||'#000000').replace('#','');return [0,2,4].map(i=>parseInt(s.slice(i,i+2),16)||0);};
const hex=v=>'#'+v.map(n=>Math.round(n).toString(16).padStart(2,'0')).join('');
export const blendColor=(a,b,t)=>hex(rgb(a).map((n,i)=>n+(rgb(b)[i]-n)*Math.max(0,Math.min(1,t))));
/** A frame-rate independent color envelope. Keep float channels between frames. */
export class AtmosphereBlend{
 constructor(initial){this.channels=Object.fromEntries(fields.map(k=>[k,rgb(initial[k])]));this.light=initial.ambientLight;this.night=initial.isNight?1:0;this.event=initial.eventActive?1:0;this.value={...initial,nightMix:this.night,eventMix:this.event};}
 update(target,seconds){
  const k=1-Math.exp(-Math.max(0,seconds)/12);
  for(const field of fields){const goal=rgb(target[field]),v=this.channels[field];for(let i=0;i<3;i++)v[i]+=(goal[i]-v[i])*k;this.value[field]=hex(v);}
  this.light+=(target.ambientLight-this.light)*k;this.night+=((target.isNight?1:0)-this.night)*k;
  this.event+=((target.eventActive?1:0)-this.event)*k;
  Object.assign(this.value,{ambientLight:this.light,nightMix:this.night,eventMix:this.event,isNight:this.night>.5});return this.value;
 }
}
