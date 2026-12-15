import {phoenixWing} from './CelestialLandmarks.js';
// Authored vector scenes share no raster downloads. Geometry is built once per card.
export const MASTERPIECE_COLLECTIONS = new Set(['ember-overture','lotus-court','winter-court','heavens-embrace','keepers-lantern']);
const star=(x,y,r,color)=>`<path d="M${x} ${y-r}Q${x+r*.16} ${y-r*.16} ${x+r} ${y}Q${x+r*.16} ${y+r*.16} ${x} ${y+r}Q${x-r*.16} ${y+r*.16} ${x-r} ${y}Q${x-r*.16} ${y-r*.16} ${x} ${y-r}" fill="${color}"/>`;
const plume=(x,y,length,angle,key)=>`<g transform="translate(${x} ${y}) rotate(${angle})"><path d="M0 0Q${-length*.22} ${-length*.4} 0 ${-length}Q${length*.2} ${-length*.42} 0 0Z" fill="url(#${key}-ivory)" stroke="#ead09a" stroke-width=".65"/><path d="M0 -3V${-length+7}" fill="none" stroke="#aa875b" stroke-opacity=".55" stroke-width=".55"/>${[.25,.4,.55,.7].map(v=>`<path d="M0 ${-length*v}L${-length*.08} ${-length*(v+.09)}M0 ${-length*v}L${length*.08} ${-length*(v+.09)}" stroke="#fdf6df" stroke-opacity=".6" fill="none" stroke-width=".5"/>`).join('')}</g>`;

