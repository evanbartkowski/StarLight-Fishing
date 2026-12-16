import { grandExhibit, inlays } from './SanctuaryInlays.js';
import { coralColony } from './ReefGarden.js';
import { drawNaturalSeabed } from './SanctuaryWater.js';
import { drawSanctuaryVista, sanctuaryVistaRevision } from './SanctuaryVistas.js';
import { drawInteractiveAquariumDecor } from './SanctuaryDecorEffects.js';
import { SANCTUARY_REALMS, SANCTUARY_DECOR, SANCTUARY_BACKGROUNDS } from '../../functions/shared/SanctuaryCatalog.js';
import { oval, line, shape, linear, TAU } from './CreatureInk.js';
const gold='#d8c28b', ink='#294757';
const rect=(c,x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h);};
const path=(c,points,color,stroke=ink)=>shape(c,q=>{points.forEach(([x,y],i)=>i?q.lineTo(x,y):q.moveTo(x,y));q.closePath();},color,stroke,.8);
const diamond=(c,x,y,s,color)=>path(c,[[x,y-s],[x+s*.5,y],[x,y+s],[x-s*.5,y]],color);
function crystal(c,x,y,s,palette){
 path(c,[[x-s*.28,y],[x-s*.38,y-s*.64],[x,y-s],[x+s*.32,y-s*.7],[x+s*.24,y]],linear(c,x-s*.3,y-s,x+s*.25,y,palette[0],palette[1]),'#e2eaf3');
 path(c,[[x,y-s],[x+s*.32,y-s*.7],[x+s*.24,y],[x,y-s*.14]],palette[1],'none');
 path(c,[[x-s*.2,y-s*.58],[x,y-s],[x+s*.06,y-s*.5]],'#ffffff55','none');
 line(c,q=>{q.moveTo(x,y-s);q.lineTo(x,y);},'#f1f5f999',.95);
 line(c,q=>{q.moveTo(x-s*.27,y-s*.62);q.lineTo(x+s*.21,y-s*.21);q.moveTo(x+s*.29,y-s*.69);q.lineTo(x-s*.18,y-s*.15);},'#f2fcff49',.55);
 oval(c,x-s*.06,y-s*.72,s*.035,s*.065,'#f5fcffbf');
}
function column(c,x,y,h,stone){
 rect(c,x-6.5,y-h,13,h,linear(c,x-6,y,x+6,y,stone,'#344f5e'));
 rect(c,x-10,y-h-1,20,5.5,linear(c,x-10,y-h-1,x+10,y-h+4,'#fef08a',gold));
 rect(c,x-8,y-h+4.5,16,3,stone);
 rect(c,x-11,y-4.5,22,5.5,linear(c,x-11,y-4,x+11,y,stone,'#243a47'));
 for(let i=-1;i<2;i++)line(c,q=>{q.moveTo(x+i*3,y-h+9);q.lineTo(x+i*3,y-7);},i===0?'#ffffff4a':'#10263450',.8);
 line(c,q=>{q.moveTo(x-5.5,y-h+7);q.lineTo(x-5.5,y-7);q.moveTo(x-9,y-3);q.lineTo(x+9,y-3);},'#f4e1bc66',.7);
 for(let j=18;j<h-12;j+=19)line(c,q=>{q.moveTo(x-6,y-j);q.lineTo(x+6,y-j);},'#20394b50',.6);
}
function arch(c,x,y,w,h,stone){
 shape(c,q=>{q.moveTo(x-w/2,y);q.lineTo(x-w/2,y-h*.6);q.bezierCurveTo(x-w/2,y-h*1.15,x+w/2,y-h*1.15,x+w/2,y-h*.6);q.lineTo(x+w/2,y);q.lineTo(x+w/2-11,y);q.lineTo(x+w/2-11,y-h*.6);q.bezierCurveTo(x+w*.25,y-h*.88,x-w*.25,y-h*.88,x-w/2+11,y-h*.6);q.lineTo(x-w/2+11,y);q.closePath();},linear(c,x-w/2,y-h,x+w/2,y,stone,'#344f5e'),ink,1.1);
 shape(c,q=>{q.moveTo(x-w/2+3,y-h*.59);q.bezierCurveTo(x-w/2+3,y-h*1.08,x+w/2-3,y-h*1.08,x+w/2-3,y-h*.59);},null,'#fef3c740',1.1);
 for(let i=0;i<7;i++){const a=Math.PI+i*Math.PI/6;line(c,q=>{q.moveTo(x+Math.cos(a)*w*.5,y-h*.6+Math.sin(a)*h*.4);q.lineTo(x+Math.cos(a)*(w*.5-11),y-h*.6+Math.sin(a)*(h*.4-11));},'#2e4352',1);}
}
function lantern(c,x,y,s,color){
 line(c,q=>{q.moveTo(x,y-s*1.8);q.quadraticCurveTo(x+s*.5,y-s*2,x+s*.5,y-s*1.5);},gold,1.2);
 oval(c,x,y-s*.5,s*.78,s*1.2,`${color}38`);
 rect(c,x-s*.42,y-s*1.3,s*.84,s*1.5,linear(c,x-s*.4,y-s*1.2,x+s*.4,y+s*.2,'#fffbeb',color));
 rect(c,x-s*.52,y-s*1.45,s*1.04,s*.24,gold);
 rect(c,x-s*.52,y+s*.08,s*1.04,s*.24,gold);
 line(c,q=>{q.moveTo(x,y-s*1.2);q.lineTo(x,y);},'#fff8e1',1.6);
}
function plant(c,x,y,h,color,variant,t){
 const sway=Math.sin(t+variant)*h*.065;
 line(c,q=>{q.moveTo(x,y);q.bezierCurveTo(x-6,y-h*.3,x+sway,y-h*.7,x+sway*.8,y-h);},color,3.2);
 for(let i=1;i<7;i++){const yy=y-h*i/7,xx=x+sway*i/7,dir=i%2?1:-1;
  shape(c,q=>{q.moveTo(xx,yy+5);q.quadraticCurveTo(xx+dir*h*.28,yy-2,xx+dir*h*.19,yy-h*.16);q.quadraticCurveTo(xx+dir*h*.03,yy-h*.16,xx,yy+5);},linear(c,xx,yy,xx+dir*h*.2,yy-h*.16,color,'#b8d9b5'),'#d8f5ea55',.55);
  line(c,q=>{q.moveTo(xx,yy+3);q.quadraticCurveTo(xx+dir*h*.1,yy-1,xx+dir*h*.19,yy-h*.16);},'#143d4945',.55);
 }
}
function castle(c,kind,stone,palette,t){
 const towers=kind==='palace'?5:kind==='eternity_castle'?6:kind==='fortress'?4:3;
 rect(c,-48,-40,96,40,linear(c,0,-40,0,0,stone,'#243e4c'));
 rect(c,-50,-42,100,4,gold);
 for(let i=0;i<towers;i++){const x=(i-(towers-1)/2)*22,h=52+(i%2?16:0)+(i===Math.floor(towers/2)?22:0);
  rect(c,x-9.5,-h,19,h,linear(c,x-9,-h,x+9,0,stone,'#355363'));
  if(kind==='fortress'){rect(c,x-12,-h,24,7,stone);for(let k=0;k<3;k++)rect(c,x-12+k*9,-h-5,5,6,stone);}
  else{path(c,[[x-13.5,-h],[x,-h-21],[x+13.5,-h]],linear(c,x-10,-h-20,x+10,-h,palette[0],palette[1]),'#fef3c770');diamond(c,x,-h-22,2.4,gold);}
  for(let j=15;j<h-8;j+=16){rect(c,x-3.2,-j,6.4,8.5,'#142f3e');rect(c,x-2.2,-j+1,4.4,5.5,`${palette[0]}cc`);}
  line(c,q=>{q.moveTo(x-8.5,-h+3);q.lineTo(x-8.5,-4);},'#f0e9d55c',.8);
  for(let j=9;j<h-8;j+=14)line(c,q=>{q.moveTo(x-8,-j);q.lineTo(x+8,-j);},'#172d3b44',.55);
 }
 arch(c,0,0,28,34,gold);rect(c,-9,-24,18,24,'#122736');for(let i=-2;i<3;i++)oval(c,i*22,-4,4.2,2.2,palette[0]);
}
const decorSprites=new Map(),staticArt=new Set(['castle','palace','fortress','eternity_castle','arch','rock_arch','gate','shipwreck','steps','stairs','geode','bell','relic_exhibit']);
export function drawSanctuaryDecor(c,item,t=0,night=0){
 if(typeof document==='undefined'||!staticArt.has(item.art))return drawSanctuaryDecorNative(c,item,t,night);
 const key=item.id||`${item.realm}:${item.art}:${item.variant}`;let sprite=decorSprites.get(key);
 if(!sprite){
  const ratio=Math.min(2,384/Math.max(item.width||120,item.height||130)),pad=16;
  const canvas=document.createElement('canvas');canvas.width=Math.ceil(((item.width||120)+pad*2)*ratio);canvas.height=Math.ceil(((item.height||130)+pad*2)*ratio);
  const p=canvas.getContext('2d');p.scale(ratio,ratio);p.translate(canvas.width/(2*ratio),canvas.height/ratio-pad);drawSanctuaryDecorNative(p,item,0,0);
  sprite={canvas,ratio,pad};if(decorSprites.size>=96)decorSprites.delete(decorSprites.keys().next().value);decorSprites.set(key,sprite);
 }
 c.drawImage(sprite.canvas,-sprite.canvas.width/(sprite.ratio*2),-sprite.canvas.height/sprite.ratio+sprite.pad,sprite.canvas.width/sprite.ratio,sprite.canvas.height/sprite.ratio);
}
export function drawSanctuaryDecorNative(c,item,t=0,night=0){

 const r=SANCTUARY_REALMS[item.realm]||SANCTUARY_REALMS[1],p=r.colors,s=r.stone,art=item.art;
 if(drawInteractiveAquariumDecor(c,item,t,night)){inlays(c,item,r,t);return;}
 c.save();c.lineCap='round';c.lineJoin='round';
 if(item.animation!=='none'){c.translate(0,Math.sin(t*.7+item.variant)*1.8);}
 oval(c,0,3,item.width*.35,5,'#112d4140');
 switch(art){
 case 'tidal_cathedral':case 'solar_garden':case 'epoch_engine':grandExhibit(c,art,p,t);break;
 case 'shipwreck':path(c,[[-48,-30],[45,-21],[31,-2],[-29,0]],linear(c,-45,-30,40,0,'#9a7b5c','#473a31'));rect(c,-30,-4,62,4,'#382c25');for(let i=-3;i<4;i++)line(c,q=>{q.moveTo(i*10,-24);q.lineTo(i*8,-3);},'#d6b384',1.2);oval(c,-12,-13,4.2,4.2,'#1e293b',gold,1.2);oval(c,14,-11,4.2,4.2,'#1e293b',gold,1.2);line(c,q=>{q.moveTo(-3,-12);q.lineTo(2,-98);},s,4.2);path(c,[[2,-93],[27,-61],[1,-65]],linear(c,2,-92,26,-61,'#f1f5f9','#94a3b8'));line(c,q=>{q.moveTo(2,-92);q.lineTo(-26,-25);q.moveTo(2,-92);q.lineTo(34,-22);},gold,.9);plant(c,-29,-6,32,r.plant,1,t);break;
 case 'grass':case 'ribbon':case 'cloudgrass':case 'time_kelp':
  for(let i=0;i<7;i++){c.save();c.translate((i-3)*8,0);if(art==='ribbon')c.scale(.65,1.2);plant(c,0,0,40+(i*23)%55,art==='time_kelp'?p[i%3]:r.plant,i,t);if(art==='cloudgrass')oval(c,Math.sin(t+i)*3,-55-(i%3)*8,5,9,p[1]);if(art==='time_kelp')diamond(c,0,-35-i*5,4,p[2]);c.restore();}break;
 case 'fan':case 'feather':case 'antler':
  coralColony(c,art==='fan'?'sea_fan':art==='feather'?'anemone':'staghorn',p[1],p[0],t);break;
 case 'clam':case 'nursery':
  oval(c,0,-6,36,12,s,ink);shape(c,q=>{q.moveTo(-36,-8);q.bezierCurveTo(-45,-65-Math.sin(t)*4,45,-65-Math.sin(t)*4,36,-8);q.closePath();},p[2],ink,1);for(let i=-3;i<4;i++)line(c,q=>{q.moveTo(0,-8);q.lineTo(i*9,-40+Math.abs(i)*4);},'#fff4d270',1);oval(c,0,-12,30,8,'#dec2c8');oval(c,0,-22,art==='nursery'?9:13,art==='nursery'?12:13,linear(c,-8,-35,12,-10,'#fff7e3',p[0]),'#f2e1b4');if(art==='nursery')for(let i=-1;i<2;i++)oval(c,i*13,-16,4,5,'#e7dfb6');break;
 case 'arch':case 'rock_arch':case 'gate':arch(c,0,0,80,90,s);if(art==='gate')for(let i=-3;i<4;i++)diamond(c,i*10,-80+Math.abs(i)*4,3,p[1]);if(art==='rock_arch')for(let i=-2;i<3;i++)line(c,q=>{q.moveTo(i*15-5,-75+Math.abs(i)*10);q.lineTo(i*15,-63+Math.abs(i)*10);},p[0],2);break;
 case 'castle':case 'palace':case 'fortress':case 'eternity_castle':castle(c,art,s,p,t);break;
 case 'tree':case 'willow':case 'memory_tree':case 'eternal_garden':
  line(c,q=>{q.moveTo(0,0);q.bezierCurveTo(16,-30,-22,-58,3,-91);},s,9);for(let i=0;i<9;i++){const x=(i-4)*11,y=-65-Math.sin(i*1.4)*20;line(c,q=>{q.moveTo(0,-40);q.quadraticCurveTo(x*.7,-80,x,y);},s,3);if(art==='tree')oval(c,x,y,18,9,r.plant);else{for(let j=0;j<4;j++){const end=y+25+j*7;line(c,q=>{q.moveTo(x+j*2,y);q.quadraticCurveTo(x-5+Math.sin(t+i)*3,end,x+j*3,end+12);},p[j%3],1);diamond(c,x+j*3,end+12,art==='memory_tree'?3:2,p[1]);}}}if(art==='eternal_garden')for(let i=-2;i<3;i++)oval(c,i*22,-8,12,5,p[i%2===0?1:2]);break;
 case 'steps':case 'stairs':for(let i=0;i<5;i++){const x=(i-2)*15,y=-i*8;rect(c,x-22,y-7,44,8,s);line(c,q=>{q.moveTo(x-22,y-7);q.lineTo(x+22,y-7);},p[1],2);if(art==='steps')oval(c,x,y-9,12,4,p[2]);}break;
 case 'pavilion':case 'observatory':case 'pagoda':
  for(let row=0;row<(art==='pagoda'?3:1);row++){const yy=-row*24;for(const x of [-32,32])column(c,x,yy,44,s);path(c,[[-48,yy-44],[0,yy-68],[48,yy-44],[30,yy-38],[-30,yy-38]],p[2]);line(c,q=>{q.moveTo(-48,yy-44);q.quadraticCurveTo(0,yy-32,48,yy-44);},gold,2);}if(art==='observatory'){oval(c,0,-67,25,18,s);line(c,q=>{q.moveTo(-20,-80);q.lineTo(15,-99);},gold,7);}else lantern(c,0,-12,8,p[0]);break;
 case 'mushroom':for(let i=-2;i<3;i++){const h=25+(i+3)%3*13,x=i*17;line(c,q=>{q.moveTo(x,0);q.quadraticCurveTo(x+5,-h*.5,x,-h);},s,3);oval(c,x,-h,15,7,p[(i+3)%3],ink);for(let j=-1;j<2;j++)oval(c,x+j*7,-h-2,1.5,1,p[0]);}break;
 case 'sponge':case 'siphon':
  for(let i=-2;i<3;i++){const x=i*16,h=38+(i+2)%3*18;shape(c,q=>{q.moveTo(x-7,0);q.bezierCurveTo(x-12,-h*.3,x-14,-h,x-10,-h);q.lineTo(x+10,-h);q.bezierCurveTo(x+14,-h,x+8,-h*.3,x+7,0);q.closePath();},p[(i+3)%3],ink);oval(c,x,-h,10,4,'#31546e',p[0]);for(let j=1;j<6;j++)oval(c,x+(j%2)*4-2,-j*h/7,1.5,2,'#fff3df88');if(art==='siphon'){line(c,q=>{q.moveTo(x-3,-h);q.bezierCurveTo(x-20,-h-20,x+20,-h-30,x,-h-40);},p[0],1);}}break;
 case 'geode':path(c,[[-36,0],[-43,-38],[-21,-76],[15,-87],[39,-48],[33,0]],s);oval(c,0,-38,26,35,'#29374f',gold);for(let i=0;i<7;i++)crystal(c,(i-3)*6,-12,(i%3+1)*15,p);break;
 case 'lantern':case 'quest_lantern':case 'koi_lantern':lantern(c,0,-10,22,p[0]);if(art==='quest_lantern')diamond(c,0,-27,7,p[1]);if(art==='koi_lantern'){oval(c,0,-28,9,4,'#fff5df');path(c,[[-8,-28],[-17,-33],[-17,-23]],p[2]);}break;
 case 'portal':case 'stargate':case 'chrono_portal':
  oval(c,0,-55,35,49,'#23465b70',s,6);oval(c,0,-55,29,43,`${p[0]}25`,p[0],1.6);for(let i=0;i<12;i++){const a=i*TAU/12+t*.1;diamond(c,Math.cos(a)*35,-55+Math.sin(a)*49,3,p[i%3]);}for(let i=0;i<3;i++)oval(c,0,-55,10+i*7,15+i*9,null,`${p[i]}80`,1);if(art==='stargate'){column(c,-45,0,105,s);column(c,45,0,105,s);}if(art==='chrono_portal')for(let i=0;i<4;i++)diamond(c,Math.sin(i*2+t)*18,-40-i*13,3,gold);break;
 case 'bell':oval(c,0,-43,35,45,linear(c,-35,0,35,0,'#998661','#445d67'),ink);rect(c,-37,-18,74,17,s);oval(c,0,-44,15,18,'#25485b',gold,3);line(c,q=>{q.moveTo(0,-89);q.lineTo(0,-108);},gold,3);plant(c,28,0,52,r.plant,2,t);break;
 case 'meteor':for(let i=-2;i<3;i++){path(c,[[i*19-13,0],[i*19-15,-18-i*3],[i*19,-31-i*4],[i*19+12,-17],[i*19+10,0]],s);diamond(c,i*19,-20,4,p[1]);}break;
 case 'fern':for(let i=-2;i<3;i++){c.save();c.translate(i*9,0);c.rotate(i*.22);plant(c,0,0,72-Math.abs(i)*10,r.plant,i,t);for(let j=1;j<6;j++)diamond(c,(j%2?1:-1)*j*2,-j*11,2,p[1]);c.restore();}break;
 case 'planet':case 'orrery':case 'eclipse':
  if(art==='orrery'){rect(c,-24,-4,48,5,s);column(c,0,-5,25,s);}const cy=art==='orrery'?-62:-52;oval(c,0,cy,27,27,linear(c,-20,cy-20,20,cy+20,p[0],'#344d6b'),gold);c.save();c.translate(0,cy);c.rotate(-.35);oval(c,0,0,45,11,null,p[1],3);if(art==='orrery')for(let i=0;i<3;i++){c.rotate(.6);oval(c,0,0,43,17,null,gold,.8);oval(c,Math.cos(t*.3+i)*42,Math.sin(t*.3+i)*17,4,4,p[i]);}c.restore();if(art==='eclipse')oval(c,10,cy-4,23,23,'#27314b');break;
 case 'shrine':case 'crown_shrine':case 'pearl_throne':
  rect(c,-40,-6,80,8,s);column(c,-31,-6,70,s);column(c,31,-6,70,s);path(c,[[-44,-76],[0,-93],[44,-76]],s);if(art==='shrine'){oval(c,0,-47,20,20,p[1]);oval(c,9,-52,17,17,'#375674');}else if(art==='crown_shrine')path(c,[[-20,-30],[-25,-53],[-8,-43],[0,-61],[8,-43],[25,-53],[20,-30]],gold);else{rect(c,-20,-35,40,30,p[2]);oval(c,0,-42,20,23,p[0],gold,2);rect(c,-26,-20,52,7,gold);}break;
 case 'waterfall':case 'floating_fall':case 'fountain':
  for(let i=0;i<3;i++){const y=-i*24,w=40-i*9;oval(c,0,y,w,8,s,gold);for(let j=-3;j<4;j++)line(c,q=>{q.moveTo(j*5,y-24);q.lineTo(j*6+Math.sin(t*2+j)*2,y);},`${p[0]}aa`,1.5);}if(art==='floating_fall'){oval(c,0,-80,32,8,s);for(let i=-2;i<3;i++)diamond(c,i*12,-86,7,p[2]);}if(art==='fountain')crystal(c,0,-60,35,p);break;
 case 'columns':column(c,-28,0,80,s);column(c,3,0,105,s);column(c,32,0,62,s);rect(c,-40,-86,45,6,s);break;
 case 'statue':oval(c,0,-66,13,17,s,ink);path(c,[[-13,-53],[13,-53],[27,-10],[-25,-10]],s);rect(c,-27,-10,54,11,s);line(c,q=>{q.moveTo(-4,-50);q.lineTo(14,-15);},gold,2);path(c,[[-14,-78],[-18,-89],[-4,-85],[0,-95],[8,-83],[17,-89],[13,-78]],gold);break;
 case 'amphora':for(let i=-1;i<2;i++){c.save();c.translate(i*26,0);c.rotate(i*.15);oval(c,0,-25,15.5,22.5,linear(c,-14,-44,14,-6,'#f3d5b5',p[(i+3)%3]),ink);line(c,q=>{q.moveTo(-13,-24);q.lineTo(13,-24);q.moveTo(-11,-17);q.lineTo(11,-17);},gold,1.2);rect(c,-6.5,-54,13,16,s);oval(c,0,-54,9.5,3.2,s,gold);oval(c,-16,-33,8,10,null,gold,2);plant(c,0,-54,26,r.plant,i,t);c.restore();}break;
 case 'clock':case 'hourglass':
  if(art==='clock'){column(c,0,0,25,s);oval(c,0,-55,30,30,s,gold,3);for(let i=0;i<12;i++)diamond(c,Math.sin(i*TAU/12)*24,-55-Math.cos(i*TAU/12)*24,2,p[0]);line(c,q=>{q.moveTo(0,-55);q.lineTo(Math.sin(t*.05)*20,-55-Math.cos(t*.05)*20);q.moveTo(0,-55);q.lineTo(-12,-62);},gold,2);}else{rect(c,-32,-85,64,7,s);rect(c,-32,-5,64,7,s);for(const x of [-26,26])column(c,x,-5,73,s);path(c,[[-21,-75],[21,-75],[4,-44],[21,-12],[-21,-12],[-4,-44]],`${p[0]}80`,gold);path(c,[[-16,-16],[0,-39],[16,-16]],p[1]);line(c,q=>{q.moveTo(0,-52);q.lineTo(0,-29);},p[1],1);}break;
 case 'lanterns':case 'visitor_lights':for(let i=-1;i<2;i++){const y=-55-(i+2)%2*25+Math.sin(t+i)*3;lantern(c,i*27,y,12,p[(i+3)%3]);line(c,q=>{q.moveTo(i*27,y+4);q.quadraticCurveTo(i*27+8,y+25,i*27,y+36);},p[2],1);}break;
 case 'windmill':rect(c,-12,-65,24,65,s);path(c,[[-20,-65],[0,-84],[20,-65]],p[2]);c.save();c.translate(0,-54);c.rotate(t*.25);for(let i=0;i<4;i++){c.rotate(Math.PI/2);path(c,[[0,0],[7,-8],[14,-38],[2,-40]],p[i%3]);}c.restore();oval(c,0,-54,4,4,gold);break;
 case 'prism':case 'crystals':case 'gene_prism':for(let i=-2;i<3;i++)crystal(c,i*15,0,art==='prism'?75-Math.abs(i)*20:35+(i+3)%3*20,art==='gene_prism'?['#b2dce1','#d2afd5','#f1d495']:p);break;
 case 'harp':line(c,q=>{q.moveTo(-25,0);q.bezierCurveTo(-44,-90,40,-115,32,-14);q.lineTo(-25,0);},gold,6);for(let i=0;i<8;i++)line(c,q=>{q.moveTo(-23+i*7,-61-Math.sin(i/8*Math.PI)*18);q.lineTo(-23+i*7,-i*2);},p[0],.9);break;
 case 'spires':case 'vent':case 'gravity':for(let i=-2;i<3;i++){const x=i*16,y=art==='gravity'?-10-(i+2)%3*17:0,h=30+(i+2)%3*22;path(c,[[x-12,y],[x-10,y-h],[x+3,y-h-7],[x+12,y]],s);line(c,q=>{q.moveTo(x+3,y-h-7);q.lineTo(x+2,y);},p[0],1);if(art==='vent')for(let j=0;j<5;j++)oval(c,x+Math.sin(j+t)*4,y-h-j*9-((t*8)%9),4+j*.8,4+j*.8,`${p[0]}35`);}break;
 case 'chest':case 'treasure_chest':rect(c,-34,-30,68,30,linear(c,-34,-30,34,0,'#92633f','#4a2e19'));path(c,[[-36,-30],[-36,-46],[28,-54],[36,-32]],linear(c,-30,-54,30,-30,p[0],p[1]),gold);for(const x of [-24,24])rect(c,x,-46,5.5,46,gold);rect(c,-5,-32,10,14,gold);oval(c,0,-25,2,2,'#1e293b');for(let i=-2;i<3;i++)oval(c,i*9.5,-33-Math.abs(Math.sin(t*.5+i))*8,5.5,3.2,'#fef08a',gold,.7);break;
 case 'serpent':line(c,q=>{q.moveTo(-35,-4);q.bezierCurveTo(45,-2,35,-57,-5,-58);q.bezierCurveTo(-42,-58,-10,-101,20,-83);},s,15);oval(c,21,-81,13,9,s,ink);oval(c,27,-84,2,2,p[0]);for(let i=0;i<7;i++)diamond(c,Math.sin(i)*21,-12-i*10,4,gold);break;
 case 'lotus_garden':for(let i=-2;i<3;i++){const x=i*20,y=-7-(i%2)*10;oval(c,x,y,18,5,r.plant);for(let j=-2;j<3;j++){c.save();c.translate(x,y);c.rotate(j*.3);oval(c,0,-9,5,13,p[(j+3)%3]);c.restore();}oval(c,x,y-3,5,3,gold);}break;
 case 'pearl_altar':rect(c,-38,-10,76,10,s);column(c,-26,-10,44,s);column(c,26,-10,44,s);oval(c,0,-58,28,12,s,gold,2);oval(c,0,-72,14,14,linear(c,-8,-80,8,-64,'#fffbeb','#67e8f9'),gold,1.5);for(let i=-1;i<2;i++)diamond(c,i*18,-26,5,p[1]);break;
 case 'maw_blossom':rect(c,-26,-8,52,8,s);line(c,q=>{q.moveTo(0,-8);q.bezierCurveTo(-18,-36,16,-56,0,-78);},'#15803d',5);oval(c,0,-82,22,12,p[0],gold,2);oval(c,0,-78,12,8,'#fde047');for(let i=-2;i<=2;i++)path(c,[[i*7,-82],[i*7+3,-92],[i*7+6,-82]],'#fef2f2');break;
 case 'prism_monolith':path(c,[[-22,0],[-18,-62],[0,-96],[18,-62],[22,0]],linear(c,-18,-90,18,0,p[0],p[1]),gold);for(let i=-1;i<=1;i++)crystal(c,i*18,0,34+Math.abs(i)*8,p);diamond(c,0,-66,9,'#ffffff99');break;
 case 'sovereign_clam':oval(c,0,-10,44,14,'#334155',gold,2);oval(c,0,-24,38,18,p[1],gold,2);oval(c,0,-38,24,14,p[0],ink,1.5);oval(c,0,-24,11,11,'#fff7ed','#fde047',2);diamond(c,0,-52,6,'#facc15');break;
 case 'fossil_exhibit':{
  rect(c,-36,-10,72,10,'#3a4252');rect(c,-30,-14,60,5,gold);column(c,0,-14,22,s);
  const fk=item.fossilKind||'ribcage',bone='#efe6cf',dk='#8c7f67';
  if(fk==='jaw'){path(c,[[-28,-52],[-4,-36],[28,-56],[22,-40],[-2,-25],[-24,-40]],bone,dk);for(let i=-20;i<=20;i+=8)path(c,[[i-2.5,-44],[i,-55],[i+2.5,-44]],'#fffdf5',dk);}
  else if(fk==='armor'||fk==='skull'){path(c,[[-28,-46],[-16,-78],[14,-82],[30,-56],[18,-36],[-12,-34]],bone,dk);oval(c,8,-62,6,6,'#1e293b',dk);for(let i=-8;i<=12;i+=7)path(c,[[i,-40],[i+3,-32],[i+6,-40]],'#fffaf0',dk);}
  else if(fk==='plesiosaur'||fk==='ribcage'){line(c,q=>{q.moveTo(-26,-44);q.bezierCurveTo(-10,-62,10,-48,26,-78);},bone,5);for(let x=-18;x<=10;x+=7)line(c,q=>{q.moveTo(x,-52);q.quadraticCurveTo(x-5,-64,x+2,-70);},bone,2.4);oval(c,27,-79,8,5,bone,dk);}
  else if(fk==='ammonite'||fk==='trilobite'){oval(c,0,-60,24,22,fk==='ammonite'?'#c6974b':bone,dk,2);line(c,q=>{q.moveTo(12,-56);q.bezierCurveTo(18,-76,-14,-80,-12,-58);q.bezierCurveTo(-10,-42,10,-46,5,-59);},gold,2.2);}
  else if(fk==='crab_carapace'||fk==='turtle_shell'){oval(c,0,-58,24,20,bone,dk,2);path(c,[[-10,-66],[10,-66],[15,-56],[10,-46],[-10,-46],[-15,-56]],'#d5c9ab',dk);}
  else{line(c,q=>{q.moveTo(-24,-44);q.quadraticCurveTo(0,-72,24,-54);},bone,4);for(let i=-16;i<=16;i+=8)oval(c,i,-56-Math.abs(i)*.2,4,9,bone,dk);}
  break;
 }
 case 'relic_exhibit':{
  rect(c,-32,-10,64,10,'#5b341a');rect(c,-26,-16,52,6,'#92400e');oval(c,0,-20,24,6,'#b91c1c',gold,1.2);
  const rk=item.relicKind||'compass';
  c.save();c.translate(0,-54);
  if(rk==='helmet'){oval(c,0,2,20,19,'#b45309',gold,2);oval(c,-1,1,9,8,'#bae6fd','#fbbf24',2);line(c,q=>{q.moveTo(-9,1);q.lineTo(7,1);q.moveTo(-1,-7);q.lineTo(-1,9);},'#92400e',1.5);}
  else if(rk==='teapot'){oval(c,0,4,17,13,'#f8fafc','#3b82f6',2);oval(c,0,-9,9,3,'#f8fafc','#3b82f6',1.2);line(c,q=>{q.moveTo(15,0);q.lineTo(23,-6);},'#3b82f6',3);}
  else if(rk==='harp'){line(c,q=>{q.moveTo(-16,18);q.quadraticCurveTo(-18,-12,-4,-22);q.quadraticCurveTo(6,-10,18,-14);q.lineTo(12,18);},gold,4);for(let i=-8;i<=8;i+=4)line(c,q=>{q.moveTo(i,-12);q.lineTo(i,16);},'#7dd3fc',1);}
  else if(rk==='tablet'||rk==='star_map'||rk==='testament'){rect(c,-17,-20,34,40,rk==='star_map'?'#e7d7ad':'#334155');rect(c,-17,-20,34,40,'none',gold);line(c,q=>{q.moveTo(-9,-8);q.lineTo(9,-8);q.moveTo(-9,0);q.lineTo(6,0);q.moveTo(-9,8);q.lineTo(10,8);},gold,1.5);}
  else if(rk==='spyglass'){c.save();c.rotate(-.35);rect(c,-24,-5,48,10,'#b45309');rect(c,6,-4,18,8,gold);c.restore();}
  else{oval(c,0,0,20,20,'#d97706',gold,2);oval(c,0,0,14,14,'#16344b','#fef08a',1.4);diamond(c,0,0,8,'#fde047');}
  c.restore();
  break;
 }
 default:throw Error(`Missing sanctuary decoration artwork: ${art}`);
 }
 if(item.source==='shop'&&!['tidal_cathedral','solar_garden','epoch_engine'].includes(art))inlays(c,item,r,t);
 c.restore();
}
export function drawSanctuaryBackground(c,bg,w,h,tier=1){
 const [top,bottom,sand]=bg.colors;rect(c,0,0,w,h,linear(c,0,0,0,h,top,bottom));
 const painted=drawSanctuaryVista(c,bg,w,h);
 const realm=SANCTUARY_REALMS[bg.realm],art=bg.art;
 for(let layer=0;layer<(painted?0:3);layer++){
  c.save();c.globalAlpha=.12+layer*.09;
  shape(c,q=>{q.moveTo(0,h);q.lineTo(-w*.1,h*.77);for(let i=0;i<=20;i++){const x=i*w/20,y=h*(.855+layer*.035)+Math.sin(i*.55+bg.realm+layer)*h*.035;q.quadraticCurveTo(x,y,x+w/40,y);}q.lineTo(w,h);q.closePath();},layer===2?sand:realm.stone);c.restore();
 }
 // Each vista has a different authored landmark composition, beyond its palette.
 const motifs={lagoon:[['arch',.15,.83,.8],['grass',.9,.86,1.2]],coral:[['fan',.14,.8,1.6],['fan',.9,.83,2],['fan',.45,.74,.7]],cove:[['rock_arch',.18,.65,2.4],['clam',.8,.87,1.6]],kelp:[['ribbon',.1,.9,2.4],['ribbon',.82,.86,2.9]],grotto:[['geode',.12,.76,2],['spires',.9,.83,3]],sponges:[['sponge',.1,.84,2.2],['sponge',.83,.8,2.8]],crater:[['meteor',.5,.8,3.3],['fern',.15,.9,2]],moons:[['planet',.26,.48,1.8],['eclipse',.8,.45,1.2]],observatory:[['observatory',.76,.75,2.6]],hall:[['columns',.16,.86,3],['columns',.85,.86,3]],aqueduct:[['arch',.18,.63,2.7],['arch',.5,.63,2.7],['arch',.82,.63,2.7]],royal:[['palace',.5,.77,3.5],['tree',.12,.87,2]],roots:[['willow',.15,.5,2],['willow',.84,.46,2.5]],terraces:[['floating_fall',.2,.59,2.2],['waterfall',.8,.82,2.4]],cloud_palace:[['pagoda',.68,.66,3.2],['lanterns',.18,.5,1.5]],basalt:[['spires',.1,.84,3.8],['crystals',.85,.87,2.6]],springs:[['vent',.2,.85,2.7],['fountain',.78,.8,2.4]],lava_hall:[['fortress',.5,.75,3.5],['rock_arch',.1,.9,2]],starfield:[['orrery',.8,.66,1.8],['memory_tree',.1,.8,2]],time_ruins:[['hourglass',.76,.77,2.5],['clock',.2,.78,2]],horizon:[['eclipse',.5,.45,2.4],['gravity',.14,.7,1.6],['gravity',.87,.75,2]]};
 Object.assign(motifs,{forgotten_stars:[['rock_arch',.1,.7,3.8],['mushroom',.22,.9,1.9],['crystals',.82,.93,2.6],['shrine',.7,.79,2.1]],glasshouse:[['arch',.18,.78,2.6],['pavilion',.79,.82,2.2],['grass',.05,.91,3]],blue_grotto:[['rock_arch',.18,.72,3.2],['geode',.85,.8,1.8],['sponge',.08,.92,1.6]],moon_garden:[['shrine',.8,.78,2.1],['willow',.18,.82,2.3],['planet',.56,.4,.9]],pearl_court:[['palace',.66,.79,2.8],['columns',.14,.83,2.3],['amphora',.84,.9,1]],lotus_pool:[['pagoda',.82,.77,2.1],['lotus_garden',.22,.87,2.5],['willow',.08,.75,1.9]],ember_reef:[['rock_arch',.8,.8,2.7],['vent',.1,.9,2],['antler',.35,.9,1.7]],starlit_vault:[['stargate',.74,.7,2],['orrery',.15,.75,1.7],['crystals',.15,.93,1.6]]});
 Object.assign(motifs,{reef_sunbeams:[['fan',.06,.96,2],['grass',.94,.92,2]],jelly_garden:[['jelly_lamp',.12,.62,3],['sponge',.92,.94,2]],moon_conservatory:[['moon_lantern',.84,.48,2.2],['crystals',.12,.95,2]],golden_tides:[['statue',.12,.92,2],['amphora',.87,.91,2]],wish_falls:[['floating_fall',.84,.56,3],['lotus_garden',.12,.94,2]],ember_cathedral:[['volcano',.12,.94,2],['spires',.9,.93,3]],orbital_observatory:[['ufo',.88,.48,1.6],['orrery',.14,.89,1.2]],aurora:[['moon_lantern',.18,.58,2],['crystals',.9,.94,3]],cavern_sanctum:[['rock_arch',.14,.74,3.4],['prism_monolith',.82,.88,2.4],['pearl_altar',.5,.9,1.9]]});
 for(const [motif,x,y,scale]of (motifs[art]||motifs.lagoon)){c.save();c.globalAlpha=painted?.12:.22;c.translate(x*w,y*h);c.scale(scale*w/1100,scale*w/1100);drawSanctuaryDecor(c,{art:motif,realm:bg.realm,width:120,variant:1,animation:'none'},0,0);c.restore();}
 shape(c,q=>{q.moveTo(0,h);q.lineTo(0,h*.91);q.bezierCurveTo(w*.3,h*.85,w*.65,h*.98,w,h*.88);q.lineTo(w,h);q.closePath();},linear(c,0,h*.85,0,h,painted?sand+'00':sand,painted?'#142b3c55':'#40566b'));
 drawNaturalSeabed(c,bg,w,h);
 // Real expansions build progressively deeper stonework, colonnades and inlays.
 const border=painted?(tier>=4?2.5:1.5):3+tier*2;c.strokeStyle=tier>=4?gold:'#a5c9cb60';c.lineWidth=border;c.strokeRect(border/2,border/2,w-border,h-border);
 if(tier>=2&&!painted)for(const x of [20,w-20]){c.save();c.globalAlpha=.48;column(c,x,h*.94,h*.62,realm.stone);c.restore();}
 if(tier>=3){c.strokeStyle='#d4d4bc40';c.lineWidth=1;c.strokeRect(14,14,w-28,h-28);}
 if(tier>=4&&!painted)for(const x of [w*.17,w*.83]){c.save();c.globalAlpha=.25;arch(c,x,h*.88,w*.24,h*.68,realm.stone);c.restore();}
 if(tier>=5)for(const x of [34,w-34]){c.save();c.translate(x,h*.3);c.scale(1.4,1.4);lantern(c,0,0,9,realm.colors[0]);c.restore();}
 if(tier>=6)for(let i=1;i<8;i++)diamond(c,w*i/8,18,4,realm.colors[i%3]);
}
const previewCache=new Map();
const framing={bubbler:1.4,volcano:1.04,ufo:1.32,rocket:1.09,submarine:1.4,moon_lantern:1.08,
 jelly_lamp:1.02,diving_bell:1.42,comet:1,constellation:1,fan:1.42,antler:1.34,waterfall:1.42,
 fountain:1.38,floating_fall:1.4,lantern:1.72,clam:1.7,chest:1.75,steps:1.75,stairs:1.75,amphora:1.65,meteor:1.8,
 mushroom:1.65,shipwreck:1.3,feather:1.65,tree:1.06,memory_tree:1.06,willow:1.06,portal:1.1,chrono_portal:1.1,stargate:1.1};
