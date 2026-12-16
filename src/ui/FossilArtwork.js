// Original code-authored museum illustrations. The assembled exhibit and each
// fragment use the same anatomical paths; no stock bone glyphs or external art.
const bone='#eee2c4',shadow='#a89b7e',highlight='#fff8e5';
const path=(d,fill=bone,stroke=shadow,width=1.2)=>`<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${width}" stroke-linejoin="round"/>`;
const line=(d,width=3)=>path(d,'none',bone,width)+path(d,'none',highlight,Math.max(.65,width*.2));
const circle=(x,y,r,fill=bone)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${shadow}" stroke-width="1"/>`;
const arch=d=>path(d,'none',shadow,14)+path(d,'none',bone,10)+path(d,'none',highlight,2);
function teeth(start,end,side) {
  return Array.from({length:9},(_,i)=>{
    const x=start+(end-start)*i/8, t=Math.abs(x-160)/94;
    const y=side===1?28+49*t*t*t:145-22*t*t*t;
    const h=(1.1-t*.4)*(i%3===1?18:23);
    return `<g transform="translate(${x} ${y}) rotate(${side*(x-160)*.37}) scale(1 ${side*h/20})">`+
      path('M-6 0Q-5 -4 0 -2Q5 -4 6 0L5 4L3 6L4 7L2 10L3 11L0 20L-3 11L-2 10L-4 7L-3 6L-5 4Z',bone,'#917450',.82)+
      path('M-4 3Q0 1 4 3M-2 4L0 16','none','#bc905a',.8)+line('M2 4L0 15',.72)+'</g>';
  }).join('');
}
const upperTeeth=(a,b)=>teeth(a,b,1);
const lowerTeeth=(a,b)=>teeth(a,b,-1);
const vertebra=(x,y,size=3)=>path(`M${x-size} ${y-2} L${x-2} ${y-size-3} L${x+1} ${y-size-3} L${x+size} ${y-2} L${x+size} ${y+2} L${x+1} ${y+size} L${x-2} ${y+size} L${x-size} ${y+2}Z`,bone,shadow,.75)+circle(x,y,1,highlight);
export const FOSSIL_ASSEMBLIES={
  megalodonJaw:{name:'Megalodon jaw',pieces:['Left upper jaw','Right upper jaw','Left lower jaw','Right lower jaw'],boxes:['47 12 116 108','155 12 116 108','46 81 117 82','155 81 117 82'],parts:[
    arch('M65 109 Q59 22 157 23')+upperTeeth(74,149)+line('M69 79 L84 68 M91 43 L105 46',1),
    arch('M163 23 Q261 22 255 109')+upperTeeth(171,246)+line('M249 79 L236 68 M229 43 L215 46',1),
    arch('M63 109 Q64 149 157 150')+lowerTeeth(73,148)+line('M85 133 Q116 144 142 144',1),
    arch('M163 150 Q256 149 257 109')+lowerTeeth(172,247)+line('M178 144 Q215 143 239 131',1),
  ]},
  // Articulated head and thoracic shield with bony cutting blades, not tooth rows.
  dunkleosteus:{name:'Dunkleosteus placoderm armor',pieces:['Cranial shield','Orbital cheek plate','Shearing jaw plates','Thoracic armor'],boxes:['107 23 149 68','158 50 129 78','165 95 121 61','31 33 128 125'],parts:[
    path('M112 49Q128 26 150 27L184 30Q221 35 246 61L251 80 218 90 178 79 141 83 112 68Z')+
    path('M118 49Q139 29 158 32L178 35 157 58 130 66Z',highlight,'none')+
    path('M157 58L180 34Q215 39 242 63L212 66 196 82 176 78Z','#e1d1af')+
    path('M132 67L157 58 177 79M157 58L180 34M157 58L212 66 242 63M212 66L218 86','none',shadow,1.6)+
    line('M125 48Q137 35 152 33M185 36Q215 42 236 59M139 73L157 65 170 76',1.25)+
    [146,164,192,229].map((x,i)=>circle(x,43+(i%2)*8,1.2,'#c5b48e')).join(''),
    path('M176 71Q180 58 198 55L224 62 251 75Q267 81 281 91L277 101 260 109 239 115 211 106 185 111 167 91Z','#dfceac')+
    path('M203 63Q215 58 229 68L246 78 240 91 220 99 197 88Z',bone)+
    path('M182 86Q176 102 187 109L204 104 200 91Z','#c3ad89')+
    path('M199 73Q200 63 212 64Q226 65 227 76Q224 87 210 87Q198 85 199 73Z','#1c2d37',shadow,2)+
    path('M203 73Q204 68 211 68Q219 68 222 74','none',highlight,1.3)+
    path('M238 95Q257 96 280 92L275 104 261 111 237 112 208 104Z','#172a35',shadow,.8)+
    path('M240 83Q258 86 276 90L270 105 262 94 248 100 237 96Z',highlight)+
    path('M259 85l8 3-4 3-6-2Z','#736d5e','none')+
    path('M232 70L237 84 228 95 208 98M185 73L193 88 186 103','none',shadow,1.3)+
    line('M235 73L249 80 270 88M177 86L182 76',1.1)+circle(187,103,5,'#ab9777')+circle(187,103,2.6,bone),
    path('M180 104Q184 99 191 104L206 117 239 121 264 112 280 103Q282 120 269 132L235 148Q212 155 189 143L173 130Q168 120 175 110Z','#c8b38e')+
    path('M186 108L208 124Q234 135 259 120L276 111Q273 128 257 134L232 144Q211 148 190 137L178 126Z',bone)+
    path('M207 119L237 123 260 112 266 99 273 107 270 122 239 137 216 134Z',highlight)+
    path('M184 111Q184 126 201 134M201 140Q226 151 253 136M211 126L237 131 259 122','none',shadow,1.3)+
    line('M183 125Q196 140 216 143M243 140L264 130',1.4),
    path('M36 83Q41 59 68 44Q92 33 118 40L139 57 145 83 151 115Q150 137 128 151L89 151 61 140 37 121Z','#ccb893')+
    path('M41 83Q48 59 70 48L87 80 78 115 44 117Z','#e3d2af')+
    path('M72 46Q92 37 115 44L135 59 119 83 88 80Z',bone)+
    path('M87 84L118 87 136 66 141 91 146 115 128 145 111 123Z','#dbcaab')+
    path('M45 121L78 119 87 88 108 124 124 147 89 147 63 136Z','#bba580')+
    path('M70 47L88 82 78 118 45 120M88 82L119 85 136 61M88 82L110 124 127 148M110 124L145 116M78 118L88 147','none','#958869',1.7)+
    line('M47 82Q52 64 68 54M79 48Q96 42 113 46M123 88L139 79M94 96L109 121 133 116M49 125L65 136 82 142',1.25)+
    [[54,101],[62,97],[103,58],[111,60],[130,102],[124,109],[100,136]].map(([x,y])=>circle(x,y,1.2,'#aa9776')).join(''),
  ]},
  plesiosaur:{name:'Plesiosaur skeleton',pieces:['Skull and long neck','Spine and rib cage','Paddle limbs','Pelvis and tail'],boxes:['18 27 119 84','115 60 113 85','94 12 155 155','212 67 99 91'],parts:[
    path('M23 55 L36 42 L58 46 L67 59 L55 69 L32 69 L21 62Z')+circle(49,54,5,'#253543')+path('M24 62 L48 67 L62 61','none',shadow,2)+Array.from({length:14},(_,i)=>vertebra(65+i*4.2,60+i*.9+Math.sin(i*.17)*10,2.7)).join('')+line('M60 59 Q85 58 124 86',1.3),
    Array.from({length:16},(_,i)=>vertebra(124+i*5.8,84+Math.sin(i*.18)*4,3.2)).join('')+Array.from({length:12},(_,i)=>{const x=136+i*5.8,h=Math.sin((i+1)/13*Math.PI)*25+9;return line(`M${x} 85 Q${x-7} ${85-h} ${x+5} ${81-h} M${x} 90 Q${x-7} ${90+h} ${x+7} ${91+h}`,2.3);}).join('')+line('M139 122 Q175 137 205 115',1.8),
    [0,1,2,3].map(i=>{const x=i<2?139:207,side=i%2?-1:1,y=91+side*7,tx=x+(i<2?-21:18),ty=y+side*(i<2?45:36);return Array.from({length:5},(_,j)=>line(`M${tx+(j-2)*2} ${ty}l${(j-2)*3} ${side*(19-Math.abs(j-2)*2)}`,2.35)).join('')+circle(x,y,4)+line(`M${x} ${y} L${tx} ${ty}`,5)+path(`M${tx-4} ${ty-7} Q${tx-16} ${ty+side*9} ${tx-8} ${ty+side*19} Q${tx+7} ${ty+side*17} ${tx+5} ${ty-3}Z`)+line(`M${tx-3} ${ty+side*2} L${tx-5} ${ty+side*13} M${tx+1} ${ty+side*1} L${tx} ${ty+side*12}`,1.2);}).join(''),
    path('M213 84 L225 76 L235 88 L226 103 L211 100Z','#d7c7a8')+Array.from({length:16},(_,i)=>vertebra(229+i*4.6,90+i*.8+Math.sin(i*.11)*12,Math.max(1.4,3.3-i*.11))).join('')+line('M227 90 Q261 100 301 122',1.4),
  ]},
};
let plateNo=0;
function wrap(viewBox,title,body,part='assembly') {
  const id='ivory-'+(++plateNo);
  const ivory=body.replaceAll(`fill="${bone}"`,`fill="url(#${id})"`);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}" class="fossil-anatomy" role="img" aria-label="${title}" data-fossil-art="${part}"><title>${title}</title>
    <defs>
      <linearGradient id="${id}-light" x2=".25" y2="1"><stop stop-color="#fff8db"/><stop offset=".55" stop-color="#ddc392"/><stop offset="1" stop-color="#a67a4f"/></linearGradient>
      <pattern id="${id}" width="23" height="19" patternUnits="userSpaceOnUse">
        <rect width="23" height="19" fill="url(#${id}-light)"/>
        <path d="M2 11l4 -1 1 2 5 -3M6 10l-1 -3M17 15l4 -2M14 3l4 -1" fill="none" stroke="#764820" stroke-width=".7" opacity=".58"/>
        <circle cx="13" cy="14" r=".92" fill="#795737"/><circle cx="16" cy="12" r=".6" fill="#5f4428"/>
      </pattern>
    </defs><g stroke-linecap="round" stroke-linejoin="round">${ivory}</g></svg>`;
}
export function skeletonAssemblySVG(id,collected=4) {
  const design=FOSSIL_ASSEMBLIES[id];if(!design)return '';
  collected=Math.max(0,Math.min(4,Math.floor(collected)||0));
  const mount='<path d="M105 159V169 M215 159V169" stroke="#a5aa9c" stroke-width="3"/><path d="M62 170H258L269 180H51Z" fill="#203548" stroke="#647e87"/><path d="M99 180H222" stroke="#d1b57e" stroke-width="2"/>';
  return wrap('0 0 320 190',`${design.name}, ${collected} of 4 pieces reconstructed`,mount+design.parts.map((art,i)=>`<g data-anatomy-piece="${i}" opacity="${i<collected?1:.14}">${art}</g>`).join(''),id);
}
export function skeletonPieceSVG(id,index) {
  const design=FOSSIL_ASSEMBLIES[id];if(!design||!design.parts[index])return '';
  return wrap(design.boxes[index],design.pieces[index],design.parts[index],`${id}_${index}`);
}
