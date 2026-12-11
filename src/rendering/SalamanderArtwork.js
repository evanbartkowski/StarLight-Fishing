import {shape,oval,line,linear,eye} from './CreatureInk.js';
import {amphibianRig} from './CreatureKinematics.js';
import {drawAmphibianLimb} from './ArticulatedLimbs.js';
import {drawRibbon} from './AquaticAnatomy.js';
const TAU=Math.PI*2;
export function isSalamanderSpecies(s){
 if(!s||/frog|radspine/i.test(s.name||''))return false;
 return /salamander|axolotl/i.test(s.name||'')||['salamander','axolotl','mythic_salamander','mythic_axolotl'].includes(s.shape);
}
function kindOf(s){
 const name=s.name||'';
 if(/giant cave/i.test(name))return'giant_cave';if(/moon/i.test(name))return'moon';if(/ember/i.test(name))return'ember';
 return /axolotl/i.test(name+' '+s.shape+' '+s.cavernShape)?'axolotl':'salamander';
}
function gills(c,x,y,t,base,light,far=false,crystal=false){
 c.save();c.globalAlpha*=far?.55:.95;
 for(let i=0;i<3;i++){
  const angle=-2.8+i*.38+Math.sin(t*1.15+i)*.05,length=12+(i===1?3:0),tip={x:x+Math.cos(angle)*length,y:y+Math.sin(angle)*length};
  line(c,p=>{p.moveTo(x,y);p.quadraticCurveTo(x-5,y-5,tip.x,tip.y);},base,1.7);
  for(let j=1;j<6;j++){const u=j/6,bx=x+(tip.x-x)*u,by=y+(tip.y-y)*u-Math.sin(u*Math.PI)*1.8;
   for(const side of[-1,1]){const a=angle+side*1.1,reach=(2+Math.sin(u*Math.PI)*2.4)*(crystal?1.25:1);line(c,p=>{p.moveTo(bx,by);p.quadraticCurveTo(bx+Math.cos(a)*reach*.6,by+Math.sin(a)*reach*.6,bx+Math.cos(a)*reach,by+Math.sin(a)*reach);},j%2?base:light,crystal?1.2:.75);}
  }
 }
 c.restore();
}
export function drawSalamanderArtwork(c,s,primary,secondary,fin,time=0){
 if(!c||!s)return false;
 const reduced=!!globalThis.__starlightSettings?.reducedMotion,t=reduced?0:Number.isFinite(time)?time:0,kind=kindOf(s),rig=amphibianRig(kind,t),b=rig.body;
 const p=typeof primary==='string'?primary:s.primaryColor||'#547e87',light=typeof secondary==='string'?secondary:s.secondaryColor||'#d6e7de',accent=typeof fin==='string'?fin:s.finColor||'#81b7b8',ink='#193543';
 const axo=kind==='ember'||kind==='axolotl',diamond=/diamond|caldera/i.test(s.name||''),voided=/void|chronolith/i.test(s.name||''),ghost=/phantom/i.test(s.name||''),silver=/silverveil/i.test(s.name||'');
 c.save();c.lineJoin='round';c.lineCap='round';if(ghost)c.globalAlpha*=.85;
 rig.limbs.filter(l=>l.far).forEach(l=>drawAmphibianLimb(c,l,accent,p,ink));
 // Tail grows out of the pelvic trunk. Its wave increases away from that fixed root.
 const tail=Array.from({length:19},(_,i)=>{const u=i/18;return{x:b.back-u*b.tailLength,y:Math.sin(t*1.7-u*4)*u*u*(axo?4:3),r:(1-u)*(axo?4.4:3.2)+.12};});
 if(axo||silver){const crest=tail.map((q,i)=>({...q,r:q.r+Math.sin(i/18*Math.PI)*(axo?4.8:2.5)}));drawRibbon(c,crest,accent,light,.5);for(let i=3;i<17;i+=3)line(c,p=>{p.moveTo(tail[i].x,tail[i].y);p.lineTo(tail[i].x-1,tail[i].y-crest[i].r);},light,.4);}
 drawRibbon(c,tail,linear(c,0,-7,0,7,p,light),ink,.8);
 if(axo)gills(c,b.head*.5,-4,t,accent,light,true,/crystal/i.test(s.name||''));
 // Different cranial, trunk and pelvic proportions are driven by the named morph.
 const h=b.height,head=b.head,back=b.back,cranial=b.headWidth*(axo?.95:.8);
 shape(c,q=>{q.moveTo(back,-h*.45);q.bezierCurveTo(back*.6,-h*1.05,head*.2,-h,head*.45,-h*.65);q.bezierCurveTo(head*.7,-cranial,head+3,-cranial*.8,head+2,0);q.quadraticCurveTo(head+1,cranial*.72,head*.55,cranial*.6);q.bezierCurveTo(8,h*.95,back*.7,h*.9,back,h*.4);q.quadraticCurveTo(back-4,0,back,-h*.45);q.closePath();},linear(c,0,-h,0,h,p,light),ink,.9);
 // Belly shading is clipped to the trunk; it cannot become a separate animal.
 c.save();c.clip();shape(c,q=>{q.moveTo(back,3);q.quadraticCurveTo(4,h+2,head+2,2);q.lineTo(head+4,15);q.lineTo(back,15);q.closePath();},light);
 if(kind==='giant_cave')for(let i=0;i<6;i++){const x=back+4+i*5;line(c,q=>{q.moveTo(x,-h*.6);q.quadraticCurveTo(x-2,0,x,h*.65);},accent,.8);}
 else for(let i=0;i<6;i++){const x=back+4+i*5.5,y=-h*.35+Math.sin(i)*1.1;oval(c,x,y,kind==='ember'?1.5:1.1,kind==='ember'?1.15:.7,kind==='ember'?'#ffdc82':light);}
 c.restore();
 if(kind==='moon')for(const x of[-10,0,10]){shape(c,q=>{q.arc(x,-2,2.4,.3,5.7);q.quadraticCurveTo(x-2,-2,x+2.3,-1.3);q.closePath();},'#e6d9a0');}
 if(diamond)for(let i=0;i<4;i++){const x=10-i*8;shape(c,q=>{q.moveTo(x-3,-h*.7);q.lineTo(x,-h-5+(i%2));q.lineTo(x+3,-h*.7);q.closePath();},i%2?'#94d5ee':'#c6e8ec',light,.5);}
 if(voided)for(let i=0;i<4;i++)line(c,q=>q.arc(-10+i*7,-1,2.2,0,TAU),'#9ecce6',.65);
 // Near shoulder and pelvic limbs overlap only their own sockets on the body.
 rig.limbs.filter(l=>!l.far).forEach(l=>drawAmphibianLimb(c,l,p,light,ink));
 if(axo)gills(c,b.head*.48,-.4,t,kind==='ember'?'#e69966':accent,kind==='ember'?'#ffe2a7':light,false,/crystal/i.test(s.name||''));
 const eyeX=head-5.5,eyeY=-h*.24,eyeR=kind==='giant_cave'?1.5:axo?2.35:1.9;
 eye(c,eyeX,eyeY,eyeR,s.eyeColor||'#e7ddad');
 line(c,q=>{q.moveTo(head-8,h*.34);q.quadraticCurveTo(head-2,h*.53,head+1,h*.1);},ink,.7);oval(c,head-.3,-.7,.55,.45,ink);
 if(kind==='giant_cave'){line(c,q=>{q.moveTo(head*.5,h*.5);q.quadraticCurveTo(head*.7,h*.75,head-1,h*.4);},accent,.65);}
 c.restore();return true;
}
