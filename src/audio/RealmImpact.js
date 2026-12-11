export function playRealmImpact(context,{muted=false,volume=.7}={}){
 if(!context||context.state!=='running'||muted||volume<=0)return{destroy(){},setMuted(){}};
 const now=context.currentTime,gain=context.createGain(),nodes=[];gain.gain.value=Math.min(1,volume)*.19;gain.connect(context.destination);
 const tone=(frequency,end,life,amplitude,type='sine')=>{const osc=context.createOscillator(),env=context.createGain();osc.type=type;osc.frequency.setValueAtTime(frequency,now);osc.frequency.exponentialRampToValueAtTime(end,now+life);env.gain.setValueAtTime(.0001,now);env.gain.exponentialRampToValueAtTime(amplitude,now+.012);env.gain.exponentialRampToValueAtTime(.0001,now+life);osc.connect(env);env.connect(gain);osc.start(now);osc.stop(now+life+.05);nodes.push(osc,env);};
 tone(108,33,.62,.6,'triangle');tone(523,520,1.2,.18);tone(784,780,1.4,.12);tone(1047,1042,1.1,.08);
 const timer=setTimeout(()=>destroy(),1800);let disposed=false;
 function destroy(){if(disposed)return;disposed=true;clearTimeout(timer);for(const node of nodes){try{node.stop?.();}catch{}node.disconnect();}gain.disconnect();}
 return{destroy,setMuted(value){gain.gain.setTargetAtTime(value?0:volume*.19,context.currentTime,.025);}};
}
