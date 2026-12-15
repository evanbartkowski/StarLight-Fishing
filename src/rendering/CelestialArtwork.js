import { lanternDetails } from './DeepMythicArt.js';
// Original vector art. Local coordinates keep each creature legible at game scale.
const TAU = Math.PI * 2;
function path(c, draw, fill, stroke = '#c6e8f3', width = .8) {
  c.beginPath(); draw(c); if (fill) { c.fillStyle = fill; c.fill(); }
  if (stroke) { c.strokeStyle = stroke; c.lineWidth = width; c.stroke(); }
}
function orb(c, x, y, r, fill, stroke) {
  path(c, p => p.arc(x, y, r, 0, TAU), fill, stroke);
}
function star(c, x, y, r, color = '#fff0be') {
  path(c, p => { p.moveTo(x, y-r);p.lineTo(x+r*.28,y-r*.28);p.lineTo(x+r,y);p.lineTo(x+r*.28,y+r*.28);p.lineTo(x,y+r);p.lineTo(x-r*.28,y+r*.28);p.lineTo(x-r,y);p.lineTo(x-r*.28,y-r*.28);p.closePath(); }, color, null);
}
function eye(c, x, y, color = '#69ddec') {
  orb(c, x, y, 2.1, '#081c36', '#d9f8ff'); orb(c, x+.3, y, 1.1, color, null); orb(c, x+.6, y-.6, .5, '#fff', null);
}
function gradient(c, a, b) {
  const g=c.createLinearGradient(-34,-18,30,16);g.addColorStop(0,a);g.addColorStop(.65,b);g.addColorStop(1,a);return g;
}
function ribbon(c, t, fill, rim, width = 9) {
  c.lineCap='round';
  const body=p=>{p.moveTo(-43,Math.sin(t*.8)*5);p.bezierCurveTo(-30,-21,-10,18,12,-2);p.quadraticCurveTo(22,-11,31,-2);};
  path(c,body,null,rim,width+1.5);path(c,body,null,fill,width);
  path(c,p=>{p.moveTo(-35,-3);p.quadraticCurveTo(-45,-17,-48,-9);p.quadraticCurveTo(-45,2,-35,-3);},rim,null);
}
function feather(c,x,y,side,len,color,t) {
  path(c,p=>{p.moveTo(x,y);p.bezierCurveTo(x-10,y+side*8,x-19,y+side*(len+Math.sin(t)*2),x-28,y+side*len);p.quadraticCurveTo(x-9,y+side*(len-3),x+6,y);p.closePath();},color,'#e7f5ff',.6);
  for(let i=0;i<4;i++)path(c,p=>{p.moveTo(x-3-i*4,y+side*(4+i*3));p.lineTo(x-9-i*4,y+side*(len-2-i));},null,'#c4b5e5',.45);
}

