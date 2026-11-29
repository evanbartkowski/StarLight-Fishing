export function startSanctuaryAmbient(sound){
 sound.stopSanctuaryAmbient();sound.ensureAudio();const c=sound.audioCtx;if(!c)return;
 const gain=c.createGain();gain.gain.value=sound.isMuted?0:sound.musicVolume*.045;gain.connect(c.destination);sound.sanctuaryGain=gain;
 const buffer=c.createBuffer(1,c.sampleRate*4,c.sampleRate),data=buffer.getChannelData(0);let low=0;for(let i=0;i<data.length;i++){low=(low+Math.random()*.04-.02)/1.02;data[i]=low*5;}
 const source=c.createBufferSource();source.buffer=buffer;source.loop=true;const filter=c.createBiquadFilter();filter.type='lowpass';filter.frequency.value=420;source.connect(filter);filter.connect(gain);source.start();
 const nodes=[source];for(const frequency of [110,164.81,220]){const o=c.createOscillator(),g=c.createGain();o.frequency.value=frequency;o.type='sine';g.gain.value=.06;o.connect(g);g.connect(gain);o.start();nodes.push(o);}sound.sanctuaryNodes=nodes;
}
export function stopSanctuaryAmbient(sound){for(const node of sound.sanctuaryNodes||[])try{node.stop();node.disconnect();}catch{}sound.sanctuaryNodes=[];sound.sanctuaryGain?.disconnect();sound.sanctuaryGain=null;}
