import {TAU,shape,oval,line,linear,eye} from './CreatureInk.js';
export function drawSeahorse(c,s,t=0,fish=null){
 if(s.shape!=='seahorse')return false;
 const primary=fish?.isShiny?fish.shinyColors[0]:s.primaryColor||'#d5a65c',fin=fish?.isShiny?fish.shinyColors[2]:s.finColor||'#c5996d',light=s.secondaryColor||'#e7e4c1';
 const curl=Math.sin(t*.45)*1.2,flutter=Math.sin(t*2.8)*1.1,isSundial=s.id==='realm_3_sundial_seahorse',isOracle=s.id==='realm_7_visitor_2';
 c.save();try{c.lineCap='round';c.lineJoin='round';if(isOracle)c.scale(1,-1);
  if(isSundial){c.strokeStyle='#d6bd81';c.lineWidth=.7;c.beginPath();c.arc(-4,-4,17,-2.1,1.7);c.stroke();for(let i=0;i<8;i++){const a=-2+i*.5;line(c,p=>{p.moveTo(-4+Math.cos(a)*16,-4+Math.sin(a)*16);p.lineTo(-4+Math.cos(a)*19,-4+Math.sin(a)*19);},'#d6bd81',.8);}}
  // A connected prehensile curl with a tapered tip, not a separate tail loop.
  line(c,p=>{p.moveTo(-2,10);p.bezierCurveTo(-16,29,10+curl,34,11+curl,21);p.bezierCurveTo(11+curl,13,-1,16,3,23);},'#30515b',4.4);
  line(c,p=>{p.moveTo(-2,10);p.bezierCurveTo(-16,29,10+curl,34,11+curl,21);p.bezierCurveTo(11+curl,13,-1,16,3,23);},fin,2.9);
  shape(c,p=>{p.moveTo(-10,-6);p.quadraticCurveTo(-25,-10-flutter,-21,4);p.quadraticCurveTo(-20,11,-8,8);},'#c4e5d58a',fin,.7);
  for(let i=0;i<4;i++)line(c,p=>{p.moveTo(-10,-3+i*3);p.lineTo(-21,-5+i*4+flutter);},light,.45);
  // Curved chest and arched neck lead into a compact horse-like skull.
  shape(c,p=>{p.moveTo(-3,14);p.bezierCurveTo(-18,9,-16,-9,-7,-16);p.quadraticCurveTo(-1,-20,-5,-23);p.quadraticCurveTo(-7,-28,-1,-30);p.quadraticCurveTo(7,-31,10,-23);p.lineTo(21,-18);p.quadraticCurveTo(23,-17,21,-14);p.lineTo(10,-17);p.quadraticCurveTo(5,-14,3,-10);p.bezierCurveTo(10,-2,7,9,-3,14);p.closePath();},linear(c,-13,-23,9,14,light,primary),'#45616a',.8);
  // Rounded snout, visible mouth rim and cheek rather than a blocky beak.
  oval(c,21,-16,1.2,1.8,light,'#45616a',.6);oval(c,21.5,-16,.5,.85,'#38515a');
  line(c,p=>{p.moveTo(1,-28);p.quadraticCurveTo(5,-30,8,-25);},light,.9);eye(c,6,-23,2.35,'#547a83');
  line(c,p=>{p.moveTo(4,-26);p.quadraticCurveTo(7,-28,9,-25);},'#526c76',.75);
  for(let i=0;i<6;i++){const y=-8+i*3.8;line(c,p=>{p.moveTo(-10,y);p.quadraticCurveTo(-3,y+2,3,y+.5);},light,.65);}
  for(const[x,y]of[[-8,-19],[-12,-13],[-15,-5],[-14,2],[-10,10]])shape(c,p=>{p.moveTo(x,y-2);p.lineTo(x-4,y);p.lineTo(x,y+2);},fin,'#45616a',.5);
  shape(c,p=>{p.moveTo(3,-10);p.quadraticCurveTo(13,-9+flutter,12,-4);p.quadraticCurveTo(7,-3,4,-6);},'#c7e7d46e',fin,.55);
  if(isOracle){for(let i=0;i<4;i++)oval(c,-5,-9+i*5,.8,.8,'#e9e4ff');}
 }finally{c.restore();}return true;
}
