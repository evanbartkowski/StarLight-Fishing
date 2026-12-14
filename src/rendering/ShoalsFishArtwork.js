// Original side-view anatomy for the first realm. IDs also work in saved previews.
export const SHOALS_FISH_DESIGNS = {
  minnow:'minnow', sardine:'sardine', clownfish:'clown', blue_tang:'sapphire_tang',
  coral_butterfly:'butterfly', sand_flounder:'flounder', rainbow_parrotfish:'parrot', golden_seahorse:'seahorse',
  realm_1_honeycomb_boxfish:'box', realm_1_sunlit_damselfish:'damsel',
  realm_1_shoals_mandarinfish:'mandarin', realm_1_shoals_blue_tang:'tang',
  realm_1_reef_octopus:'octopus', realm_1_coral_sea_turtle:'turtle',
  realm_1_chambered_nautilus:'nautilus', realm_1_reef_moon_jellyfish:'jelly',
  realm_1_sandbar_guitar_ray:'guitar', easter_misleading_monster:'pip',
};
const tau=Math.PI*2;
function oval(ctx,x,y,rx,ry,fill,stroke=null){ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,tau);ctx.fillStyle=fill;ctx.fill();if(stroke){ctx.strokeStyle=stroke;ctx.stroke();}}
function path(ctx,points,fill,stroke='#123948',width=1){ctx.beginPath();points(ctx);ctx.fillStyle=fill;ctx.fill();if(stroke){ctx.lineWidth=width;ctx.strokeStyle=stroke;ctx.stroke();}}
function eye(ctx,x,y,r=2.5){oval(ctx,x,y,r,r,'#fff4db','#173341');oval(ctx,x+.6,y,r*.53,r*.69,'#122c39');oval(ctx,x+.7,y-.7,.65,.65,'#fff');}
function body(ctx,l,h){ctx.beginPath();ctx.moveTo(-l,0);ctx.bezierCurveTo(-l*.65,-h*1.34,l*.65,-h*1.25,l,-1);ctx.bezierCurveTo(l*.9,h,l*.05,h*1.4,-l,0);ctx.closePath();}
function tail(ctx,l,h,color,t){path(ctx,c=>{c.moveTo(-l+2,0);c.quadraticCurveTo(-l-7,-h*.3,-l-17,-h*.8+t);c.lineTo(-l-12,t);c.lineTo(-l-17,h*.8+t);c.quadraticCurveTo(-l-6,h*.3,-l+2,0);},color);}
function fan(ctx,x,y,w,h,color){const b=Math.max(4.5,w*0.42);path(ctx,c=>{c.moveTo(x+b*0.6,y);c.quadraticCurveTo(x+b*0.2,y+h*0.85,x-w*0.55,y+h);c.quadraticCurveTo(x-w*1.05,y+h*0.72,x-b*1.1,y);},color);ctx.strokeStyle='#f3e7ba77';ctx.lineWidth=.65;for(let i=1;i<=2;i++){ctx.beginPath();ctx.moveTo(x-i*1.8,y+h*.1);ctx.lineTo(x-w*(.35+i*.18),y+h*.75);ctx.stroke();}}

