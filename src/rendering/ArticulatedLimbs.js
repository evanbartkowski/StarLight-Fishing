import {shape,oval,line} from './CreatureInk.js';

// A closed volume around one bone. Adjacent bones share their exact joint.
export function muscle(c,a,b,rootWidth,tipWidth,fill,ink,highlight=null){
 const length=Math.hypot(b.x-a.x,b.y-a.y)||1,nx=-(b.y-a.y)/length,ny=(b.x-a.x)/length,mx=(a.x+b.x)*.45+a.x*.1,my=(a.y+b.y)*.45+a.y*.1,bulge=(rootWidth+tipWidth)*.4;
 shape(c,p=>{p.moveTo(a.x+nx*rootWidth*.5,a.y+ny*rootWidth*.5);p.quadraticCurveTo(mx+nx*bulge,my+ny*bulge,b.x+nx*tipWidth*.5,b.y+ny*tipWidth*.5);p.quadraticCurveTo(b.x+(b.x-a.x)*.06,b.y+(b.y-a.y)*.06,b.x-nx*tipWidth*.5,b.y-ny*tipWidth*.5);p.quadraticCurveTo(mx-nx*bulge,my-ny*bulge,a.x-nx*rootWidth*.5,a.y-ny*rootWidth*.5);p.closePath();},fill,ink,.65);
 if(highlight)line(c,p=>{p.moveTo(a.x+nx*rootWidth*.15,a.y+ny*rootWidth*.15);p.quadraticCurveTo(mx+nx*bulge*.3,my+ny*bulge*.3,b.x,b.y);},highlight,.5);
}
export function drawAmphibianLimb(c,limb,base,light,ink,web='#87d8ce88'){
 const {socket,joint,wrist,palm,digits}=limb;
 c.save();if(limb.far)c.globalAlpha*=.7;
 const flesh=base;
 muscle(c,socket,joint,limb.upper,limb.upper*.7,flesh,ink,light);
 muscle(c,joint,wrist,limb.lower*1.5,limb.lower*.56,flesh,ink,light);
 oval(c,joint.x,joint.y,limb.lower*.56,limb.lower*.52,base);
 muscle(c,wrist,palm,limb.lower*.58,limb.lower*.7,base,ink,light);
 if(limb.webTips.length){
  // Webbing shares the same tips as the individual digits; no independent membrane silhouette.
  shape(c,p=>{p.moveTo(digits[0].root.x,digits[0].root.y);digits.forEach((d,i)=>{if(i){const previous=digits[i-1].tip;p.quadraticCurveTo(palm.x+(previous.x+d.tip.x-2*palm.x)*.26,palm.y+(previous.y+d.tip.y-2*palm.y)*.26,d.tip.x,d.tip.y);}else p.lineTo(d.tip.x,d.tip.y);});p.lineTo(digits.at(-1).root.x,digits.at(-1).root.y);p.closePath();},web,ink,.45);
 }
 for(const d of digits){muscle(c,d.root,d.knuckle,1.2,.85,base,ink);muscle(c,d.knuckle,d.tip,.85,.3,base,ink);oval(c,d.tip.x,d.tip.y,.4,.4,light);}
 c.restore();
}
