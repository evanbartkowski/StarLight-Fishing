const W=800,H=540,TAU=Math.PI*2;
const format=n=>n.toLocaleString('en-US',{maximumFractionDigits:2});
function rounded(c,x,y,w,h,r,fill,stroke=null){c.beginPath();if(c.roundRect)c.roundRect(x,y,w,h,r);else c.rect(x,y,w,h);if(fill){c.fillStyle=fill;c.fill();}if(stroke){c.strokeStyle=stroke;c.stroke();}}
function fitText(c,text,max,initial,min=19){let size=initial;while(size>min){c.font=`${size}px "Sea Antiqua",Georgia,serif`;if(c.measureText(text).width<=max)break;size--;}return size;}

// Static, exportable art: one pixel-bound calculation when a card is opened.
export function drawCatchCard(c,item,player,realm,profile,fish,rarityColor){
 const top=realm.topColor||'#227f90',bottom=realm.bottomColor||'#071a36',accent=realm.skyHorizon||realm.glowColor||'#b7d6df';
 const bg=c.createLinearGradient(0,0,W,H);bg.addColorStop(0,'#081423');bg.addColorStop(.5,bottom);bg.addColorStop(1,'#080f21');c.fillStyle=bg;c.fillRect(0,0,W,H);
 const haze=c.createRadialGradient(400,220,10,400,220,370);haze.addColorStop(0,top+'70');haze.addColorStop(1,'#06152600');c.fillStyle=haze;c.fillRect(0,0,W,H);
 c.save();c.globalAlpha=.16;c.strokeStyle=accent;c.lineWidth=.5;for(let i=0;i<7;i++){c.beginPath();c.ellipse(400,250,92+i*34,25+i*14,-.1,0,TAU);c.stroke();}c.restore();
 for(let i=0;i<54;i++){const x=26+(i*137.3)%748,y=22+(i*73.9)%345;c.globalAlpha=.15+(i%4)*.12;c.fillStyle=i%6?accent:'#f1d9a9';c.beginPath();c.arc(x,y,i%9===0?1.3:.6,0,TAU);c.fill();}c.globalAlpha=1;
 // A quiet rarity inlay and a second, realm-colored guilloche frame.
 c.lineWidth=1;rounded(c,13,13,774,514,15,'#09142330',rarityColor);rounded(c,20,20,760,500,11,null,accent+'38');
 c.strokeStyle='#e7d2a0';c.lineWidth=.8;for(const[x,y,sx,sy]of[[29,29,1,1],[771,29,-1,1],[29,511,1,-1],[771,511,-1,-1]]){c.beginPath();c.moveTo(x,y+sy*30);c.lineTo(x,y);c.lineTo(x+sx*48,y);c.stroke();c.beginPath();c.moveTo(x+sx*8,y+sy*21);c.quadraticCurveTo(x+sx*20,y+sy*6,x+sx*33,y+sy*8);c.stroke();}
 const name=String(item.name||fish?.species?.name||'A discovery from the deep');c.textAlign='center';c.textBaseline='middle';c.fillStyle='#f3e6cc';fitText(c,name,690,34);c.fillText(name,400,60,690);
 c.font='12px Outfit,sans-serif';c.fillStyle='#b8cbd5';c.fillText(realm.name||'Dawnkissed Shores',400,93);
 const rarity=item.isGodTier?'Divine':item.isMythic?'Mythic':String(item.rarity||fish?.rarity||'common').replace(/^./,s=>s.toUpperCase());
 c.textAlign='left';c.fillStyle=rarityColor;c.font='13px Outfit,sans-serif';c.fillText(rarity,42,121);
 c.textAlign='right';c.fillStyle='#9ab4c4';c.font='10px Outfit,sans-serif';const serial=String(item.instanceId||item.speciesId||item.id||'sea').replace(/[^a-z0-9]/gi,'').slice(-9).toUpperCase();c.fillText('SPECIMEN  '+serial,758,121);
 // The water line, its dark underside and the creature's reflection tie it to its realm.
 const sea=c.createLinearGradient(0,287,0,356);sea.addColorStop(0,top+'36');sea.addColorStop(1,bottom+'00');c.fillStyle=sea;c.fillRect(32,287,736,69);c.strokeStyle=accent+'55';c.lineWidth=.7;
 for(let i=0;i<7;i++){c.beginPath();c.moveTo(40,292+i*7);c.bezierCurveTo(240,284+i*7,550,300+i*7,760,290+i*7);c.stroke();}
 if(fish){
  const art=document.createElement('canvas');art.width=512;art.height=320;const a=art.getContext('2d',{willReadFrequently:true});let bounds=null,scale=1.6;
  fish.options={...fish.options,cardPortrait:true};fish.direction=fish.facingScale=1;fish.wiggleTimer=.8;fish.auraTime=3.8-(fish._radiancePhase||0);fish.crown=null;
  for(let attempt=0;attempt<4;attempt++){
   a.clearRect(0,0,512,320);fish.x=256;fish.y=162;fish.scale=scale;fish.render(a,0);const pixels=a.getImageData(0,0,512,320).data;let l=512,r=0,t=320,b=0;
   for(let y=0;y<320;y++)for(let x=0;x<512;x++)if(pixels[(y*512+x)*4+3]>1){l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);b=Math.max(b,y);}
   bounds={l,t,w:r-l+1,h:b-t+1};if(l>3&&r<508&&t>3&&b<316)break;scale*=.55;
  }
  if(bounds&&bounds.w>0&&bounds.h>0){const s=Math.min(profile.specimenWidth/bounds.w,166/bounds.h),width=bounds.w*s,height=bounds.h*s,x=400-width/2,y=218-height/2;
   c.save();c.beginPath();c.rect(34,132,732,215);c.clip();c.globalAlpha=.11;c.translate(0,410);c.scale(1,-.43);c.drawImage(art,bounds.l,bounds.t,bounds.w,bounds.h,x,y,width,height);c.restore();
   c.drawImage(art,bounds.l,bounds.t,bounds.w,bounds.h,x,y,width,height);
   c.strokeStyle=accent+'65';c.lineWidth=.65;c.beginPath();c.moveTo(400-width/2,320);c.lineTo(400+width/2,320);c.moveTo(400-width/2,317);c.lineTo(400-width/2,323);c.moveTo(400+width/2,317);c.lineTo(400+width/2,323);c.stroke();
  }
 }
 // Attribute seals are earned by this specimen, rather than generic card decoration.
 c.font='11px Outfit,sans-serif';const badges=profile.badges.length?profile.badges:['A memory of the wild sea'],rows=[[]];let used=0;
 for(const badge of badges){const width=Math.min(190,c.measureText(badge).width+24);if(used+width>720&&rows.at(-1).length){rows.push([]);used=0;}rows.at(-1).push({badge,width});used+=width+7;}
 rows.forEach((row,index)=>{const total=row.reduce((sum,b)=>sum+b.width,0)+(row.length-1)*7;let x=400-total/2;const y=rows.length>1?332+index*27:346;for(const{badge,width}of row){const warm=/Shiny|Record|weight/.test(badge);rounded(c,x,y,width,24,8,warm?'#574b2a88':'#25324eaa',warm?'#dec59177':accent+'50');c.textAlign='center';c.fillStyle=warm?'#efdbab':'#d6deee';c.fillText(badge,x+width/2,y+12,width-12);x+=width+7;}});
 const metrics=[['Length',format(profile.length)+' cm'],['Weight',format(profile.weight)+' kg'],['Distinction',String(profile.distinction).replaceAll('_',' ')]];
 metrics.forEach(([label,value],i)=>{const x=38+i*244;rounded(c,x,392,236,70,10,'#081b2ba6',accent+'30');c.textAlign='left';c.fillStyle='#99b5c3';c.font='11px Outfit,sans-serif';c.fillText(label,x+15,411);c.fillStyle=i===1&&profile.badges.includes('Exceptional weight')?'#efdbab':'#e4e5df';fitText(c,value,207,23,14);c.fillText(value,x+15,438,207);});
 c.textAlign='left';c.font='12px Outfit,sans-serif';c.fillStyle='#c7d4dc';c.fillText('Caught by '+String(player||'A wandering captain'),40,493,480);c.textAlign='right';c.font='11px Outfit,sans-serif';c.fillStyle='#b7cbd3';c.fillText('starlightfishing.com',760,493);c.textAlign='center';
}