export function drawShoalsFish(ctx,species,primary,secondary,finColor,time,appearance=null){
 const kind=SHOALS_FISH_DESIGNS[species.id];if(!kind)return false;
 if(typeof primary!=='string')primary=species.primaryColor||'#38bdf8';
 if(typeof secondary!=='string')secondary=species.secondaryColor||'#bae6fd';
 if(typeof finColor!=='string')finColor=species.finColor||'#f59e0b';
 const tint=(color,index=0)=>appearance?.isShiny ? appearance.shinyColors[index] : color;
 const wave=Math.sin(time*2)*1.8;ctx.save();
 try{
  ctx.lineJoin='round';ctx.lineCap='round';ctx.lineWidth=1;
  const shade=ctx.createLinearGradient(-5,-20,8,22);shade.addColorStop(0,secondary);shade.addColorStop(.42,primary);shade.addColorStop(1,finColor);
  if(kind==='seahorse'){
   ctx.strokeStyle='#b47a28';ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(-2,8);ctx.bezierCurveTo(-18,31,18,35,10,19);ctx.bezierCurveTo(5,11,-2,19,4,22);ctx.stroke();
   fan(ctx,-7,0,7,8+wave,'#eeaf4c');path(ctx,c=>{c.moveTo(-5,13);c.bezierCurveTo(-21,2,-10,-12,-4,-18);c.lineTo(-11,-20);c.lineTo(-7,-27);c.lineTo(-2,-23);c.lineTo(4,-24);c.lineTo(9,-17);c.lineTo(20,-14);c.lineTo(20,-9);c.lineTo(8,-10);c.bezierCurveTo(1,-3,11,5,-5,13);},shade,'#895e29');
   ctx.strokeStyle='#fff0b9';ctx.lineWidth=.9;for(let i=0;i<6;i++){ctx.beginPath();ctx.moveTo(-9,-11+i*4);ctx.lineTo(1,-8+i*3);ctx.stroke();}eye(ctx,6,-17,2);return true;
  }
  if(kind==='turtle'){
   for(const side of [-1,1])for(const x of [-14,12])path(ctx,c=>{c.moveTo(x,side*8);c.quadraticCurveTo(x-18,side*35,x+7,side*23);c.quadraticCurveTo(x+13,side*17,x+5,side*8);},finColor);
   oval(ctx,24,-1,9,6,secondary,'#275746');oval(ctx,0,0,24,17,shade,'#244c3c');
   ctx.strokeStyle='#cae4a0';ctx.lineWidth=1.2;ctx.beginPath();ctx.moveTo(-11,-10);ctx.lineTo(3,-13);ctx.lineTo(14,-4);ctx.lineTo(11,10);ctx.lineTo(-3,13);ctx.lineTo(-14,4);ctx.closePath();ctx.moveTo(-11,-10);ctx.lineTo(-19,-12);ctx.moveTo(14,-4);ctx.lineTo(23,-6);ctx.moveTo(11,10);ctx.lineTo(16,14);ctx.moveTo(-14,4);ctx.lineTo(-22,7);ctx.moveTo(-3,13);ctx.lineTo(-4,17);ctx.stroke();eye(ctx,28,-3,1.7);return true;
  }
  if(kind==='octopus'){
   for(let i=0;i<6;i++){const spread=-9+i*3.6,curl=Math.sin(time*2.2+i*0.9)*2.5;ctx.strokeStyle='#5c3a2c';ctx.lineWidth=4.6;ctx.beginPath();ctx.moveTo(4,4+spread*0.25);ctx.bezierCurveTo(-6,10+spread*0.6+curl,-16,14+spread-curl,-24+i*1.6,18+spread*0.55+curl);ctx.stroke();ctx.strokeStyle=i%2?finColor:primary;ctx.lineWidth=3.2;ctx.stroke();for(let j=1;j<=3;j++){const sx=-2-j*6+i*0.3,sy=8+spread*0.38+j*2.8+curl*0.35;oval(ctx,sx,sy,1.0,0.8,secondary);}}
   path(ctx,c=>{c.moveTo(-17,-2);c.bezierCurveTo(-18,-20,4,-23,14,-11);c.bezierCurveTo(19,-4,17,6,11,9);c.bezierCurveTo(3,12,-14,10,-17,-2);},shade,'#5c3a2c',1.2);
   oval(ctx,-6,-9,5.5,2.8,'rgba(255,244,219,0.28)');
   eye(ctx,7,-3,3.0);eye(ctx,13,-1,2.2);return true;
  }
  if(kind==='nautilus'){
   // Back row of shaded tapered nautilus cirri emerging smoothly beneath the fleshy hood
   for(let i=0;i<5;i++){
    const u=i/4-0.5,by=4.2+u*8.5,len=14.5+(i%2)*2.6;
    const sway=Math.sin(time*1.5-i*0.65)*1.9;
    const tipX=21.5+len,tipY=by+u*6.8+sway;
    path(ctx,c=>{
     c.moveTo(18,by-1.15);
     c.bezierCurveTo(25,by-0.9+u*2.4+sway*0.4,tipX-4.5,tipY-0.8,tipX,tipY);
     c.bezierCurveTo(tipX-4.2,tipY+0.9,25,by+1.1+u*2.8+sway*0.4,18,by+1.15);
     c.closePath();
    },'#9b7352','#69462f',.55);
   }
   // Sculpted spiral chambered shell
   oval(ctx,-4,0,22,23,'#f2dcaf','#9c6845');ctx.save();ctx.beginPath();ctx.ellipse(-4,0,21,22,0,0,tau);ctx.clip();
   ctx.strokeStyle='#ac6748';ctx.lineWidth=5;for(let i=0;i<10;i++){const a=i*tau/10;ctx.beginPath();ctx.moveTo(-4+Math.cos(a)*13,Math.sin(a)*13);ctx.lineTo(-4+Math.cos(a+.15)*25,Math.sin(a+.15)*25);ctx.stroke();}ctx.restore();
   ctx.strokeStyle='#8a6c4a';ctx.lineWidth=1.2;ctx.beginPath();for(let a=0;a<Math.PI*5;a+=.2){const r=1+a*1.22,x=-4+Math.cos(a)*r,y=Math.sin(a)*r;if(a===0)ctx.moveTo(x,y);else ctx.lineTo(x,y);}ctx.stroke();
   // Rounded fleshy mantle collar & muscular siphon beneath hood
   path(ctx,c=>{c.moveTo(11,0);c.quadraticCurveTo(24,0,26,6);c.quadraticCurveTo(21,12,12,10);c.closePath();},'#e5c6a0','#8c6244',.75);
   // Front tiered crown of 7 tapered, banded organic nautilus cirri with curled tips
   for(let i=0;i<7;i++){
    const u=i/6-0.5;
    const bx=22.5-Math.abs(u)*2.2,by=4.8+u*8.8;
    const len=17.5-Math.abs(u)*4.2;
    const sway=Math.sin(time*1.65-i*0.58)*2.2;
    const tipX=bx+len,tipY=by+u*7.8+sway;
    path(ctx,c=>{
     c.moveTo(bx,by-1.3);
     c.bezierCurveTo(bx+len*0.42,by-1.05+u*2.6+sway*0.35,bx+len*0.78,tipY-1.0,tipX,tipY);
     c.bezierCurveTo(bx+len*0.76,tipY+0.85,bx+len*0.4,by+1.2+u*3.0+sway*0.35,bx,by+1.3);
     c.closePath();
    },i%2?'#f6e3c6':'#ddb992','#7b5438',.55);
    // Subtle cream-sienna band accents along each cirrus
    ctx.strokeStyle='#a76e4b';ctx.lineWidth=.65;
    ctx.beginPath();
    ctx.moveTo(bx+len*0.42,by+u*2.5+sway*0.3-0.7);ctx.lineTo(bx+len*0.42,by+u*2.5+sway*0.3+0.7);
    ctx.moveTo(bx+len*0.7,by+u*5.4+sway*0.7-0.5);ctx.lineTo(bx+len*0.7,by+u*5.4+sway*0.7+0.5);
    ctx.stroke();
   }
   // Textured fleshy protective hood over the eyes & tentacles
   path(ctx,c=>{c.moveTo(9,-15);c.bezierCurveTo(20,-16,29,-9,29,0);c.quadraticCurveTo(22,3,13,2);c.closePath();},'#c59f75','#785134',.9);
   oval(ctx,18,-9,2.2,1.1,'#e8cea8');oval(ctx,23,-6,1.8,.9,'#e8cea8');oval(ctx,15,-5,1.6,.9,'#e8cea8');
   eye(ctx,22.5,-0.5,2.7);return true;
  }
  if(kind==='jelly'){
   for(let i=0;i<7;i++){ctx.strokeStyle=i%2?'#d9c1e7aa':'#93ddd4aa';ctx.lineWidth=i%2?1.3:.8;ctx.beginPath();ctx.moveTo(-16+i*5,5);for(let j=1;j<7;j++)ctx.lineTo(-16+i*5+Math.sin(time+i+j*.8)*3,5+j*(i%2?5:7));ctx.stroke();}
   ctx.globalAlpha*=.83;path(ctx,c=>{c.moveTo(-24,5);c.bezierCurveTo(-24,-30,24,-30,24,5);for(let x=24;x>-24;x-=8)c.quadraticCurveTo(x-4,11,x-8,5);},shade,'#dbd4ef');ctx.globalAlpha/= .83;
   for(const x of [-5,5])for(const y of [-8,0])oval(ctx,x,y,4,5,'#b59ccc88','#eee0ff88');return true;
  }
  if(kind==='guitar'){
   path(ctx,c=>{c.moveTo(33,0);c.quadraticCurveTo(13,-9,-4,-22);c.quadraticCurveTo(-12,-17,-18,-7);c.lineTo(-39,-3+wave);c.lineTo(-43,-11+wave);c.lineTo(-49,-4+wave);c.lineTo(-39,4+wave);c.lineTo(-17,8);c.quadraticCurveTo(-8,22,-4,22);c.quadraticCurveTo(15,8,33,0);},shade,'#405d5b');
   ctx.strokeStyle=secondary;ctx.beginPath();ctx.moveTo(26,0);ctx.lineTo(-27,0);ctx.stroke();for(let i=0;i<9;i++)oval(ctx,-9+i%3*9,-9+Math.floor(i/3)*8,1,.7,'#81745f');eye(ctx,11,-5,1.6);eye(ctx,11,5,1.6);return true;
  }
  if(kind==='tang'||kind==='sapphire_tang'){
   // Cute chubby rounded-oval Shoals Blue Tang / Sapphire Tang with petal fins, blush & glowing yellow paddle tail
   path(ctx,c=>{c.moveTo(-19,-2.5);c.bezierCurveTo(-24,-9,-33,-12+wave,-33,-5+wave*0.5);c.quadraticCurveTo(-29,wave,-33,5+wave*0.5);c.bezierCurveTo(-33,12+wave,-24,9,-19,2.5);},'#facc15','#1e3a8a',1.05);
   path(ctx,c=>{c.moveTo(-12,-8.5);c.bezierCurveTo(-6,-17.5,7,-17,11,-8);c.closePath();},'#1d4ed8','#172554',.9);
   path(ctx,c=>{c.moveTo(-11,8);c.bezierCurveTo(-5,15.5,6,15,9,7.5);c.closePath();},'#1d4ed8','#172554',.9);
   const tangGrad=ctx.createLinearGradient(0,-13,0,13);tangGrad.addColorStop(0,'#38bdf8');tangGrad.addColorStop(.5,'#2563eb');tangGrad.addColorStop(1,'#1d4ed8');
   path(ctx,c=>{c.moveTo(-20,0);c.bezierCurveTo(-17,-12,-4,-13.5,10,-10.5);c.bezierCurveTo(20,-8,22,-1,20,3.5);c.bezierCurveTo(18,9.5,6,13,-8,11.5);c.bezierCurveTo(-16,10.5,-20,5,-20,0);},tangGrad,'#172554',1.1);
   ctx.save();ctx.beginPath();ctx.moveTo(-20,0);ctx.bezierCurveTo(-17,-12,-4,-13.5,10,-10.5);ctx.bezierCurveTo(20,-8,22,-1,20,3.5);ctx.bezierCurveTo(18,9.5,6,13,-8,11.5);ctx.bezierCurveTo(-16,10.5,-20,5,-20,0);ctx.clip();
   path(ctx,c=>{c.moveTo(-20,-3);c.bezierCurveTo(-8,-11,7,-9.5,13,-4);c.quadraticCurveTo(3,0,-6,-0.5);c.bezierCurveTo(-11,0,-15,3.5,-20,3);},'#0f172a',null);
   oval(ctx,-1,-4,6.5,3.4,'#7dd3fc');
   oval(ctx,12,3.5,2.6,1.6,'rgba(251,113,133,0.48)');
   ctx.restore();
   path(ctx,c=>{c.moveTo(4,2);c.bezierCurveTo(-2,5,-3,11,3,10+wave*0.3);c.bezierCurveTo(7,9,8,4,4,2);},'#facc15','#172554',.85);
   ctx.strokeStyle='#172554';ctx.lineWidth=.9;ctx.beginPath();ctx.arc(17.5,2.6,2.2,0.15,1.7);ctx.stroke();
   eye(ctx,13,-2.5,3.0);return true;
  }
  if(kind==='clown'){
   // Cute chubby storybook Striped Clownfish with plump coral body, rounded petal fins & curvy creamy bands
   path(ctx,c=>{c.moveTo(-18,-3);c.bezierCurveTo(-24,-10,-32,-10+wave,-31,-2+wave*0.5);c.quadraticCurveTo(-28,wave,-31,3+wave*0.5);c.bezierCurveTo(-32,10+wave,-24,10,-18,3);},tint('#fb923c',0),'#1e293b',1.05);
   path(ctx,c=>{c.moveTo(-11,-8);c.bezierCurveTo(-6,-16.5,5,-16,8,-8.5);c.closePath();},tint('#f97316',1),'#1e293b',.95);
   path(ctx,c=>{c.moveTo(-9,8);c.bezierCurveTo(-4,14.5,4,14,6,8);c.closePath();},tint('#ea580c',2),'#1e293b',.9);
   const clownG=ctx.createLinearGradient(0,-13,0,13);clownG.addColorStop(0,tint('#fb923c',0));clownG.addColorStop(.55,tint('#f97316',1));clownG.addColorStop(1,tint('#ffd58b',2));
   path(ctx,c=>{c.moveTo(-19,0);c.bezierCurveTo(-16,-12.5,-2,-14,11,-10);c.bezierCurveTo(20,-7.5,22,-0.5,20,4);c.bezierCurveTo(18,10,5,13.5,-8,11.5);c.bezierCurveTo(-16,10,-19,5,-19,0);},clownG,'#1e293b',1.1);
   ctx.save();ctx.beginPath();ctx.moveTo(-19,0);ctx.bezierCurveTo(-16,-12.5,-2,-14,11,-10);ctx.bezierCurveTo(20,-7.5,22,-0.5,20,4);ctx.bezierCurveTo(18,10,5,13.5,-8,11.5);ctx.bezierCurveTo(-16,10,-19,5,-19,0);ctx.clip();
   for(const x of [-12,-0.5,10]){ctx.strokeStyle='#1e293b';ctx.lineWidth=6.2;ctx.beginPath();ctx.moveTo(x,-14);ctx.quadraticCurveTo(x+3.8,0,x-1,14);ctx.stroke();ctx.strokeStyle='#fffbeb';ctx.lineWidth=3.6;ctx.stroke();}
   oval(ctx,12.5,3.5,2.5,1.5,'rgba(244,63,94,0.45)');
   ctx.restore();
   path(ctx,c=>{c.moveTo(4,2);c.bezierCurveTo(-2,4,-2.5,10.5,3,10+wave*0.3);c.bezierCurveTo(7.5,9,8,4.5,4,2);},'#fffbeb','#1e293b',.9);
   ctx.strokeStyle='#1e293b';ctx.lineWidth=.9;ctx.beginPath();ctx.arc(17.2,2.4,2,0.1,1.6);ctx.stroke();
   eye(ctx,13.2,-2.4,3.1);return true;
  }
  if(kind==='butterfly'){
   // Cute plump Sun-Dusted Butterflyfish with soft scalloped amber wings, golden sparkles, warm mask & tail beauty heart
   path(ctx,c=>{c.moveTo(-18,-2.5);c.bezierCurveTo(-24,-9,-30,-8+wave,-29,-2+wave*0.5);c.quadraticCurveTo(-26,wave,-29,3+wave*0.5);c.bezierCurveTo(-30,9+wave,-23,9,-18,2.5);},tint('#fde047',0),tint('#854d0e',1),1);
   path(ctx,c=>{c.moveTo(-14,-8);c.bezierCurveTo(-8,-18,4,-17,9,-9);c.closePath();},tint('#facc15',2),tint('#854d0e',0),.95);
   path(ctx,c=>{c.moveTo(-12,8.5);c.bezierCurveTo(-6,16.5,4,15.5,7,8.5);c.closePath();},tint('#f59e0b',1),tint('#854d0e',2),.9);
   const bflyG=ctx.createLinearGradient(0,-14,0,14);bflyG.addColorStop(0,'#fef9c3');bflyG.addColorStop(.5,tint('#fde047',0));bflyG.addColorStop(1,tint('#fbbf24',1));
   path(ctx,c=>{c.moveTo(-19,0);c.bezierCurveTo(-16,-13.5,-2,-15,11,-10.5);c.bezierCurveTo(19,-7,21,0,18.5,4.5);c.bezierCurveTo(16,10.5,4,14,-9,12);c.bezierCurveTo(-16.5,10.5,-19,5,-19,0);},bflyG,'#78350f',1.1);
   ctx.save();ctx.beginPath();ctx.moveTo(-19,0);ctx.bezierCurveTo(-16,-13.5,-2,-15,11,-10.5);ctx.bezierCurveTo(19,-7,21,0,18.5,4.5);ctx.bezierCurveTo(16,10.5,4,14,-9,12);ctx.bezierCurveTo(-16.5,10.5,-19,5,-19,0);ctx.clip();
   ctx.strokeStyle='rgba(217,119,6,0.28)';ctx.lineWidth=1.2;for(let x=-14;x<=8;x+=5.5){ctx.beginPath();ctx.moveTo(x,-14);ctx.quadraticCurveTo(x+3,0,x-1,14);ctx.stroke();}
   ctx.strokeStyle=tint('#92400e',2);ctx.lineWidth=3.6;ctx.beginPath();ctx.moveTo(11.5,-13);ctx.quadraticCurveTo(14,-2,12,11);ctx.stroke();
   oval(ctx,-10,-2,4.2,4.4,'#fef9c3',tint('#92400e',0));oval(ctx,-10,-2,2.3,2.5,'#78350f');
   oval(ctx,14.5,3.2,2.4,1.5,'rgba(251,113,133,0.48)');
   ctx.restore();
   path(ctx,c=>{c.moveTo(3,2);c.bezierCurveTo(-2,4,-2.5,10,2.5,9.5+wave*0.3);c.bezierCurveTo(6.5,8.5,7,4,3,2);},'#fef3c7',tint('#92400e',1),.85);
   ctx.strokeStyle='#78350f';ctx.lineWidth=.9;ctx.beginPath();ctx.arc(16.5,2.5,1.8,0.1,1.6);ctx.stroke();
   eye(ctx,12.5,-2.6,3.0);return true;
  }
  if(kind==='mandarin'){
   // Cute plump Shoals Mandarinfish with psychedelic turquoise swirls, twin soft crest fins & butterfly-like wing pectorals
   path(ctx,c=>{c.moveTo(-17,-3);c.bezierCurveTo(-24,-10,-32,-9+wave,-31,-2+wave*0.5);c.quadraticCurveTo(-27,wave,-31,3+wave*0.5);c.bezierCurveTo(-32,10+wave,-24,9,-17,3);},tint('#2dd4bf',0),'#134e4a',1.05);
   path(ctx,c=>{c.moveTo(-12,-8.5);c.bezierCurveTo(-9,-20,1,-18,3,-9.5);c.closePath();},tint('#fb923c',1),'#134e4a',.95);
   path(ctx,c=>{c.moveTo(1,-9);c.bezierCurveTo(4,-17,10,-15,10,-8.5);c.closePath();},tint('#2dd4bf',2),'#134e4a',.9);
   path(ctx,c=>{c.moveTo(-10,8.5);c.bezierCurveTo(-5,15,4,14,7,8.5);c.closePath();},tint('#fb923c',0),'#134e4a',.9);
   const mandG=ctx.createLinearGradient(0,-13,0,13);mandG.addColorStop(0,tint('#fdba74',1));mandG.addColorStop(.52,tint('#f97316',2));mandG.addColorStop(1,tint('#c2410c',0));
   path(ctx,c=>{c.moveTo(-18,0);c.bezierCurveTo(-15,-12.5,-1,-14,12,-10);c.bezierCurveTo(19,-7,21,-0.5,19,4);c.bezierCurveTo(17,9.5,5,13,-8,11.5);c.bezierCurveTo(-15.5,10,-18,5,-18,0);},mandG,'#134e4a',1.1);
   ctx.save();ctx.beginPath();ctx.moveTo(-18,0);ctx.bezierCurveTo(-15,-12.5,-1,-14,12,-10);ctx.bezierCurveTo(19,-7,21,-0.5,19,4);ctx.bezierCurveTo(17,9.5,5,13,-8,11.5);ctx.bezierCurveTo(-15.5,10,-18,5,-18,0);ctx.clip();
   oval(ctx,12.5,3.2,2.4,1.5,'rgba(244,63,94,0.48)');
   ctx.restore();
   path(ctx,c=>{c.moveTo(4,2);c.quadraticCurveTo(-3,3,-5,11+wave*0.25);c.quadraticCurveTo(2,10,7,4);c.closePath();},tint('#fdba74',0),'#134e4a',.8);
   ctx.strokeStyle='#134e4a';ctx.lineWidth=.9;ctx.beginPath();ctx.arc(16.8,2.6,1.7,0.1,1.6);ctx.stroke();
   eye(ctx,12.2,-2.5,3.0);return true;
  }
  if(kind==='parrot'){
   // Cute plump pastel Prismatic Parrotfish with soft iridescent gradient bands, smiling cream beak & petal fins
   path(ctx,c=>{c.moveTo(-19,-3);c.bezierCurveTo(-25,-10,-33,-11+wave,-32,-3+wave*0.45);c.quadraticCurveTo(-28,wave,-32,4+wave*0.45);c.bezierCurveTo(-33,11+wave,-25,10,-19,3);},tint('#a78bfa',0),'#134e4a',1.05);
   path(ctx,c=>{c.moveTo(-13,-8.5);c.bezierCurveTo(-6,-17,8,-16,12,-8.5);c.closePath();},tint('#34d399',1),'#134e4a',.95);
   path(ctx,c=>{c.moveTo(-10,8.5);c.bezierCurveTo(-5,15,5,14.5,8,8.5);c.closePath();},tint('#38bdf8',2),'#134e4a',.9);
   const parG=ctx.createLinearGradient(-12,-14,14,14);parG.addColorStop(0,tint('#2dd4bf',0));parG.addColorStop(.5,tint('#38bdf8',1));parG.addColorStop(.82,tint('#a78bfa',2));parG.addColorStop(1,tint('#f472b6',0));
   path(ctx,c=>{c.moveTo(-20,0);c.bezierCurveTo(-17,-12.5,-3,-14.5,12,-11);c.bezierCurveTo(21,-8.5,23,-1.5,21,3.5);c.bezierCurveTo(19,9.5,6,13.5,-9,12);c.bezierCurveTo(-17,10.5,-20,5,-20,0);},parG,'#134e4a',1.1);
   ctx.save();ctx.beginPath();ctx.moveTo(-20,0);ctx.bezierCurveTo(-17,-12.5,-3,-14.5,12,-11);ctx.bezierCurveTo(21,-8.5,23,-1.5,21,3.5);ctx.bezierCurveTo(19,9.5,6,13.5,-9,12);ctx.bezierCurveTo(-17,10.5,-20,5,-20,0);ctx.clip();
   ctx.strokeStyle='rgba(255,255,255,0.34)';ctx.lineWidth=1.4;
   for(const [sx,col] of [[-12,'rgba(167,243,208,0.45)'],[-4,'rgba(249,168,212,0.4)'],[4,'rgba(253,230,138,0.42)']]){
    ctx.strokeStyle=col;ctx.lineWidth=4.2;ctx.beginPath();ctx.moveTo(sx,-13);ctx.quadraticCurveTo(sx+5,0,sx-1,13);ctx.stroke();
   }
   oval(ctx,-2,-5,8,3.2,'rgba(255,255,255,0.22)');
   oval(ctx,14,3.5,2.6,1.6,'rgba(244,63,94,0.48)');
   ctx.restore();
   // Soft rounded parrotfish smile beak
   path(ctx,c=>{c.moveTo(18.5,-2.5);c.quadraticCurveTo(24.5,-1,23.2,2.4);c.quadraticCurveTo(21.5,4.2,18.2,3);c.closePath();},'#fef3c7','#134e4a',.85);
   path(ctx,c=>{c.moveTo(4,2);c.bezierCurveTo(-2,4,-2.5,10,3.5,9.5+wave*0.3);c.bezierCurveTo(7.5,8.5,8,4,4,2);},tint('#fde68a',1),'#134e4a',.85);
   eye(ctx,13.5,-2.8,3.0);return true;
  }
  let l=23,h=12;
  if(kind==='minnow'||kind==='sardine'){l=26;h=7;}if(kind==='flounder'){l=27;h=12;}if(kind==='box'){l=20;h=16;}if(kind==='parrot'){l=29;h=17;}if(kind==='pip'){l=19;h=11;}
  tail(ctx,l,h,finColor,wave);
  fan(ctx,-4,-h*.65,15,-(kind==='butterfly'?12:8)+wave,finColor);fan(ctx,-2,h*.7,10,7+wave,finColor);
  if(kind==='box'){
   path(ctx,c=>{c.moveTo(-18,-3);c.bezierCurveTo(-18,-15,-6,-16,6,-14);c.bezierCurveTo(19,-12,23,-3,21,4);c.bezierCurveTo(20,13,6,16,-8,14);c.bezierCurveTo(-18,12,-18,4,-18,-3);},shade,'#7c5c26',1.2);
  }
  else{body(ctx,l,h);ctx.fillStyle=shade;ctx.fill();ctx.strokeStyle='#173f4c';ctx.stroke();}
  ctx.save();
  if(kind==='box'){ctx.beginPath();ctx.moveTo(-18,-3);ctx.bezierCurveTo(-18,-15,-6,-16,6,-14);ctx.bezierCurveTo(19,-12,23,-3,21,4);ctx.bezierCurveTo(20,13,6,16,-8,14);ctx.bezierCurveTo(-18,12,-18,4,-18,-3);}
  else body(ctx,l,h);
  ctx.clip();
  if(kind==='clown'){
   for(const x of [-14,0,15]){ctx.strokeStyle='#243447';ctx.lineWidth=7;ctx.beginPath();ctx.moveTo(x-2,-h-3);ctx.quadraticCurveTo(x+4,0,x-2,h+3);ctx.stroke();ctx.strokeStyle='#fff8e2';ctx.lineWidth=4;ctx.stroke();}
  }else if(kind==='tang'){
   // Clean royal sapphire palette-surgeonfish saddle + bright blue cheek & crisp golden tail wedge
   path(ctx,c=>{c.moveTo(-18,-6);c.bezierCurveTo(-4,-15,9,-12,17,-6);c.quadraticCurveTo(4,-1,-7,-1);c.bezierCurveTo(-11,0,-14,4,-18,4);},'#0f172a',null);
   oval(ctx,-2,-5,8.5,4.2,'#38bdf8');
   path(ctx,c=>{c.moveTo(-l+2,-3);c.lineTo(-l-12,-9+wave);c.lineTo(-l-10,9+wave);c.lineTo(-l+2,3);},'#facc15','#173f4c');
   ctx.strokeStyle='#bae6fd';ctx.lineWidth=.95;ctx.beginPath();ctx.moveTo(-14,8);ctx.quadraticCurveTo(0,11,13,3);ctx.stroke();
  }else if(kind==='butterfly'){
   ctx.strokeStyle='#f6edbc';ctx.lineWidth=1;for(let x=-16;x<14;x+=5){ctx.beginPath();ctx.moveTo(x,-h);ctx.lineTo(x+9,h);ctx.stroke();}ctx.strokeStyle='#293638';ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(13,-h);ctx.lineTo(18,h);ctx.stroke();oval(ctx,-11,-4,6,7,'#f9edbe');oval(ctx,-11,-4,4,5,'#253c4c');
  }else if(kind==='minnow'||kind==='sardine'){
   ctx.strokeStyle='#f1f4df';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(-24,0);ctx.quadraticCurveTo(0,2,23,-1);ctx.stroke();if(kind==='sardine')for(let i=0;i<6;i++)oval(ctx,-17+i*5,-2.6,1,.8,'#346478');
  }else if(kind==='mandarin'){
   ctx.lineWidth=2;ctx.strokeStyle='#153f79';for(let i=0;i<4;i++){ctx.beginPath();ctx.ellipse(-15+i*9,Math.sin(i)*4,6,12,-.4,0,tau);ctx.stroke();ctx.strokeStyle='#57d8c5';ctx.lineWidth=1;ctx.stroke();ctx.strokeStyle='#153f79';ctx.lineWidth=2;}
  }else if(kind==='box'){
   // Subtle glossy amber honeycomb cells framed inside central saddle + rosy lip pout
   oval(ctx,-2,-9,11,3.5,'rgba(255, 255, 255, 0.25)');
   ctx.strokeStyle='rgba(180, 120, 32, 0.5)';ctx.lineWidth=.95;
   for(let row=0;row<2;row++)for(let col=0;col<3;col++){
    const x=-8+col*7.5+(row%2)*3.7,y=-3+row*6.5;
    ctx.beginPath();for(let i=0;i<6;i++){const a=i*tau/6;i?ctx.lineTo(x+Math.cos(a)*3.8,y+Math.sin(a)*3.8):ctx.moveTo(x+Math.cos(a)*3.8,y+Math.sin(a)*3.8);}
    ctx.closePath();ctx.stroke();oval(ctx,x,y,1.3,1.1,'rgba(254, 240, 138, 0.85)');
   }
  }else if(kind==='parrot'){
   for(let row=0;row<4;row++)for(let col=0;col<5;col++){const x=-21+col*8+(row%2)*4,y=-11+row*7;path(ctx,c=>{c.moveTo(x-3,y-3);c.quadraticCurveTo(x+7,y-1,x,y+4);c.quadraticCurveTo(x-5,y+1,x-3,y-3);},['#48b5ab','#819ee3','#e8be8a','#b1dfbe'][row], '#28587a88',.6);}
  }else if(kind==='flounder'){
   for(let i=0;i<19;i++)oval(ctx,Math.sin(i*2.4)*22,Math.cos(i*1.7)*9,1.5+(i%3)*.5,1, i%2?'#b8ad87':'#6d785e');
  }else if(kind==='damsel'){
   ctx.strokeStyle='#2167a2';ctx.lineWidth=1.1;for(let i=0;i<4;i++){ctx.beginPath();ctx.moveTo(-14+i*7,-h);ctx.lineTo(-11+i*7,h);ctx.stroke();}
  }else if(kind==='pip'){
   oval(ctx,-8,-1,5.5,6,'#e6ba69');oval(ctx,-8,-1,3.5,4,'#153b4c');for(let i=0;i<3;i++)oval(ctx,-7+i*7,7,1,.7,'#f7d38e');
  }
  ctx.restore();fan(ctx,l*.24,3,9,6+wave,finColor);
  if(kind==='parrot')path(ctx,c=>{c.moveTo(l-1,-4);c.lineTo(l+5,-1);c.lineTo(l,4);c.lineTo(l-2,1);},'#f1dfbf','#355267');
  ctx.strokeStyle='#183f4c88';ctx.lineWidth=.8;ctx.beginPath();ctx.moveTo(l*.5,-h*.5);ctx.quadraticCurveTo(l*.3,1,l*.55,h*.6);ctx.stroke();
  eye(ctx,l*.74,-h*.28,kind==='minnow'||kind==='sardine'?1.9:2.5);if(kind==='flounder')eye(ctx,l*.45,-h*.65,2.1);
  if(kind==='pip'){
   ctx.strokeStyle='#aa7c3f';ctx.lineWidth=1.4;ctx.beginPath();ctx.moveTo(13,2);ctx.lineTo(26,-12);ctx.lineTo(30,-4+wave);ctx.stroke();
   oval(ctx,30,1+wave,10,10,'#f6c76022');path(ctx,c=>{c.moveTo(26,-4+wave);c.lineTo(34,-4+wave);c.lineTo(34,6+wave);c.lineTo(26,6+wave);c.closePath();},'#e2a957','#816138');path(ctx,c=>{c.moveTo(28,-2+wave);c.lineTo(32,-2+wave);c.lineTo(32,4+wave);c.lineTo(28,4+wave);},'#fff2ac','#c3dec9',.7);
  }
  return true;
 }finally{ctx.restore();}
}