export function sanctuaryPreview(item,background=false){
 const key=item.id+':'+(background?sanctuaryVistaRevision():0);
 if(!previewCache.has(key)){
  const canvas=document.createElement('canvas');canvas.width=480;canvas.height=288;
  const c=canvas.getContext('2d');c.scale(2,2);
  if(background)drawSanctuaryBackground(c,item,240,144,1);
  else{
   const realm=SANCTUARY_REALMS[item.realm];
   rect(c,0,0,240,144,linear(c,0,0,0,144,'#285570','#07172a'));
   const light=c.createRadialGradient(120,74,0,120,74,117);
   light.addColorStop(0,realm.colors[0]+'66');light.addColorStop(1,'#ffffff00');
   rect(c,0,0,240,144,light);
   for(let i=0;i<4;i++){
    const x=i*63;
    path(c,[[x,0],[x+17,0],[x+68,137],[x+28,137]],linear(c,0,0,0,132,'#e8fcff19','#ffffff00'),null);
   }
   for(let i=1;i<30;i++)oval(c,i*71%239,i*37%128,1,1,'#d9fff882');
   oval(c,120,141,144,18,'#0f243a');oval(c,120,131,73,9,'#060f2088');
   c.translate(120,130);
   const scale=framing[item.art]||Math.min(1.32,214/item.width,122/item.height);
   c.scale(scale,scale);drawSanctuaryDecor(c,item,.8,.4);
  }
  previewCache.set(key,canvas.toDataURL('image/webp',.92));
 }
 return previewCache.get(key);
}
