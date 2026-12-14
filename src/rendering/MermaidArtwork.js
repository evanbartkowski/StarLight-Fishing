// Native Canvas mermaids share the game's ink, shading and saved appearance system.
// External asset tools remain available for authoring and explicit preview workflows.
export {
  mermaidPose,
  preloadMermaidAssets,
  isMermaidAssetReady,
  onMermaidAssetLoaded,
  setMermaidAssetImage,
} from './MermaidAssetRenderer.js';
export {
  registerMermaidAsset,
  getMermaidAssetConfig,
  MERMAID_ASSET_MANIFEST,
} from '../data/MermaidAssetManifest.js';

import {mermaidPose as pose} from './MermaidAssetRenderer.js';
import {getMermaidDesign} from '../data/MermaidDesigns.js';
import {shape,oval,line,linear,eye} from './CreatureInk.js';

export function drawMermaid(c, s, t = 0, fish = null) {
  if(s?.shape!=='mermaid')return false;
  const d=getMermaidDesign(s),p=pose(globalThis.__starlightSettings?.reducedMotion||fish?.options?.reducedMotion?0:t,fish?._mermaidEffort||1);
  const hair=fish?.hairColor||d.hairColors[0],tail=fish?.isShiny?fish.shinyColors?.[0]||d.tail:fish?.tailColor||d.tail,skin=d.skin||'#ffe6d8';
  const style=[...d.style].reduce((n,ch)=>n+ch.charCodeAt(0),0)%5,hairLength=style*1.4;
  c.save();try{
    c.translate(0,p.bob);c.lineCap='round';c.lineJoin='round';
    // Swept locks use the same saved palette and silhouette as the painted version.
    for(let i=0;i<6;i++){
      const y=-21+i*3,flow=p.hair*(.6+i*.1);
      shape(c,q=>{q.moveTo(27,-25+i);q.bezierCurveTo(9,y-12,-4-hairLength,y+flow,-24-i*2-hairLength,y-2+flow);q.bezierCurveTo(-31-i-hairLength,y+3+flow,-7,y+7+flow,18,-6+i*.5);q.closePath();},linear(c,15,-32,-20,0,hair,d.light||'#c1eef0'),'#38667455',.45);
      line(c,q=>{q.moveTo(22,-25+i);q.bezierCurveTo(3,y-3,-11,y+flow,-23-i*2,y+1+flow);},'#f4fbff55',.5);
    }
    // Muscular tail rolls into a translucent split fan, with a delayed fin beat.
    shape(c,q=>{q.moveTo(-11,4);q.bezierCurveTo(-24,15,-25,31+p.tail,-43,28+p.tail);q.bezierCurveTo(-55,26,-57,13+p.fluke,-59,8+p.fluke);q.bezierCurveTo(-58,27,-49,38+p.tail,-34,34+p.tail);q.bezierCurveTo(-14,30,-8,16,0,9);q.closePath();},linear(c,-34,8,-26,34,tail,d.light||'#bce9de'),'#477b837d',.7);
    for(const side of [-1,1]){
      shape(c,q=>{q.moveTo(-48,27+p.tail);q.bezierCurveTo(-58,20+p.fluke,-64,side<0?0+p.fluke:26+p.fluke,-67,side<0?-2:29);q.quadraticCurveTo(-57,36+p.fluke,-44,30+p.tail);q.closePath();},linear(c,-65,12,-45,32,d.light||'#d0f4eb',tail),'#d9efea99',.5);
      line(c,q=>{q.moveTo(-47,29+p.tail);q.quadraticCurveTo(-59,27,-65,side<0?4+p.fluke:29+p.fluke);},'#edfff78c',.5);
    }
    for(let row=0;row<3;row++)for(let i=0;i<7;i++){const x=-36+i*3.6,y=27-row*2-i*1.1+p.tail*(1-i/9);line(c,q=>q.arc(x,y,1.55,.1,2.3),row%2?'#e9fbf478':'#264d6e48',.45);}
    // Connected torso, shoulders and arms: small asynchronous gestures, no image mesh seams.
    shape(c,q=>{q.moveTo(-11,4);q.quadraticCurveTo(0,3,9,-11);q.quadraticCurveTo(18,-17,23,-10);q.quadraticCurveTo(18,-1,10,2);q.quadraticCurveTo(0,5,-4,13);q.quadraticCurveTo(-10,12,-11,4);q.closePath();},linear(c,3,-14,6,12,skin,'#dda791'),'#9d77705c',.65);
    line(c,q=>{q.moveTo(9,-8);q.quadraticCurveTo(-1,-5,-13,-4+p.arm);q.quadraticCurveTo(-24,-4+p.arm,-31,-9+p.arm);},'#c69081',3.5);
    line(c,q=>{q.moveTo(9,-9);q.quadraticCurveTo(-1,-6,-13,-5+p.arm);q.quadraticCurveTo(-24,-5+p.arm,-31,-10+p.arm);},skin,2.6);
    line(c,q=>{q.moveTo(20,-8);q.quadraticCurveTo(25,0,32,3+p.arm*.5);q.lineTo(42,5+p.arm);},skin,3.1);
    for(let i=0;i<3;i++)line(c,q=>{q.moveTo(41,5+p.arm);q.lineTo(46-i,4+i*1.2+p.arm);},skin,.65);
    // Neck and the same swept, softly pointed three-quarter face.
    line(c,q=>{q.moveTo(18,-12);q.lineTo(23,-21);},skin,5);
    oval(c,26,-23+p.head,7.2,8.6,linear(c,20,-29,32,-16,skin,'#edb7a2'),'#ba91806b',.45);
    shape(c,q=>{q.moveTo(26,-32+p.head);q.bezierCurveTo(15,-33,16,-20,17,-14);q.quadraticCurveTo(20,-18,21,-26);q.quadraticCurveTo(28,-26,32,-29);q.quadraticCurveTo(31,-33,26,-32);q.closePath();},hair,'#3d617955',.5);
    line(c,q=>{q.moveTo(24,-24+p.head);q.quadraticCurveTo(26,-25.6+p.head,28,-24+p.head);},'#49475d',.65);
    oval(c,27,-23.6+p.head,1.0,1.25,d.eye||'#4c8195');oval(c,27.3,-24+p.head,.35,.4,'#f9ffff');
    line(c,q=>{q.moveTo(30,-23+p.head);q.lineTo(31,-21+p.head);q.lineTo(29.8,-20.7+p.head);},'#bd8d80',.45);
    line(c,q=>{q.moveTo(27.5,-18.8+p.head);q.quadraticCurveTo(29,-18,30,-19+p.head);},'#ad6170',.55);
    oval(c,25,-20,1.8,.75,'#ee94a85c');
    for(const x of [12,18]){oval(c,x,-7,3.6,3.2,linear(c,x-3,-10,x+3,-4,d.bodice||'#e7c987',d.bodiceTrim||'#d7b46c'),'#a9816766',.5);for(let j=0;j<3;j++)line(c,q=>{q.moveTo(x,-4);q.lineTo(x-2+j*2,-9);},'#fff4d67d',.4);}
    line(c,q=>{q.moveTo(-10,6);q.quadraticCurveTo(-3,12,1,6);},d.waistTrim||'#e6d5a1',1.1);
    oval(c,18,-29,2.4,1.4,d.accessory==='rose'?'#ef91ac':'#efddb2');oval(c,18,-29,.9,.8,'#fff4dc');
    if(style===1||d.accessory==='rose')for(let i=0;i<5;i++){const a=i*Math.PI*2/5;oval(c,18+Math.cos(a)*2.3,-29+Math.sin(a)*2.3,1.5,1.3,d.accessory==='rose'?'#d88ca8':d.bodice);}
    if(style>=2){line(c,q=>{q.moveTo(18,-30);q.lineTo(20,-34-style*.35);q.lineTo(23,-32);q.lineTo(26,-36-style*.3);q.lineTo(29,-31);},d.bodiceTrim||'#e8d3a5',.75);}
  }finally{c.restore();}return true;
}
