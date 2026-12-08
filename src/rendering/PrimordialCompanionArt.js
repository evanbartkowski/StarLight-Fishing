// Original editable anatomy for the kirin, six-winged seraph and dual phoenix.
const p=(d,fill,extra='')=>`<path d="${d}" fill="${fill}" ${extra}/>`;
const e=(x,y,rx,ry,fill,extra='')=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" ${extra}/>`;
const line=(d,color,width=1)=>p(d,'none',`stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"`);
const shade=(hex,k)=>'#'+hex.slice(1).match(/../g).map(c=>Math.min(255,Math.round(parseInt(c,16)*k)).toString(16).padStart(2,'0')).join('');
const eye=(x,y,color)=>e(x,y,2.5,3.2,'#203044','stroke="none"')+e(x+.4,y,1,1.9,color,'stroke="none"')+e(x-.7,y-1.2,.7,.9,'#fff','stroke="none"');

export function seraphWings(v){
 let art='';
 for(const side of [-1,1]){
  const x=n=>80+side*n;
  art+=`<g class="bond-wing" style="transform-origin:80px 80px">`;
  for(let pair=0;pair<3;pair++){
   const y=pair===0?29:pair===1?71:106,tip=pair===0?61:pair===1?65:50,root=72+pair*13;
   art+=p(`M${x(8)} ${root}Q${x(30)} ${y-6} ${x(tip)} ${y}Q${x(tip+2)} ${y+20} ${x(35)} ${root+15}L${x(9)} ${root+12}Z`,v.light,'opacity=".92"');
   for(let f=0;f<5;f++)art+=line(`M${x(13+f*4)} ${root+8}Q${x(34+f*3)} ${y+15+f*2} ${x(tip-f*4)} ${y+6+f*4}`,f%2?v.body:v.accent,.8);
   art+=line(`M${x(10)} ${root+6}Q${x(33)} ${y+9} ${x(tip-4)} ${y+4}`,v.accent,1.2);
  }
  art+='</g>';
 }
 return art+e(80,22,17,4.5,'none',`stroke="${v.accent}" stroke-width="1.5"`)+e(80,22,11,2,'none',`stroke="${v.light}" stroke-width=".8"`);
}

export function kirinIllustration(v,body){
 const b=v.body,l=v.light,a=v.accent,d=shade(b,.65),hoof=shade(a,.58);
 const cloven=(x,y)=>p(`M${x} ${y}q5-2 9 0l1 7H${x-3}q-2-3 0-5Z`,hoof)+line(`M${x+3} ${y+2}v4`,l,.7);
 let scales='';for(let row=0;row<4;row++)for(let col=0;col<5;col++){const x=76+col*6+(row%2)*3,y=91+row*4.5;scales+=p(`M${x} ${y}q3 5 6 0q-3-2-6 0Z`,(col+row)%3?shade(b,1.1):l,`stroke="${a}" stroke-width=".55" stroke-opacity=".6"`);}
 return `<g class="bond-tail" style="transform-origin:115px 102px">${p('M113 96Q141 106 141 83Q139 69 146 58Q152 82 150 95Q146 117 119 115Z',body)}${p('M146 58Q136 54 137 69Q128 75 136 85Q138 75 144 78Q150 73 146 58Z',a)}${line('M143 64Q139 72 144 80Q151 101 124 109',l,1.5)}</g>`+
 // Far legs establish four separate limbs before the barrel and neck.
 p('M75 103Q81 104 80 114L77 132 79 136 75 141H64L65 136 70 131 69 111Z',d)+cloven(67,136)+
 p('M102 102Q115 105 111 115L102 124 111 131 105 139H94L95 135 101 130 95 123Q91 114 97 107Z',d)+cloven(96,137)+
 // A deer-like barrel, deep chest and upright, flowing dragon neck.
 p('M54 63Q66 61 69 73L73 84Q96 80 113 91Q127 100 119 113Q110 125 91 117L72 118Q55 114 54 99Q56 86 49 75L47 67Z',body)+
 p('M59 68Q67 78 63 90Q61 105 74 112L92 115Q71 122 60 108Q51 99 57 88L54 75Z',l,'stroke="none"')+scales+
 p('M64 101Q74 102 73 114L69 134Q70 137 67 141H55Q52 138 56 135L60 132 60 113Z',body)+cloven(57,137)+
 p('M107 100Q121 103 118 114Q116 120 106 124L115 132 110 140 102 142H95Q92 139 97 136L103 134 105 131 98 124Q92 115 99 106Z',body)+cloven(98,138)+
 line('M64 108L64 132M110 106Q116 113 108 118',l,1.3)+
 // Silk mane curves around the shoulder, with layered, flame-shaped locks.
 p('M57 49Q74 49 74 65Q72 79 79 88Q82 97 74 103Q70 94 65 90Q59 82 62 71Q63 61 54 58Z',a)+
 line('M62 54Q72 62 67 73Q65 84 74 93',l,1.5)+
 // Branched antlers and a small crystalline forehead horn.
 line('M45 48Q40 34 44 21L41 12M43 24L32 19M42 34L31 29M56 46Q62 33 61 19L67 10M62 24L75 18M59 34L71 30',a,3.6)+
 line('M44 44L43 24M58 42L62 23',l,1)+p('M35 47L33 28 43 44Z',l)+
 p('M36 53Q35 43 49 43Q64 45 63 58L67 66 58 67 50 76 30 76 23 70 26 64 36 61Z',body)+
 p('M28 65L46 64 50 70 43 76 28 73 23 70Z',l)+p('M52 48Q56 37 64 38L62 51 56 55Z',body)+
 p('M56 47L61 41 59 50Z',a)+eye(42,58,a)+e(27,69,1.3,1,hoof,'stroke="none"')+line('M27 73L39 74 44 72',d,.8)+
 line('M28 72Q16 72 13 80M30 74Q19 78 19 86',l,.8)+
 p('M49 77Q53 79 55 75Q55 84 48 85Z',a)+e(89,101,3.2,4,a,'stroke="none"')+line('M89 97v8M86 101h6',l,.7);
}

