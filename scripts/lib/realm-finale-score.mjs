import {CEREMONY_MUSIC,CEREMONY_REVEAL,CEREMONY_DURATION} from '../../src/data/RealmCeremonyMusic.js';
const TPQ=480,vlq=n=>{const a=[n&127];while(n>>=7)a.unshift((n&127)|128);return a;},u32=n=>{const b=Buffer.alloc(4);b.writeUInt32BE(n);return b;};
export function ceremonyMidi(realm){
 const d=CEREMONY_MUSIC[realm];if(!d)throw Error('Unknown realm');
 const events=[],tick=seconds=>Math.round(seconds*d.bpm/60*TPQ),emit=(at,bytes)=>events.push([Math.max(0,Math.round(at)),bytes]);
 emit(0,[255,81,3,...Buffer.from(Math.round(60000000/d.bpm).toString(16).padStart(6,'0'),'hex')]);emit(0,[255,88,4,d.meter,2,24,8]);
 const programs=[d.strings,d.solo,d.arp,d.bass,d.choir,d.bell,d.brass??48,47],volumes=[70,69,42,61,39,42,50,62],pans=[37,78,24,58,85,100,65,55];
 programs.forEach((program,ch)=>{emit(0,[192|ch,program]);for(const [cc,value]of [[7,volumes[ch]],[10,pans[ch]],[91,realm===7?100:76],[93,realm===2?22:8]])emit(0,[176|ch,cc,value]);});
 const note=(ch,key,at,len,velocity)=>{const k=Math.max(12,Math.min(112,Math.round(key)));emit(at,[144|ch,k,Math.max(1,Math.min(105,Math.round(velocity)))]);emit(Math.min(tick(CEREMONY_DURATION-.8),at+len),[128|ch,k,0]);};
 const beatSeconds=60/d.bpm,reveal=tick(CEREMONY_REVEAL),prelude=reveal/4;
 // Four phrases fit the reading section; rubato harp entries keep chord changes soft.
 d.chords.forEach((chord,i)=>{const at=i*prelude,energy=[39,45,55,67][i];chord.forEach((tone,j)=>note(0,d.root+12+tone,at+j*14,prelude+90,energy-j*3));note(3,d.root+chord[0]-12,at,prelude*.96,energy*.8);if(i>0)chord.forEach(tone=>note(4,d.root+24+tone,at+80,prelude,energy*.51));
  const step=TPQ/d.arpeggios;for(let n=0;n<Math.floor(prelude/step);n++){const key=d.root+24+chord[(n+(realm===3?i:0))%4];note(2,key,at+n*step+25,step*(realm===2?1.9:1.4),energy*.5+n%3*3);}
  if(realm===4||realm===7)note(5,d.root+36+chord[0],at+35,TPQ*2.8,29+i*2);
 });
 d.melody.forEach((tone,i)=>{const at=d.rhythm[i]*TPQ;if(at>=reveal-TPQ*.3)return;const next=d.rhythm[i+1]*TPQ||reveal,hold=Math.min(TPQ*(realm===7?2.7:1.6),Math.max(TPQ*.4,next-at)*.91);note(1,d.root+12+tone,at+tick(.65),hold,43+i*.9);});
 // The perk lands on a bespoke tonic voicing at exactly the same time as its light burst.
 const tonic=realm===7?[0,7,12,16,26]:realm===2?[0,7,12,15,21]:[0,7,12,16,23];
 for(const [i,tone]of tonic.entries()){note(0,d.root+12+tone,reveal+i*9,tick(3.2),77-i*3);note(4,d.root+12+tone,reveal+i*14,tick(4.2),47-i*2);if(d.brass!==null&&i<4)note(6,d.root+tone,reveal+i*7,tick(2.5),realm===6?76:57);}
 note(3,d.root-12,reveal,tick(4),76);note(5,d.root+36,reveal+16,tick(3.7),48);
 if([1,4,6].includes(realm)){for(let i=0;i<12;i++)note(7,d.root-12,reveal-TPQ*1.1+i*TPQ*.085,TPQ*.15,20+i*3);note(7,d.root-12,reveal,TPQ*1.9,72);note(9,49,reveal,TPQ*3,realm===6?47:30);}
 const answer=realm===2?[19,14,12,7]:realm===7?[19,14,16]:realm===6?[12,14,19,16,12]:[19,16,14,12];
 answer.forEach((tone,i)=>note(1,d.root+12+tone,reveal+tick(.45+i*(realm===7?1.15:.64)),tick(.95),62-i*4));
 for(let i=0;i<12;i++)note(2,d.root+24+tonic[i%tonic.length],reveal+tick(.2+i*.27),tick(.9),48-i*1.8);
 const closeAt=tick(14.3);for(const [i,tone]of [0,7,12,16,26].entries())note(i%2?4:0,d.root+12+tone,closeAt+i*16,tick(2.3),36-i*2);note(3,d.root-12,closeAt,tick(2.6),38);
 // Musical dynamics rise under the title and relax naturally after the reveal.
 for(let second=0;second<18;second++){const expression=second<9?50+second*4.5:second<12?97:Math.max(24,90-(second-12)*12);for(const ch of [0,1,3,4,6])emit(tick(second),[176|ch,11,Math.round(expression)]);}
 const bytes=[];let prior=0;for(const [at,data]of events.sort((a,b)=>a[0]-b[0])){bytes.push(...vlq(at-prior),...data);prior=at;}bytes.push(0,255,47,0);
 return Buffer.concat([Buffer.from('MThd'),u32(6),Buffer.from([0,0,0,1,1,224]),Buffer.from('MTrk'),u32(bytes.length),Buffer.from(bytes)]);
}
