import {shape,oval,line,linear} from './CreatureInk.js';
const star=(c,x,y,r,color)=>shape(c,p=>{p.moveTo(x,y-r);p.lineTo(x+r*.3,y-r*.25);p.lineTo(x+r,y);p.lineTo(x+r*.3,y+r*.25);p.lineTo(x,y+r);p.lineTo(x-r*.3,y+r*.25);p.lineTo(x-r,y);p.lineTo(x-r*.3,y-r*.25);p.closePath();},color);
export function drawAnglerHeadwear(c,id,color='#ca8a04'){
 if(!id||id==='none')return;c.save();c.lineCap='round';c.lineJoin='round';const ink='#283545',gold='#e5cc91',pale='#e9e4c8';
 if(id==='straw_hat'){
  oval(c,0,-35,14.5,3.2,linear(c,0,-38,0,-32,'#edcf86','#ac834a'),ink,.45);
  shape(c,p=>{p.moveTo(-8,-36);p.quadraticCurveTo(-7,-47,4,-43);p.quadraticCurveTo(8,-42,8,-36);p.closePath();},'#dcb978',ink,.5);
  for(let i=-6;i<=6;i+=2)line(c,p=>{p.moveTo(i,-42+Math.abs(i)*.2);p.lineTo(i+1,-36);},'#9d794b',.3);
  line(c,p=>{p.moveTo(-11,-35);p.quadraticCurveTo(0,-32,12,-35);p.moveTo(-7,-39);p.quadraticCurveTo(0,-37,7,-39);},pale,.4);
  shape(c,p=>{p.moveTo(-8,-38);p.quadraticCurveTo(0,-36,8,-38);p.lineTo(8,-35);p.quadraticCurveTo(0,-33,-8,-35);p.closePath();},color);
  shape(c,p=>{p.moveTo(-5,-37);p.quadraticCurveTo(-13,-40,-12,-35);p.quadraticCurveTo(-8,-32,-5,-37);p.quadraticCurveTo(-1,-41,0,-36);p.quadraticCurveTo(-1,-33,-5,-37);},'#5d7984');
 }else if(id==='captain'){
  shape(c,p=>{p.moveTo(-9,-36);p.lineTo(-10,-42);p.quadraticCurveTo(-2,-47,10,-43);p.lineTo(9,-36);p.closePath();},linear(c,0,-45,0,-35,pale,color),ink,.6);
  shape(c,p=>{p.moveTo(-9,-37);p.quadraticCurveTo(2,-35,11,-37);p.quadraticCurveTo(10,-32,2,-32);p.lineTo(-8,-34);p.closePath();},'#283749',ink,.4);
  line(c,p=>{p.moveTo(-8,-36);p.quadraticCurveTo(0,-33,9,-36);},gold,.8);oval(c,-1,-40,2,2,'#4e7a87',gold,.4);star(c,-1,-40,1.2,gold);
  for(const x of[-7,7])oval(c,x,-36,.6,.6,gold);
 }else if(id==='tricorne'){
  shape(c,p=>{p.moveTo(-14,-34);p.quadraticCurveTo(-10,-43,-2,-42);p.quadraticCurveTo(2,-48,5,-42);p.quadraticCurveTo(13,-43,14,-35);p.quadraticCurveTo(4,-34,1,-36);p.quadraticCurveTo(-7,-31,-14,-34);p.closePath();},linear(c,0,-44,0,-32,color,'#394352'),ink,.7);
  line(c,p=>{p.moveTo(-12,-35);p.quadraticCurveTo(-6,-40,-2,-39);p.quadraticCurveTo(2,-44,4,-40);p.quadraticCurveTo(9,-40,12,-35);},gold,.7);
  shape(c,p=>{p.moveTo(-7,-38);p.bezierCurveTo(-17,-42,-14,-48,-9,-45);p.quadraticCurveTo(-6,-41,-7,-38);p.closePath();},'#a9c9c4',gold,.35);line(c,p=>{p.moveTo(-7,-38);p.lineTo(-12,-45);},pale,.35);oval(c,0,-38,1.4,1.6,gold);
 }else if(id==='crown'){
  shape(c,p=>{p.moveTo(-9,-35);p.lineTo(-10,-43);p.lineTo(-5,-40);p.lineTo(0,-46);p.lineTo(5,-40);p.lineTo(10,-43);p.lineTo(9,-35);p.quadraticCurveTo(0,-32,-9,-35);p.closePath();},linear(c,0,-46,0,-33,'#f8e3a5','#a48247'),'#7b653e',.65);
  for(const x of[-6,0,6]){shape(c,p=>{p.moveTo(x-1.1,-38);p.lineTo(x,-40.5);p.lineTo(x+1.1,-38);p.lineTo(x,-36);p.closePath();},x?'#b9a4d9':'#7bc7c7',pale,.25);}
  line(c,p=>{p.moveTo(-8,-35);p.quadraticCurveTo(0,-33,8,-35);},pale,.45);
 }else if(id==='star_witch'){
  oval(c,0,-35,14,2.9,linear(c,-14,-37,14,-32,color,'#37435e'),ink,.6);
  shape(c,p=>{p.moveTo(-8,-35);p.quadraticCurveTo(-6,-44,0,-47);p.quadraticCurveTo(9,-47,11,-43);p.quadraticCurveTo(7,-45,4,-42);p.lineTo(8,-35);p.closePath();},linear(c,-5,-47,8,-34,color,'#526083'),ink,.65);
  line(c,p=>{p.moveTo(-5,-40);p.quadraticCurveTo(-2,-42,1,-43);p.moveTo(1,-43);p.lineTo(5,-40);},'#cad7df',.3);for(const[x,y]of[[-4,-39],[0,-42],[4,-39]])star(c,x,y,.7,gold);
  shape(c,p=>{p.moveTo(-8,-37);p.quadraticCurveTo(0,-35,8,-37);p.lineTo(8,-34);p.quadraticCurveTo(0,-32,-8,-34);p.closePath();},'#7e8290');oval(c,0,-35.5,1.7,1.2,'#b8d5d1',gold,.4);
 }else if(id==='beanie'){
  shape(c,p=>{p.moveTo(-9,-35);p.bezierCurveTo(-10,-48,8,-49,9,-35);p.closePath();},linear(c,0,-45,0,-34,color,'#596c7a'),ink,.5);
  for(let i=-6;i<=6;i+=2)line(c,p=>{p.moveTo(i*.45,-43);p.quadraticCurveTo(i,-41,i,-36);},'#dde4d780',.4);
  shape(c,p=>{p.moveTo(-9,-37);p.quadraticCurveTo(0,-35,9,-37);p.lineTo(9,-33);p.quadraticCurveTo(0,-31,-9,-33);p.closePath();},color,ink,.45);for(const[x,y,r]of[[-1,-45,2],[1,-46,1.7],[2,-44,1.5]])oval(c,x,y,r,r,color,pale,.25);
 }else if(id==='cap'){
  shape(c,p=>{p.moveTo(-8,-35);p.quadraticCurveTo(-9,-45,1,-43);p.quadraticCurveTo(8,-43,9,-35);p.lineTo(15,-34);p.quadraticCurveTo(7,-31,0,-34);p.closePath();},linear(c,0,-44,0,-32,color,'#526b7b'),ink,.55);line(c,p=>{p.moveTo(0,-42);p.quadraticCurveTo(3,-38,3,-35);p.moveTo(-7,-35);p.lineTo(13,-34);},pale,.35);star(c,-1,-38,1.4,gold);
 }else{
  shape(c,p=>{p.moveTo(-14,-34);p.lineTo(-8,-38);p.quadraticCurveTo(-8,-46,0,-44);p.quadraticCurveTo(8,-46,8,-38);p.lineTo(14,-34);p.quadraticCurveTo(0,-31,-14,-34);p.closePath();},linear(c,0,-45,0,-32,color,'#718c98'),ink,.55);line(c,p=>{p.moveTo(-7,-40);p.quadraticCurveTo(0,-38,7,-40);p.moveTo(-11,-34);p.quadraticCurveTo(0,-32,11,-34);},'#f5dfb8',.45);oval(c,0,-38,1.4,.8,gold);for(const x of[-10,10])oval(c,x,-34,.5,.5,'#bfd7db');
 }c.restore();
}
