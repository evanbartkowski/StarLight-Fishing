// Original code-authored museum illustrations. The assembled exhibit and each
// fragment use the same anatomical paths; no stock bone glyphs or external art.
const bone='#eee2c4',shadow='#a89b7e',highlight='#fff8e5';
const path=(d,fill=bone,stroke=shadow,width=1.2)=>`<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${width}" stroke-linejoin="round"/>`;
const line=(d,width=3)=>path(d,'none',bone,width)+path(d,'none',highlight,Math.max(.65,width*.2));
const circle=(x,y,r,fill=bone)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${shadow}" stroke-width="1"/>`;
const arch=d=>path(d,'none',shadow,14)+path(d,'none',bone,10)+path(d,'none',highlight,2);
const upperTeeth=(start,end)=>Array.from({length:8},(_,i)=>{const x=start+(end-start)*i/7,y=27+Math.abs(x-160)*.27;return path(`M${x-5} ${y} L${x} ${y+18-Math.abs(x-160)*.06} L${x+5} ${y-1}Z`,highlight,shadow,.7);}).join('');
const lowerTeeth=(start,end)=>Array.from({length:7},(_,i)=>{const x=start+(end-start)*i/6,y=145-Math.abs(x-160)*.15;return path(`M${x-5} ${y} L${x} ${y-20+Math.abs(x-160)*.05} L${x+5} ${y}Z`,highlight,shadow,.7);}).join('');
const vertebra=(x,y,size=3)=>path(`M${x-size} ${y-2} L${x-2} ${y-size-3} L${x+1} ${y-size-3} L${x+size} ${y-2} L${x+size} ${y+2} L${x+1} ${y+size} L${x-2} ${y+size} L${x-size} ${y+2}Z`,bone,shadow,.75)+circle(x,y,1,highlight);
export const FOSSIL_ASSEMBLIES={
  megalodonJaw:{name:'Megalodon jaw',pieces:['Left upper jaw','Right upper jaw','Left lower jaw','Right lower jaw'],boxes:['47 12 116 108','155 12 116 108','46 81 117 82','155 81 117 82'],parts:[
    arch('M65 109 Q59 22 157 23')+upperTeeth(74,149)+line('M69 79 L84 68 M91 43 L105 46',1),
    arch('M163 23 Q261 22 255 109')+upperTeeth(171,246)+line('M249 79 L236 68 M229 43 L215 46',1),
    arch('M63 109 Q64 149 157 150')+lowerTeeth(73,148)+line('M85 133 Q116 144 142 144',1),
    arch('M163 150 Q256 149 257 109')+lowerTeeth(172,247)+line('M178 144 Q215 143 239 131',1),
  ]},
  dunkleosteus:{name:'Dunkleosteus armor',pieces:['Cranial shield','Orbital cheek plate','Shearing jaw plates','Thoracic armor'],boxes:['84 21 137 67','170 58 115 88','139 91 146 73','33 43 125 118'],parts:[
    path('M91 65 L112 31 L169 27 L215 61 L198 87 L143 83Z')+path('M112 31 L140 61 L169 27 M140 61 L143 83 M140 61 L198 87','none',shadow,2)+line('M120 35 L167 31 L201 58',1.5),
    path('M198 68 L240 74 L276 100 L251 117 L207 108 L181 88Z')+path('M219 80 L239 91 L230 108 L207 108Z','#d5c5a3')+circle(218,85,10,'#223544')+circle(217,83,4,'#152634')+path('M244 91 L256 99 L246 101Z','#26353c')+line('M236 77 L267 98',1.2),
    path('M164 103 L204 111 L251 109 L277 101 L262 135 L209 150 L160 138 L147 118Z','#d7c6a5')+path('M188 106 L205 96 L224 111 L250 101 L245 119 L211 131 L181 122Z',highlight)+path('M193 138 L220 132 L236 142 L250 127 L261 136 L211 150Z',bone)+line('M166 132 L207 143 L254 130',1.5),
    path('M39 89 L76 49 L113 56 L144 85 L151 134 L118 156 L76 139 L38 126Z','#d6c5a2')+path('M76 49 L91 91 L39 89 M91 91 L76 139 M91 91 L144 85 M91 91 L118 156','none',shadow,2.4)+line('M47 94 L80 98 L75 130 M103 99 L135 94 L139 130',1.2)+[61,108,124].map((x,i)=>circle(x,113-i*9,2,'#b2a17f')).join(''),
  ]},
  plesiosaur:{name:'Plesiosaur skeleton',pieces:['Skull and long neck','Spine and rib cage','Paddle limbs','Pelvis and tail'],boxes:['18 27 119 84','115 60 113 85','104 71 141 100','212 67 99 91'],parts:[
    path('M23 55 L36 42 L58 46 L67 59 L55 69 L32 69 L21 62Z')+circle(49,54,5,'#253543')+path('M24 62 L48 67 L62 61','none',shadow,2)+Array.from({length:14},(_,i)=>vertebra(65+i*4.2,60+i*.9+Math.sin(i*.17)*10,2.7)).join('')+line('M60 59 Q85 58 124 86',1.3),
    Array.from({length:16},(_,i)=>vertebra(124+i*5.8,84+Math.sin(i*.18)*4,3.2)).join('')+Array.from({length:12},(_,i)=>{const x=136+i*5.8,h=Math.sin((i+1)/13*Math.PI)*25+9;return line(`M${x} 85 Q${x-7} ${85-h} ${x+5} ${81-h} M${x} 90 Q${x-7} ${90+h} ${x+7} ${91+h}`,2.3);}).join('')+line('M139 122 Q175 137 205 115',1.8),
    [0,1,2,3].map(i=>{const x=i<2?139:207,side=i%2?-1:1,y=91+side*7,tx=x+(i<2?-21:18),ty=y+side*(i<2?45:36);return circle(x,y,4)+line(`M${x} ${y} L${tx} ${ty}`,5)+path(`M${tx-4} ${ty-7} Q${tx-16} ${ty+side*9} ${tx-8} ${ty+side*19} Q${tx+7} ${ty+side*17} ${tx+5} ${ty-3}Z`)+line(`M${tx-3} ${ty+side*2} L${tx-5} ${ty+side*13} M${tx+1} ${ty+side*1} L${tx} ${ty+side*12}`,1.2);}).join(''),
    path('M213 84 L225 76 L235 88 L226 103 L211 100Z','#d7c7a8')+Array.from({length:16},(_,i)=>vertebra(229+i*4.6,90+i*.8+Math.sin(i*.11)*12,Math.max(1.4,3.3-i*.11))).join('')+line('M227 90 Q261 100 301 122',1.4),
  ]},
};
function wrap(viewBox,title,body,part='assembly') {return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}" class="fossil-anatomy" role="img" aria-label="${title}" data-fossil-art="${part}"><title>${title}</title><g stroke-linecap="round" stroke-linejoin="round">${body}</g></svg>`;}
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