export function drawGodTierFish(c,s,t=0,palette=null) {
  if(!s.isGodTier)return false;
  const realm=s.zone || Number(s.id?.match(/realm_(\d)/)?.[1]) || 1;
  const w=Math.sin(t*.65); c.save();
  const bodyGradient=(a,b)=>gradient(c,palette?.[0]||a,palette?.[1]||b);
  if(realm===1) {
    // Aurelia: living coral reef, pearl heart and translucent anemone mantle.
    for(let i=0;i<9;i++) {
      const x=-25+i*5;
      path(c,p=>{p.moveTo(x,-4);p.quadraticCurveTo(x-5,-20-i%3*3,x+2,-25+i%2*4);p.lineTo(x+1,-15);p.lineTo(x+7,-22);},null,i%2?'#fbadbb':'#f8d8ae',2);
      orb(c,x+2,-25+i%2*4,1.3,'#fff1d6',null);
    }
    path(c,p=>{p.moveTo(-24,0);p.bezierCurveTo(-12,-17,13,-15,29,-1);p.bezierCurveTo(16,14,-12,17,-24,0);},bodyGradient('#b94a85','#ffceba'));
    path(c,p=>{p.moveTo(-21,0);p.lineTo(-41,-15+w*2);p.quadraticCurveTo(-35,0,-42,17-w*2);p.closePath();},'#eea5c9');
    for(let i=0;i<4;i++)feather(c,-6+i*5,6,1,14-i,'#f7cfdc99',t+i);
    orb(c,0,0,6,'#fff5df','#eab897');orb(c,-1,-1,3,'#fff',null);eye(c,19,-2,'#78cfc6');
  } else if(realm===2) {
    // Lux: broad dark manta silhouette with curtains of polar light.
    for(const side of [-1,1]) {
      path(c,p=>{p.moveTo(16,0);p.bezierCurveTo(5,side*13,-14,side*(37+w*2),-31,side*25);p.quadraticCurveTo(-27,side*8,-11,0);p.closePath();},bodyGradient('#182747','#43c8ac'),'#b2f8e1');
      for(let i=0;i<5;i++)path(c,p=>{p.moveTo(6-i*5,side*(5+i*2));p.quadraticCurveTo(-16-i*2,side*(20+w),-28+i*4,side*(25-i*3));},null,['#acedd9','#79d9ef','#cbb8fc'][i%3],1.1);
    }
    path(c,p=>{p.moveTo(-9,0);p.bezierCurveTo(-25,10,-39,-3,-49,8+w*3);},null,'#9fc9ed',1.8);
    path(c,p=>p.ellipse(9,0,13,5,0,0,TAU),'#a3e5e3');eye(c,18,-3);eye(c,18,3);
  } else if(realm===3) {
    // Asterion: a blue stellar dragon holding its newly forged sun.
    for(const side of [-1,1])feather(c,4,side*2,side,27,'#434d9a',t);
    ribbon(c,t,bodyGradient('#292d6a','#7a9ee9'),'#b8d7ff',10);
    for(let i=0;i<5;i++)star(c,-25+i*10,Math.sin(i)*5,1.6,'#fff4c2');
    path(c,p=>{p.moveTo(20,-6);p.lineTo(15,-18);p.lineTo(24,-10);p.lineTo(28,-15);},null,'#d9d0fa',1.5);eye(c,25,-4);
    orb(c,17,14,5,'#ffb866','#ffe6b1');star(c,17,14,7,'#ffe7b8');
    path(c,p=>{p.moveTo(4,4);p.quadraticCurveTo(3,17,12,16);},null,'#9bb4ec',3);
  } else if(realm===4) {
    // Thalassa: an emerald armored seahorse with an astrolabe, shell fins and curled tail.
    path(c,p=>p.ellipse(-3,0,30,25,.2,0,TAU),null,'#c8b475',.8);
    for(let i=0;i<12;i++){const a=i*TAU/12;path(c,p=>{p.moveTo(Math.cos(a)*27-3,Math.sin(a)*22);p.lineTo(Math.cos(a)*30-3,Math.sin(a)*25);},null,'#d7c894',1);}
    path(c,p=>{p.moveTo(10,-18);p.bezierCurveTo(-10,-29,-17,-9,-7,4);p.bezierCurveTo(6,20,-19,29,-22,15);p.quadraticCurveTo(-23,8,-16,11);p.bezierCurveTo(-8,14,-8,20,-9,8);p.bezierCurveTo(-28,-4,-14,-28,4,-22);p.lineTo(22,-16);p.lineTo(21,-11);p.lineTo(8,-12);},bodyGradient('#125c65','#79d5bd'),'#d5ce98',1.2);
    feather(c,-9,-5,-1,19,'#75bdbc88',t);eye(c,9,-18,'#f1d79a');
    for(let i=0;i<4;i++)path(c,p=>{p.moveTo(-9,-10+i*5);p.lineTo(-1,-12+i*5);},null,'#e0ca91',1.1);
  } else if(realm===5) {
    // Seraph: pearl whale with six feathered wings, a soft nebula belly and a halo.
    for(const side of [-1,1])for(let i=0;i<3;i++)feather(c,10-i*11,side*2,side,29-i*5,['#f5e8fa','#d6dff5','#b5cfed'][i],t+i);
    path(c,p=>{p.moveTo(-30,0);p.bezierCurveTo(-14,-12,16,-13,29,-1);p.bezierCurveTo(22,12,-10,14,-30,0);},bodyGradient('#aeb5e3','#fff0f0'),'#fff4d9');
    path(c,p=>{p.moveTo(-26,0);p.quadraticCurveTo(-40,-15,-44,-9);p.lineTo(-38,0);p.lineTo(-45,10);p.quadraticCurveTo(-35,16,-26,0);},'#d9cff1');
    path(c,p=>p.ellipse(20,-17,9,2.5,-.2,0,TAU),null,'#efdba4',1.2);eye(c,21,-2,'#b7a1df');
  } else if(realm===6) {
    // Ignis: basalt wyrm, ember fissures, solar fins and an eclipse held in its jaws.
    for(const side of [-1,1])path(c,p=>{p.moveTo(6,0);p.lineTo(-10,side*28);p.lineTo(-14,side*14);p.lineTo(-30,side*19);p.lineTo(-23,side*5);p.closePath();},bodyGradient('#9b282e','#f9ad5e'),'#fdcb82');
    ribbon(c,t,'#27243b','#d77c62',13);
    for(let i=0;i<5;i++)path(c,p=>{p.moveTo(-26+i*9,-5);p.lineTo(-22+i*9,2);p.lineTo(-25+i*9,5);},null,'#ffc274',1.2);
    orb(c,35,-8,8,'#131b2b','#ffd689');orb(c,35,-8,10,null,'#b35543');eye(c,24,-3,'#ffcb7a');
  } else {
    // Aeon: a translucent ouroboros guarding a star-clock.
    path(c,p=>{p.arc(-4,0,22,.3,TAU-.35);},null,'#a4cce5',10);
    path(c,p=>{p.arc(-4,0,22,.3,TAU-.35);},null,bodyGradient('#3e3678','#84afcc'),7.5);
    for(let i=0;i<12;i++){const a=i*TAU/12;star(c,-4+Math.cos(a)*22,Math.sin(a)*22,1.3,i%2?'#c2e7ed':'#ddd0f0');}
    path(c,p=>{p.moveTo(-4,-12);p.lineTo(-4,0);p.lineTo(5,6);},null,'#d9e5f0',1.3);orb(c,-4,0,2,'#f4e6b8',null);
    path(c,p=>{p.moveTo(13,-12);p.quadraticCurveTo(29,-16,32,-6);p.quadraticCurveTo(22,3,15,-1);},'#b5cde8');eye(c,25,-8,'#edd4a2');
    feather(c,-13,14,1,13,'#a4b0da88',t);
  }
  c.restore();return true;
}