export function masterpieceIllustration(c,key,{backdrop=false}={}) {
 if(!MASTERPIECE_COLLECTIONS.has(c.id))return null;
 const [a,b,gold,deep,water]=c.colors;
 let scene='',weather='';
 if(c.id==='ember-overture'){
  const wing=side=>phoenixWing(side,key);
  scene=`<g class="masterpiece-halo" fill="none" stroke="#e5a362"><circle cx="603" cy="139" r="107" stroke-opacity=".35"/><circle cx="603" cy="139" r="117" stroke-dasharray="1 9" stroke-opacity=".5"/><path d="M483 193Q603 270 723 193M490 76Q602 11 715 76" stroke-opacity=".4"/></g>${wing(-1)}${wing(1)}<g transform="translate(602 146)">${[-1,0,1].map((s,i)=>`<path d="M${s*7} 30Q${s*64+20} 100 ${s*59-10} ${117+i*8}Q${s*20} 91 ${s*3} 37Z" fill="url(#${key}-fire)" stroke="#efb56f" stroke-width=".8"/>`).join('')}<path d="M0 44Q-21 12-11-15Q-7-33 5-39Q17-43 21-32L34-27L20-22Q14-2 15 14Q18 34 0 44Z" fill="url(#${key}-gold)" stroke="#fff0bc"/><path d="M-6-24Q-22-49-12-61Q-7-45 2-41M3-36Q4-58 14-64Q11-45 13-36" fill="#ffca7c" stroke="#f4b568"/><circle cx="15" cy="-32" r="2" fill="#3e2035"/>${star(1,5,7,'#fff0c3')}<path d="M-5 31Q-7 49-22 53M6 32Q11 50 24 48" fill="none" stroke="#ffe2a0"/></g>`;
  weather=Array.from({length:18},(_,i)=>`<path class="masterpiece-ember" style="--delay:-${i*.61}s" d="M${390+i*24} ${220-(i%5)*32}q-5-11 2-18q2 9 7 14q-3 7-9 4Z" fill="${i%2?'#f7be78':'#fa7659'}" opacity=".6"/>`).join('');
 }else if(c.id==='lotus-court'){
  // Paired whorls are drawn from the outside inward, so the bloom stays symmetric.
  const petals=[[-81,112],[-58,136],[-36,150],[-17,159]].map(([angle,l])=>[-1,1].map(side=>`<g transform="rotate(${side*angle} 605 246)"><path d="M605 246Q562 ${225-l*.46} 605 ${246-l}Q648 ${225-l*.46} 605 246Z" fill="url(#${key}-petal)" stroke="#f3d6b0" stroke-width=".9"/><path d="M605 241Q595 ${239-l*.4} 605 ${257-l}" fill="none" stroke="#fff1e1" stroke-opacity=".42" stroke-width=".6"/></g>`).join('')).join('')+`<path d="M605 246Q558 175 605 98Q652 175 605 246Z" fill="url(#${key}-petal)" stroke="#f7dbc0"/><path d="M605 237V113" fill="none" stroke="#fff1e3" stroke-opacity=".35"/>`+[-1,1].map(side=>`<path d="M605 253Q${605+side*103} 251 ${605+side*144} 181Q${605+side*46} 194 605 253Z" fill="url(#${key}-petal)" stroke="#edd2b5" stroke-width=".9"/><path d="M605 250Q${605+side*80} 234 ${605+side*132} 188" fill="none" stroke="#f8e9d7" stroke-opacity=".4"/>`).join('');
  scene=`<circle cx="608" cy="115" r="66" fill="url(#${key}-moon)"/><circle cx="608" cy="115" r="55" fill="none" stroke="#eddfc6" stroke-opacity=".35"/><path d="M357 269Q387 201 407 235Q419 211 439 264M758 269Q776 202 802 243Q818 216 845 269" fill="#28454c" opacity=".65"/><g class="masterpiece-bloom">${petals}<ellipse cx="605" cy="246" rx="38" ry="8" fill="#f8dd9f"/>${Array.from({length:15},(_,i)=>`<path d="M${580+i*3.4} 245Q${580+i*3.4} 226 ${584+i*3} ${226+i%3*4}" fill="none" stroke="#fff0bf" stroke-width="1"/>`).join('')}${[-1,1].map(s=>`<path d="M605 260Q${605+s*153} 200 ${605+s*188} 259Q${605+s*87} 295 605 260Z" fill="#3c7c78" stroke="#a0c9b4" stroke-width=".9"/><path d="M605 260Q${605+s*92} 247 ${605+s*174} 259" stroke="#bad3af" stroke-opacity=".55" fill="none"/>`).join('')}</g><path d="M378 267Q374 218 350 190M357 199L374 197M364 213L386 205" fill="none" stroke="#abbdac" stroke-width="1.2"/>${[0,1,2].map(i=>`<g transform="translate(${351+i*8} ${190+i*18})"><path d="M0 0Q-17-22-22-7Q-17 3 0 0Q17-25 20-8Q15 4 0 0Z" fill="#ddaac9" stroke="#f5d7bf" stroke-width=".7"/></g>`).join('')}`;
  weather=Array.from({length:12},(_,i)=>`<path class="masterpiece-petal" style="--delay:-${i*.9}s" d="M${384+i*38} ${55+(i*43)%172}q-12-16-17-4q3 10 17 4Z" fill="${i%2?'#f3bad9':'#ffe6db'}" opacity=".55"/>`).join('');
 }else if(c.id==='winter-court'){
  weather=`<g class="masterpiece-aurora" fill="url(#${key}-aurora)"><path d="M233 22Q410 134 570 29T925 38V108Q757 17 582 92T233 53Z"/><path d="M302 3Q452 72 602 10T920 6V44Q772 33 592 47T302 25Z" opacity=".55"/></g>`;
  const tower=(x,y,h,s=1)=>`<g transform="translate(${x} ${y}) scale(${s})" stroke="#d2eff4" stroke-width=".8"><path d="M-22 0L-17 ${-h*.8}L0 ${-h}L17 ${-h*.8}L22 0Z" fill="url(#${key}-ice)"/><path d="M0 ${-h}V0M-17 ${-h*.8}L17 ${-h*.8}M-11 ${-h*.65}L0 ${-h*.8}L11 ${-h*.65}V-8H-11Z" fill="none" stroke-opacity=".55"/>${star(0,-h-8,4,'#f8e1ac')}<path d="M-7 -16V${-h*.54}Q0 ${-h*.65} 7 ${-h*.54}V-16Z" fill="#d8f4ff" fill-opacity=".37"/></g>`;
  scene=`<circle cx="620" cy="96" r="55" fill="url(#${key}-moon)"/><path d="M340 270L404 210L440 242L490 174L531 235L590 143L664 245L712 182L762 231L811 203L867 270Z" fill="#29475f" stroke="#8ab5d1" stroke-opacity=".4"/>${tower(514,270,123)}${tower(719,270,135)}${tower(571,270,165)}${tower(663,270,165)}${tower(617,270,208)}<path d="M539 270V227Q618 146 695 227V270H669V233Q618 179 565 233V270Z" fill="url(#${key}-ice)" stroke="#d4dfe4"/><path d="M579 270V237Q618 195 657 237V270M585 270V240Q618 206 651 240V270" fill="#364865" stroke="#a7cbd8" stroke-width=".8"/><path d="M618 217V269M590 243H646" fill="none" stroke="#f7e2b8" stroke-opacity=".45"/>${[438,785,367].map((x,i)=>`<g class="masterpiece-lantern" style="--delay:-${i*1.7}s" transform="translate(${x} ${96+i*28})"><path d="M0-23V-10M-8-9L0-15L8-9V9L0 14L-8 9Z" fill="#92b6cd" fill-opacity=".35" stroke="#e6d8b2" stroke-width=".8"/>${star(0,0,4,'#fff2cd')}</g>`).join('')}`;
 }else if(c.id==='heavens-embrace'){
  const wing=side=>`<g transform="translate(616 137) scale(${side} 1)"><path d="M9 22Q42-40 158-87Q149-26 117 8Q75 56 9 39Z" fill="#7e8cab" fill-opacity=".4" stroke="#dec99b" stroke-opacity=".45" stroke-width=".8"/>${Array.from({length:12},(_,i)=>{const rx=17+i*2,ry=29-i*.5,ex=160-i*7,ey=-91+i*10;return plume(rx,ry,Math.hypot(ex-rx,ry-ey),Math.atan2(ex-rx,ry-ey)*180/Math.PI,key);}).join('')}${Array.from({length:8},(_,i)=>plume(12+i*4,23-i*1.5,66-i*3,39+i*5,key)).join('')}</g>`;
  scene=`<g fill="none" stroke="#e9d5aa"><circle class="masterpiece-halo" cx="616" cy="124" r="110" stroke-opacity=".35"/><circle cx="616" cy="124" r="119" stroke-opacity=".25" stroke-dasharray="1 10"/>${Array.from({length:12},(_,i)=>{const r=i*Math.PI/6;return `<path d="M${616+Math.cos(r)*125} ${124+Math.sin(r)*125}L${616+Math.cos(r)*136} ${124+Math.sin(r)*136}" stroke-opacity=".3"/>`;}).join('')}</g>${wing(-1)}${wing(1)}<g stroke="#c6ae7d" stroke-width=".9">${marbleFigure(key)}<path d="M568 246H664V255H568ZM559 255H673V266H559ZM550 266H682V276H550Z" fill="url(#${key}-marble)"/><path d="M567 260H665M576 250H656M559 271H673" fill="none" stroke="#edd49f"/></g>${star(602,143,4,'#fff3c6')}<path d="M574 165Q616 193 660 165" fill="none" stroke="#ead5a2" stroke-width=".8"/>`;
  weather=`<g class="masterpiece-rays" fill="url(#${key}-ray)"><path d="M591 0L404 270H484L618 0ZM629 0L710 270H792L643 0Z"/></g>`;
 }else{
  scene=`<path d="M359 274Q401 219 474 246Q511 199 549 227Q598 214 644 246Q720 225 780 273Z" fill="#263d51" stroke="#b7bdaf" stroke-opacity=".3"/><path d="M491 276L513 125H559L582 276Z" fill="url(#${key}-stone)" stroke="#d3c7a9"/><path d="M505 125V87H568V125ZM499 87L537 57L575 87Z" fill="#243a52" stroke="#e3cd9c"/><path d="M510 91H563V119H510Z" fill="#f9d58c" fill-opacity=".7" stroke="#e8ddba"/><path d="M526 90V121M548 90V121M518 130L503 273M550 130L566 273" fill="none" stroke="#f3dfae" stroke-opacity=".45"/><path d="M523 254V225Q537 207 550 225V254Z" fill="#213246" stroke="#a5b7b6"/><path d="M530 148H545V168H530ZM527 185H548V201H527Z" fill="#eacb88" fill-opacity=".6" stroke="#abaaa0"/><path d="M526 57H548M537 57V45M492 125H581" fill="none" stroke="#e9d3a2" stroke-width="1.3"/><g class="masterpiece-beacon" fill="url(#${key}-beacon)"><path d="M529 104L241 25V184Z"/><path d="M544 104L886 19V184Z"/></g>${[615,689,742].map((x,i)=>`<g transform="translate(${x} ${253+i*7})"><path d="M-30 0V-31L0-50L29-31V0Z" fill="#30455a" stroke="#c2bdac" stroke-width=".8"/><path d="M-35-29L0-55L35-29M-31 1H32" fill="none" stroke="#d5c69f" stroke-width="1.4"/><path d="M-18-10V-25H-7V-10ZM9-9V-25H19V-9Z" fill="#f5cb7e" fill-opacity=".8"/><path d="M-4 0V-19H4V0" fill="none" stroke="#b5c8c9"/></g>`).join('')}<path d="M603 275Q555 283 535 266Q526 263 530 248" fill="none" stroke="#baaa86" stroke-width="2"/><g fill="none" stroke="#d8d7c6" stroke-width="1"><path d="M770 91Q782 81 793 91Q805 78 818 86M683 60Q693 53 703 60Q712 51 723 58"/></g><g transform="translate(408 269)"><path d="M-36 0Q0 13 39 0L29 14H-23Z" fill="#5e6267" stroke="#e0c695"/><path d="M0-48V3M-3-43Q-30-24-28-8L-3-11ZM4-40L25-12H4Z" fill="#d7c59e" fill-opacity=".6" stroke="#d6c9a9" stroke-width=".7"/></g>`;
  weather=`<g class="masterpiece-lantern" transform="translate(808 215)"><path d="M0-35Q-12-47-16-34M-16-34V-14M-22-14H-10V2L-16 7L-22 2Z" fill="#eac887" fill-opacity=".75" stroke="#e9d5a4" stroke-width=".9"/></g>`;
 }
 const stars=Array.from({length:48},(_,i)=>star(15+(i*137.3)%870,10+(i*71.9)%242,i%9===0?2.2:.8,i%3? a:gold)).join('');
 const waves=Array.from({length:19},(_,i)=>`<path class="masterpiece-ripple" style="--delay:-${i*.43}s" d="M${i%3*39} ${280+i*8}Q220 ${271+i*8} 450 ${282+i*8}T${900-i%4*27} ${281+i*8}" fill="none" stroke="${i%3?water:gold}" stroke-width="${i%4?.65:1.2}" opacity="${.14+i%4*.045}"/>`).join('');
 return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 440" class="celestial-poster collection-masterpiece" data-masterpiece="${c.id}" ${backdrop?'aria-hidden="true"':`role="img" aria-label="${c.name} illustrated collection"`}><defs>
 <linearGradient id="${key}-sky" x2=".5" y2="1"><stop stop-color="${deep}"/><stop offset=".6" stop-color="#101b32"/><stop offset="1" stop-color="${water}" stop-opacity=".55"/></linearGradient>
 <radialGradient id="${key}-glow"><stop stop-color="${b}" stop-opacity=".55"/><stop offset="1" stop-color="${deep}" stop-opacity="0"/></radialGradient>
 <radialGradient id="${key}-moon"><stop stop-color="#f5e9d4" stop-opacity=".75"/><stop offset=".75" stop-color="${a}" stop-opacity=".15"/><stop offset="1" stop-color="${a}" stop-opacity="0"/></radialGradient>
 <linearGradient id="${key}-fire" x2=".3" y2="1"><stop stop-color="#ffe2a0"/><stop offset=".4" stop-color="#e88f51"/><stop offset="1" stop-color="#6b3050"/></linearGradient>
 <linearGradient id="${key}-gold" x2="1" y2="1"><stop stop-color="#fff2c9"/><stop offset=".4" stop-color="#facb7b"/><stop offset="1" stop-color="#b85840"/></linearGradient>
 <linearGradient id="${key}-petal" x2=".2" y2="1"><stop stop-color="#fff0e9"/><stop offset=".43" stop-color="#dc98bb"/><stop offset="1" stop-color="#754f81"/></linearGradient>
 <linearGradient id="${key}-ice" x2="1" y2=".3"><stop stop-color="#7292b0"/><stop offset=".5" stop-color="#bcdbdf" stop-opacity=".55"/><stop offset="1" stop-color="#526f97"/></linearGradient>
 <linearGradient id="${key}-aurora" x2=".1" y2="1"><stop stop-color="#78e9cf" stop-opacity=".05"/><stop offset=".5" stop-color="#8ccbc9" stop-opacity=".45"/><stop offset="1" stop-color="#b392d8" stop-opacity=".03"/></linearGradient>
 <linearGradient id="${key}-marble" x2="1" y2=".1"><stop stop-color="#9695ad"/><stop offset=".38" stop-color="#f5ecdc"/><stop offset=".7" stop-color="#d6cbbc"/><stop offset="1" stop-color="#a3a2ba"/></linearGradient>
 <linearGradient id="${key}-ivory" x2="1" y2=".8"><stop stop-color="#fbf2df"/><stop offset=".45" stop-color="#cfd2e4"/><stop offset="1" stop-color="#8e9abb"/></linearGradient>
 <linearGradient id="${key}-stone" x2="1" y2="0"><stop stop-color="#5d6b79"/><stop offset=".38" stop-color="#c1c4b8"/><stop offset="1" stop-color="#4c6077"/></linearGradient>
 <linearGradient id="${key}-ray" x2="0" y2="1"><stop stop-color="#ffefc5" stop-opacity=".2"/><stop offset="1" stop-color="#f2d8ad" stop-opacity="0"/></linearGradient>
 <radialGradient id="${key}-beacon"><stop stop-color="#ffdf9d" stop-opacity=".35"/><stop offset="1" stop-color="#f3d0a5" stop-opacity="0"/></radialGradient>
 <linearGradient id="${key}-sea" x2="0" y2="1"><stop stop-color="${water}" stop-opacity=".15"/><stop offset="1" stop-color="${deep}"/></linearGradient><clipPath id="${key}-water"><rect y="275" width="900" height="165"/></clipPath></defs>
 <rect width="900" height="440" fill="url(#${key}-sky)"/><ellipse class="masterpiece-light" cx="603" cy="152" rx="284" ry="211" fill="url(#${key}-glow)"/><g class="masterpiece-stars" opacity=".65">${stars}</g>${weather}<g id="${key}-scene">${scene}</g><rect y="275" width="900" height="165" fill="url(#${key}-sea)"/><g clip-path="url(#${key}-water)" opacity=".2"><use href="#${key}-scene" transform="translate(0 385) scale(1 -.4)"/></g>${waves}<path d="M0 275H900" stroke="${a}" stroke-opacity=".35" stroke-width=".7"/><path d="M25 25H84M25 25V69M875 25H816M875 25V69M25 415H84M25 415V371M875 415H816M875 415V371" fill="none" stroke="${gold}" stroke-opacity=".28" stroke-width=".7"/></svg>`;
}

// Bounded, inexpensive motion for canvas previews (SVG image snapshots are static).
export function drawMasterpieceAtmosphere(ctx,id,w,h,t) {
 if(!MASTERPIECE_COLLECTIONS.has(id))return;
 const ember=id==='ember-overture',lotus=id==='lotus-court',winter=id==='winter-court',divine=id==='heavens-embrace';
 ctx.save();
 const x=w*.67,y=h*.33,r=w*.27,g=ctx.createRadialGradient(x,y,0,x,y,r);
 const rgb=ember?'255,161,83':lotus?'239,174,210':winter?'136,221,235':divine?'255,225,163':'255,211,133';
 g.addColorStop(0,`rgba(${rgb},${.045+Math.sin(t*.7)*.02})`);g.addColorStop(1,`rgba(${rgb},0)`);ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2);
 for(let i=0;i<18;i++){
  const p=(t*(ember?.06:lotus?.025:.015)+i/18)%1,xx=(i*137.3)%w+Math.sin(t*.35+i)*9,yy=ember?h*(.72-p*.65):h*p*.73;
  ctx.globalAlpha=Math.sin(p*Math.PI)*.55;ctx.fillStyle=`rgb(${rgb})`;ctx.save();ctx.translate(xx,yy);ctx.rotate(t*.3+i);
  ctx.beginPath();ctx.ellipse(0,0,lotus?3.2:ember?1.2:.9,lotus?1.4:ember?3:.9,0,0,Math.PI*2);ctx.fill();ctx.restore();
 }
 ctx.restore();
}

export function drawEmberPhoenix(ctx,x,y,r,t,colors) {
 const [light,enamel,gold]=colors;ctx.save();ctx.translate(x,y);ctx.scale(r/26,r/26);
 for(const side of [-1,1]){
  ctx.save();ctx.scale(side,1);ctx.rotate(Math.sin(t*.65)*.045);
  for(let i=0;i<7;i++){
   const ex=37-i*2.8-i*i*.23,ey=-29+i*5.7;ctx.fillStyle=i%3?enamel:light;ctx.strokeStyle=gold;ctx.lineWidth=.55;
   ctx.beginPath();ctx.moveTo(1,8);ctx.bezierCurveTo(10,-13+i*3,ex-10,ey+10,ex,ey);ctx.quadraticCurveTo(ex-3,ey+13,4,15);ctx.closePath();ctx.fill();ctx.stroke();
   ctx.beginPath();ctx.moveTo(5,9);ctx.quadraticCurveTo(14,-10+i*3,ex-3,ey+5);ctx.strokeStyle=light;ctx.lineWidth=.42;ctx.stroke();
  }ctx.restore();
  ctx.strokeStyle=light;ctx.lineWidth=.7;ctx.beginPath();ctx.moveTo(side*2,13);ctx.bezierCurveTo(side*18,24,side*17+Math.sin(t*.6)*2,32,side*7,39);ctx.stroke();
 }
 ctx.fillStyle=gold;ctx.beginPath();ctx.moveTo(0,18);ctx.bezierCurveTo(-10,0,-5,-10,3,-13);ctx.quadraticCurveTo(8,-13,8,-9);ctx.lineTo(13,-7);ctx.lineTo(6,-4);ctx.quadraticCurveTo(11,9,0,18);ctx.fill();
 ctx.fillStyle=light;ctx.beginPath();ctx.ellipse(0,3,2,5,0,0,Math.PI*2);ctx.fill();ctx.restore();
}

export function marbleFigure(key){
 return `<g fill="url(#${key}-marble)" stroke="#837987" stroke-width=".68">
   <path d="M610 112Q614 122 598 125Q588 126 586 142L568 157L561 154L567 166Q583 161 600 143Q611 159 598 171Q585 187 590 205L580 243L648 244Q637 203 641 186Q641 177 632 167Q624 156 635 139L651 159Q661 168 675 152L670 148L660 153Q647 126 630 124L622 120V110Z"/>
   <path d="M591 133Q606 141 636 126L631 136Q610 149 591 133M595 144Q619 155 632 139M601 151Q617 164 629 148" fill="none"/>
   <path d="M595 124Q584 132 594 155L577 244Q613 253 654 243Q636 214 642 186L628 159Q612 154 605 141Z"/>
   <path d="M596 128Q598 157 631 166Q597 169 592 144M594 154Q609 180 637 176Q612 186 596 165M597 172Q600 193 584 244M605 178Q619 200 594 245M627 180Q617 193 629 245M638 183Q627 210 646 243" fill="none" stroke="#9892ac" stroke-width="1.7"/>
   <path d="M593 125Q590 154 633 168M592 159Q612 182 638 175" fill="none" stroke="#ffdfa1" stroke-width="2"/>
   <g transform="rotate(12 616 105)">
    <path d="M605 95Q608 80 627 92Q634 102 622 115Q614 125 607 113Z"/>
    <path d="M626 94Q606 85 606 105Q598 111 605 120Q588 116 598 101Q600 82 614 83Q638 80 633 106Q631 114 644 119Q631 127 624 115Q633 101 616 94Z" fill="url(#${key}-ivory)"/>
    <path d="M601 114Q595 94 614 87M627 91Q637 107 630 111L637 118M607 102L613 101M619 101Q623 99 626 102M608 104Q611 107 613 104M619 104Q622 106 625 103M616 104L614 109H617M613 112Q616 114 620 111" fill="none"/>
   </g></g><ellipse cx="616" cy="73" rx="25" ry="6" fill="none" stroke="#ffe4a7" stroke-width="1.6"/>`;
}