export function creationPhoenix(v,body){
 const dark=v.body,light=v.light,a=v.accent;
 const wing=side=>{
  const x=n=>80+side*n,fill=side<0?body:light,vein=side<0?light:dark;
  let out=`<g class="bond-wing" style="transform-origin:80px 86px">${p(`M${x(6)} 92Q${x(21)} 52 ${x(57)} 19L${x(65)} 25Q${x(63)} 58 ${x(38)} 82L${x(23)} 99Z`,fill)}`;
  for(let f=0;f<7;f++)out+=p(`M${x(12+f)} ${94-f*2}Q${x(36+f*2)} ${80-f*4} ${x(60-f*3)} ${27+f*5}Q${x(56-f*2)} ${62+f*4} ${x(21+f)} ${101-f}Z`,side<0?f%2?shade(dark,1.2):dark:f%2?shade(light,.88):light)+line(`M${x(18+f)} ${91-f}Q${x(34+f)} ${73-f*3} ${x(57-f*3)} ${34+f*5}`,vein,.65);
  return out+line(`M${x(9)} 92Q${x(28)} 54 ${x(56)} 25`,a,1.6)+'</g>';
 };
 let tail='<g class="bond-tail" style="transform-origin:80px 108px">';
 for(const side of [-1,1])for(let f=0;f<3;f++){const x=80+side*(18+f*16);tail+=p(`M${80+side*5} 101Q${x-side*5} 119 ${x} ${151-f*5}Q${x+side*12} 124 ${80+side*12} 105Z`,side<0?dark:light)+line(`M${80+side*6} 110Q${x} 129 ${x} ${145-f*5}`,a,.8);}
 tail+='</g>';
 return tail+wing(-1)+wing(1)+
 p('M80 56Q64 66 65 91Q63 112 80 122Z',body)+p('M80 56Q96 66 95 91Q97 112 80 122Z',light)+
 p('M80 40Q65 38 66 55Q66 69 80 73Z',body)+p('M80 40Q95 38 94 55Q94 69 80 73Z',light)+
 p('M67 45L61 25 73 35 80 16 80 42Z',dark)+p('M80 42V16L87 35 99 25 93 45Z',light)+line('M80 24V39',a,1)+
 eye(73,53,light)+eye(87,53,dark)+p('M76 61L80 69 84 61 80 58Z',a)+
 e(80,93,10,10,light)+p('M80 83a10 10 0 0 0 0 20a5 5 0 0 1 0-10a5 5 0 0 0 0-10Z',dark,'stroke="none"')+e(80,88,1.7,1.7,light,'stroke="none"')+e(80,98,1.7,1.7,dark,'stroke="none"')+
 line('M74 118l-6 9m18-9 6 9m-28 0h8m17 0h7',a,1.6);
}