export function drawCelestialLeviathan(c,s,t=0) {
  if(!['realm_2_deep_2','realm_4_deep_2','realm_6_deep_2'].includes(s.id))return false;
  const sea=s.zone, w=Math.sin(t*.8), dark=sea===2?'#18294e':sea===4?'#156777':'#352737', light=sea===2?'#66caca':sea===4?'#c8c9a0':'#e9a27e';
  c.save();
  path(c,p=>{p.moveTo(-28,0);p.lineTo(-48,-19+w*3);p.quadraticCurveTo(-38,0,-47,18-w*3);p.closePath();},dark,light);
  path(c,p=>{p.moveTo(-30,0);p.bezierCurveTo(-19,-19,16,-19,35,-5);p.quadraticCurveTo(43,0,33,7);p.bezierCurveTo(7,19,-17,17,-30,0);},gradient(c,dark,s.secondaryColor||light),light,1.2);
  path(c,p=>{p.moveTo(1,6);p.quadraticCurveTo(-7,29+w*2,14,17);p.lineTo(20,7);},dark,light);
  if(sea===2){path(c,p=>{p.moveTo(23,-9);p.quadraticCurveTo(24,-28,39,-20);},null,light,1.2);orb(c,39,-20,3,'#b0fff0',null);lanternDetails(c,t);}
  if(sea===4){for(let i=0;i<5;i++)path(c,p=>{p.moveTo(-22+i*8,-8);p.lineTo(-20+i*8,-21-i%2*5);p.lineTo(-16+i*8,-8);},'#77b9b1','#e1d2a5',.8);for(let i=0;i<3;i++)path(c,p=>p.arc(-8+i*9,0,4,Math.PI,TAU),null,'#e0d6aa',.8);}
  if(sea===6){for(let i=0;i<6;i++)path(c,p=>{p.moveTo(-23+i*7,-7);p.lineTo(-24+i*7,-20+i%2*6);p.lineTo(-17+i*7,-8);},'#513248','#ffbd87');for(let i=0;i<4;i++)path(c,p=>{p.moveTo(-15+i*10,-7);p.lineTo(-19+i*10,1);p.lineTo(-12+i*10,7);},null,'#eea57e',1);}
  eye(c,28,-3,light);c.restore();return true;
}
