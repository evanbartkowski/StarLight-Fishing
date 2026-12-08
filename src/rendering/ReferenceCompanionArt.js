// Original layered characters inspired by the user's seven silhouette references.
// Moving groups contain no nested groups: the world renderer separates them.
const p=(d,fill,extra='')=>`<path d="${d}" fill="${fill}" ${extra}/>`;
const e=(x,y,rx,ry,fill,extra='')=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" ${extra}/>`;
const line=(d,color,width=1,extra='')=>p(d,'none',`stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round" ${extra}`);
const shade=(color,factor)=>'#'+color.slice(1).match(/../g).map(c=>Math.min(255,Math.round(parseInt(c,16)*factor)).toString(16).padStart(2,'0')).join('');
const star=(x,y,r,color)=>p(`M${x} ${y-r} L${x+r*.28} ${y-r*.25} L${x+r} ${y} L${x+r*.28} ${y+r*.25} L${x} ${y+r} L${x-r*.28} ${y+r*.25} L${x-r} ${y} L${x-r*.28} ${y-r*.25}Z`,color,'stroke="none"');
const eye=(x,y,color,size=1)=>e(x,y,3.2*size,3.8*size,'#15283b','stroke="none"')+e(x+.5,y,1.3*size,2.2*size,color,'stroke="none"')+e(x-.7*size,y-1.5*size,.9*size,1.1*size,'#fff','stroke="none"');
const prism=['#81e4ef','#a9a2f3','#f3a6cf','#ffe4a0','#a6e4bd'];

function petals(x,y,r,color,light){return Array.from({length:5},(_,i)=>{const a=i*Math.PI*2/5;return e(x+Math.cos(a)*r*.5,y+Math.sin(a)*r*.5,r*.43,r*.26,color,`transform="rotate(${i*72} ${x+Math.cos(a)*r*.5} ${y+Math.sin(a)*r*.5})" stroke="none"`);}).join('')+e(x,y,r*.2,r*.2,light,'stroke="none"');}

// Marks are part of the pelt, cloth, or feathers, rather than a shared accessory.
function marking(v,x,y,r=8){
 const a=v.accent,l=v.light,b=v.body,id=v.id;
 if(/rose|sakura/.test(id))return petals(x,y,r,a,l)+p(`M${x+r} ${y+3}q6-4 4-8-6 0-4 8Z`,shade(a,.8));
 if(/moon|eclipse/.test(id))return p(`M${x+2} ${y-r}a${r} ${r} 0 1 0 0 ${r*2}a${r*.77} ${r*.77} 0 0 1 0 ${-r*2}Z`,a,'stroke="none"')+star(x+r,y-r*.6,2,l);
 if(/aurora/.test(id))return line(`M${x-r} ${y+3}Q${x-4} ${y-r} ${x+2} ${y-2}T${x+r} ${y-3}`,'#91f0ce',3,'opacity=".85"')+line(`M${x-r} ${y+6}Q${x-3} ${y-r+5} ${x+3} ${y+2}T${x+r} ${y+1}`,'#c5b5f2',2,'opacity=".8"');
 if(/storm/.test(id))return p(`M${x+2} ${y-r}l${-r*.8} ${r*1.15}h${r*.65}l-3 ${r} ${r*1.15} ${-r*1.3}h${-r*.7}Z`,a,'stroke="none"');
 if(/frost/.test(id))return line(`M${x-r} ${y}h${r*2}M${x-r*.5} ${y-r*.86}l${r} ${r*1.72}M${x+r*.5} ${y-r*.86}l${-r} ${r*1.72}M${x-r+2} ${y-3}l2 3-2 3M${x+r-2} ${y-3}l-2 3 2 3`,l,1.25);
 if(/verdant/.test(id))return p(`M${x-r} ${y+r*.5}Q${x-r} ${y-r} ${x+r} ${y-r*.7}Q${x+r} ${y+r} ${x-r} ${y+r*.5}Z`,a)+line(`M${x-r+2} ${y+r*.3}L${x+r-2} ${y-r*.5}M${x-1} ${y}v-4`,l,.8);
 if(/ember|dawn/.test(id))return p(`M${x} ${y-r}Q${x+r} ${y} ${x+r*.5} ${y+r*.6}Q${x} ${y+r} ${x-r*.5} ${y+r*.3}Q${x-r} ${y} ${x-r*.3} ${y-r*.4}Q${x-r*.4} ${y+2} ${x} ${y-r}Z`,a)+p(`M${x} ${y}q6 9-1 8-4-1 1-8Z`,l);
 if(/opal|prism/.test(id))return [0,1,2,3].map(i=>p(`M${x} ${y}L${x+Math.cos(i*Math.PI/2)*r} ${y+Math.sin(i*Math.PI/2)*r}L${x+Math.cos((i+1)*Math.PI/2)*r} ${y+Math.sin((i+1)*Math.PI/2)*r}Z`,prism[i],'stroke="none"')).join('')+star(x+2,y-2,2,l);
 if(/golden|solstice/.test(id))return e(x,y,r*.55,r*.55,a,'stroke="none"')+Array.from({length:8},(_,i)=>{const angle=i*Math.PI/4;return line(`M${x+Math.cos(angle)*r*.75} ${y+Math.sin(angle)*r*.75}L${x+Math.cos(angle)*r} ${y+Math.sin(angle)*r}`,l,1.3);}).join('');
 if(/tideglass/.test(id))return line(`M${x-r} ${y-3}q${r*.5} -5 ${r} 0t${r} 0M${x-r} ${y+3}q${r*.5} -5 ${r} 0t${r} 0`,a,1.5)+p(`M${x} ${y-r}l3 4-3 4-3-4Z`,l);
 if(/copper/.test(id))return line(`M${x-r} ${y+4}q0-${r*1.5} ${r} -${r}t${r} ${r}M${x-4} ${y+4}q0-7 5-7`,a,2)+e(x+5,y+5,2,1.4,shade(a,.75));
 if(/ivory/.test(id))return line(`M${x} ${y-r}q-8 5 0 15 8-10 0-15Zm0 0v15M${x-3} ${y-2}l3 3 3-3`,a,.9);
 return line(`M${x-r} ${y+3}L${x} ${y-r*.7}L${x+r} ${y+2}`,a,.8)+star(x-r,y+3,2.2,l)+star(x,y-r*.7,3,l)+star(x+r,y+2,2,l);
}

function scales(x,y,rows,cols,v,step=6){
 return Array.from({length:rows},(_,row)=>Array.from({length:cols},(_,col)=>{
  const sx=x+col*step+(row%2)*step*.5,sy=y+row*step*.7;
  return p(`M${sx} ${sy}q${step*.5} ${step*.8} ${step} 0q${-step*.5} -2 ${-step} 0Z`,(row+col)%3===0?v.light:shade(v.body,(row+col)%2?.85:1.08),`stroke="${v.accent}" stroke-opacity=".32" stroke-width=".55"`);
 }).join('')).join('');
}

function bunny(v,body){
 const b=v.body,l=v.light,a=v.accent,d=shade(b,.67),ear=/eclipse/.test(v.id)?a:'#eda4bc';
 return `<g class="bond-ears" style="transform-origin:76px 63px">${p('M63 69Q38 48 43 17Q46 7 54 19Q68 37 73 65Z',body)}${p('M77 62Q84 20 109 14Q118 13 112 30Q100 51 91 71Z',body)}${p('M61 54Q46 31 48 21Q61 31 67 58Z',ear)}${p('M88 57Q91 30 106 23Q103 40 94 57Z',ear)}${line('M48 22Q47 41 58 51',l,2)}${line('M101 25L92 49',l,1.5)}</g>`+
 p('M90 83Q117 80 119 112Q126 117 121 132Q112 141 91 132L70 134Q54 134 54 116L57 98Z',body)+
 p('M108 105Q120 88 133 100Q146 112 130 124L116 122Z',l)+p('M118 111l4-6 2 6 5-1-4 6',a,'opacity=".35"')+
 p('M51 57Q65 49 79 53Q101 57 103 80Q106 98 87 107Q67 115 49 104Q35 102 36 89Q32 79 42 72Q44 62 51 57Z',body)+
 p('M44 89Q54 83 65 89Q77 84 91 90Q95 101 80 107Q59 112 45 101Q40 96 44 89Z',l,'stroke="none"')+p('M76 111Q87 113 94 105L96 129Q85 135 76 129Z',l)+
 p('M54 105Q58 111 66 110L62 123Q55 126 51 121Z',d)+e(60,130,15,6,l)+e(103,133,17,6,l)+line('M53 130v3m5-3v4m39-3v4m6-4v4',d,.8)+
 eye(56,80,a,1.12)+eye(86,79,a,.95)+p('M66 91Q70 88 74 91Q73 94 70 95Q67 94 66 91Z','#aa7189','stroke="none"')+
 line('M70 95v2m0 0q-4 5-8 1m8-1q4 5 8 0','#a67e8b',.9)+e(48,92,5,2.5,ear,'opacity=".46" stroke="none"')+e(90,91,4,2,ear,'opacity=".38" stroke="none"')+
 line('M42 94l-7-1m8 4-7 2m54-5 7-2m-8 5 7 1',shade(l,.82),.7)+marking(v,74,65,5)+line('M62 59q8-4 15-2',l,1.4);
}

function fox(v,body){
 const l=v.light,a=v.accent,d=shade(v.body,.64);
 return `<g class="bond-tail" style="transform-origin:109px 99px">${p('M105 93Q123 89 128 72Q131 52 144 40Q143 64 149 79Q150 103 126 116L105 111Z',body)}${p('M144 40Q143 68 149 79Q150 97 134 108L136 92 127 97 130 81 123 87Q128 58 144 40Z',l)}${marking(v,133,84,10)}</g>`+
 p('M64 96Q70 97 69 109L60 127Q59 130 62 131Q66 132 64 136H49Q45 134 49 130L53 126 58 106Z',d)+
 p('M97 101Q111 103 109 114L105 123Q106 126 113 128Q118 130 115 135H103Q98 132 97 127L91 113Z',d)+
 p('M57 88Q74 70 95 83Q114 90 114 107L105 117 68 116Q52 109 57 88Z',body)+
 p('M69 99Q79 99 80 108L75 131Q75 134 79 135Q83 141 75 141H63Q58 140 61 135L65 130 65 111Z',body)+
 p('M98 98Q115 99 115 112Q114 120 111 123Q113 127 122 130Q128 133 126 138Q124 141 119 140H109Q104 137 103 132L96 122Q90 115 94 108Z',body)+
 p('M64 132Q69 134 76 132L75 135Q84 141 75 141H63Q58 140 61 135ZM112 128Q115 131 122 130Q128 133 126 138Q124 141 119 140H109L106 134Z',l,'stroke="none"')+
 line('M66 137v3m5-3v3m45-5 1 4m4-4 1 4',d,.7)+line('M105 105q7 2 5 9',l,1.4)+
 p('M56 81L62 93 72 96 67 103 77 110 65 117 59 108 50 111 53 99 44 96Z',l)+
 p('M35 76L32 34 47 49 53 53 68 37 67 77Q61 90 47 94L26 88 23 81Z',body)+
 p('M35 43L45 58 37 65ZM62 47L59 65 51 62Z',a)+p('M28 80L43 84 57 78 53 89 46 94 28 87Z',l)+
 p('M25 80l7 1-3 4-6-1Z','#263347')+eye(44,73,a,.86)+line('M48 90l-7 1',d,.85)+
 p('M57 58l5-5-1 11 6 3-7 3M70 84l8-7 1 8 8-5-1 10',l)+marking(v,85,99,8)+line('M42 53l-1 7m20-7-2 8',l,1.2);
}

function dragon(v,body){
 const l=v.light,a=v.accent,d=shade(v.body,.58),claw=/ember/.test(v.id)?'#ffe6ab':l;
 return `<g class="bond-tail" style="transform-origin:107px 107px">${p('M105 104Q132 104 140 77L145 58 151 54Q148 100 121 118L107 116Z',body)}${p('M142 67l-1-13 8-6 6 8-7 11Z',a)}${line('M115 111q21-9 28-30',l,1.3)}</g>`+
 p('M67 108L63 129 48 134 45 140 67 140 79 113M101 109L112 127 124 128 128 136 109 136 91 117Z',d)+
 `<g class="bond-wing" style="transform-origin:89px 96px">${p('M79 99Q81 61 89 30L143 41Q124 47 128 64Q108 60 112 80Q97 74 95 102Z',d)}${p('M89 34L137 42Q120 47 124 60Q106 58 108 75Q96 71 92 94Z',a)}${line('M89 31L80 97M89 31L128 64M89 31L112 80M89 31L95 101',l,1.6)}${marking(v,107,50,5)}</g>`+
 p('M55 90Q74 77 98 91Q119 100 110 118L75 122 52 109Z',body)+scales(71,93,3,5,v,6)+
 p('M57 107L51 128 37 132 34 139 57 138 69 116M96 111L104 133 91 138 90 143 112 142 116 132 108 110Z',body)+
 p('M35 134l-4 5 8-1 4-5m2 0-2 5 7-1 3-5M94 138l-4 5 8-1 3-5m5 0-3 5 7-1 3-5',claw)+
 p('M52 87Q39 69 47 56L64 54 74 65 69 85 63 96Z',body)+p('M60 85L74 99 94 108 88 119 71 117 52 99Z',l)+line('M58 94l12-1m-5 9 12-1m-2 10 11-1',d,.9)+
 p('M45 67L33 49 38 42 48 55 57 50 72 55 78 67 68 78 43 82 26 79 23 71 36 69Z',body)+
 p('M54 53L65 35 70 36 65 56M40 54L43 39 48 38 48 54',d)+p('M26 73L44 75 62 73 60 81 37 85 24 80Z',l)+
 eye(54,67,'#ffe480',.95)+e(29,73,1.8,1.3,d,'stroke="none"')+line('M27 80l22 1 9-3',d,1)+
 p('M69 57l8 0-5 9 8 3-9 6',a)+marking(v,92,99,7);
}

function griffin(v,body){
 const b=v.body,l=v.light,a=v.accent,d=shade(b,.58),gold=/storm/.test(v.id)?'#ecd286':/copper/.test(v.id)?'#d99858':'#e6b552';
 const featherColor=i=>/copper/.test(v.id)?[b,'#b7653e',a,l][i%4]:i%3===0?l:b;
 const wing=(near)=>{
  const base=near?'M78 93Q54 60 26 28L18 17Q56 23 84 58L96 89Z':'M91 89Q101 54 93 24L105 14Q131 48 112 82Z';
  return `<g class="bond-wing" style="transform-origin:88px 88px">${p(base,body)}${Array.from({length:6},(_,i)=>near?p(`M${76-i*2} ${88-i*4}Q${36-i*2} ${77-i*7} ${23-i} ${32+i*6}L${37+i} ${43+i*8}Q${53+i} ${53+i*5} ${84-i} ${78-i*2}Z`,featherColor(i)):p(`M${96+i} ${82-i*4}Q${119-i} ${67-i*5} ${109+i*.6} ${25+i*6}L${103+i} ${39+i*4}Z`,featherColor(i))).join('')}${line(near?'M23 24Q53 44 82 82':'M105 22Q116 52 102 78',a,1.8)}</g>`;
 };
 return wing(false)+`<g class="bond-tail" style="transform-origin:63px 108px">${line('M65 108Q35 135 27 112Q21 99 29 93',b,5)}${p('M29 93Q17 89 20 80Q35 80 35 91Z',a)}</g>`+
 p('M66 107L56 131 48 134 48 139 64 139 77 112M93 111L96 131 110 135 114 130 105 106Z',d)+
 e(82,104,30,17,body)+p('M67 108L68 132 61 137 62 142 78 141 83 111M101 105L110 125 120 129 119 136 108 136 95 113Z',body)+
 p('M110 125l10 1 5 8h-17ZM62 137h15l-2 5H60Z',gold)+line('M113 130l1 5m5-5 1 5M65 138v4m6-4v4',d,.8)+
 p('M81 96L78 83 84 61 100 58 116 74 109 91 102 95 103 106 92 103 84 110Z',l)+
 p('M82 76L83 58 92 44 104 47 112 42 118 56 116 73 105 81 91 82Z',l)+
 p('M111 64Q124 60 134 69L128 77 124 71 115 74Z',gold)+eye(107,62,a,.83)+line('M100 56l12 0',d,1.4)+
 p('M84 74l6 3-3 8 8-3-1 10 8-4 0 9-11-3-9 3Z',shade(l,.88))+wing(true)+marking(v,82,107,6);
}

function fairy(v,body){
 const b=v.body,l=v.light,a=v.accent,d=shade(b,.65),skin=/nebula/.test(v.id)?'#d5b6d7':/solstice/.test(v.id)?'#f0c5a1':'#f2d7cb',hair=/solstice/.test(v.id)?'#ae623c':/nebula/.test(v.id)?'#4b345f':'#7777b5';
 return `<g class="bond-wing" style="transform-origin:80px 77px">${p('M70 76Q31 25 19 31Q13 54 48 83L66 91Q31 75 27 95Q34 113 68 100ZM90 76Q129 25 141 31Q147 54 112 83L94 91Q129 75 133 95Q126 113 92 100Z',l,'opacity=".76"')}${p('M25 37L57 75 35 59ZM135 37L103 75 125 59ZM32 94L63 96 42 102ZM128 94L97 96 118 102Z',a,'opacity=".65"')}${line('M22 34L65 82M138 34L95 82M31 96L67 96M129 96L93 96',b,.9)}</g>`+
 `<g class="bond-tail" style="transform-origin:79px 61px">${p('M61 53Q47 67 55 89L49 103 67 96 71 73 95 72Q89 95 113 102L104 88Q116 66 99 44Z',hair)}${line('M59 62Q52 79 61 88M102 59Q110 79 101 88',l,1.2)}</g>`+
 line('M74 109L70 130 62 137M88 109L91 130 98 137',skin,5)+
 p('M69 126l7 2-5 14-13-2 2-5 7 0ZM88 128l7-2 2 9 7 0 1 5-13 2Z',d)+
 line('M69 78L55 94 42 89M91 77L104 89 118 76',skin,4)+
 p('M72 72L88 72 94 94 107 116 93 114 84 122 76 115 62 120 55 111 65 93Z',body)+
 p('M68 91L77 96 64 111 72 113 81 98 89 116 96 112 87 95 93 90 82 85Z',a)+line('M76 99l-5 12m11-12 7 13',l,1)+
 p('M69 73L80 79 91 73 87 88 73 88Z',d)+p('M75 65L85 65 86 74Q80 79 74 74Z',skin)+
 p('M64 49L55 46Q55 54 64 58M96 49L105 46Q105 54 97 58',skin)+
 p('M64 46Q65 32 80 33Q95 33 97 48L95 59Q91 70 80 72Q69 70 65 60Z',skin)+
 p('M64 48Q64 65 80 71Q68 72 65 61Z',shade(skin,.91),'stroke="none"')+
 p('M61 52Q56 28 78 30Q99 26 101 48L96 58Q94 47 87 39Q82 45 73 47L70 42Q67 50 61 52Z',hair)+
 line('M68 37q7-5 13-4m9 3q7 4 8 11',shade(hair,1.2),1.2)+
 p('M68 53Q72 49 77 53Q74 58 69 55ZM84 53Q89 49 93 53Q90 58 85 55Z','#fff3eb','stroke="none"')+
 eye(73,53,a,.7)+eye(88,53,a,.7)+line('M68 52q4-3 9 0m7 0q5-3 9 0',shade(hair,.8),.8)+
 line('M69 48q4-2 7 0m9 0q4-2 7 0',hair,.7)+line('M80 56l-1 3 2 1',shade(skin,.78),.65)+
 line('M76 64q4 3 8 0','#b77c91',1.1)+e(68,60,3,1.5,'#e7a1b4','stroke="none" opacity=".5"')+e(92,60,3,1.5,'#e7a1b4','stroke="none" opacity=".5"')+
 marking(v,80,94,6)+(/solstice/.test(v.id)?petals(80,30,9,'#f5cc59','#735c47'):marking(v,81,30,6))+
 line('M111 98L130 61',d,2)+star(132,57,8,a)+star(132,57,3,l);
}

function kirin(v,body){
 const l=v.light,a=v.accent,b=v.body,d=shade(b,.58),horn=/golden/.test(v.id)?'#ffeab0':a;
 return `<g class="bond-tail" style="transform-origin:68px 106px">${p('M68 108Q34 126 23 107Q10 84 32 73Q43 67 42 56Q63 82 38 91Q27 98 44 106L61 99Z',body)}${line('M41 58Q52 79 33 85Q14 97 39 115',l,2)}${p('M42 56Q28 47 25 62Q18 77 34 81L31 68 41 71Z',a)}</g>`+
 p('M73 109Q79 112 77 121L64 129Q61 131 64 135L68 139 64 144 57 140Q51 132 55 125L65 114Z',d)+
 p('M75 86Q88 78 99 87L110 102Q113 107 109 110L104 112 99 101Q95 95 87 98Z',d)+
 p('M60 43Q43 34 39 48Q31 57 36 68Q31 80 43 90Q39 102 57 112L68 108Q56 93 57 79Q51 58 64 51Z',a)+
 line('M51 45Q39 50 46 63Q37 76 48 84Q44 96 59 102',l,1.7)+
 p('M61 53Q75 52 74 67Q70 81 79 87Q91 91 98 102Q109 116 99 126Q90 135 77 129Q66 127 64 117Q54 111 56 99Q59 87 55 77Q51 62 61 53Z',body)+
 p('M67 62Q64 77 75 88Q89 98 94 108Q99 118 89 125Q101 120 98 111Q94 98 80 92Q63 82 67 62Z',l,'stroke="none"')+
 scales(60,83,4,2,v,5)+scales(74,105,3,4,v,5)+
 p('M81 116Q91 113 94 120Q95 127 88 131L96 137 104 138 105 144H92Q84 141 77 134Q72 130 76 125Z',body)+
 p('M80 94Q92 87 102 95L115 108Q118 113 117 118L114 123 108 121 107 114 96 106Q90 104 86 108Z',body)+
 p('M104 105Q109 105 111 111L113 117 110 119 106 113 99 108Z',l,'stroke="none"')+
 p('M104 107Q107 105 110 105L115 111Q112 116 106 114ZM109 118L117 119 119 126Q113 130 108 125ZM98 138L105 138 107 145H96ZM59 136L66 139 64 146 55 142Z',shade(a,.58))+
 line('M110 110l1 4m3 8v5m-12 13v4m-41-5-2 4',l,.7)+
 p('M55 51L62 38 77 34 87 43 91 52 106 57 110 65 100 71 81 66 71 73 59 65Z',body)+
 p('M82 55L107 58 110 65 101 69 82 62Z',l)+eye(79,48,a,.9)+e(103,62,1.3,1.3,d,'stroke="none"')+
 p('M57 43L49 30 49 18 39 11 42 8 55 15 56 28 65 39ZM72 37L77 24 76 10 81 7 84 25 80 37Z',horn)+
 line('M52 21L39 23M80 22L94 14M51 30L37 31',horn,2.4)+
 line('M103 68Q127 64 133 75M102 70Q122 73 123 83',l,1)+
 p('M62 37Q49 35 46 45Q56 41 53 51Q47 56 53 65Q61 56 66 59Z',a)+marking(v,75,98,6);
}

function phoenix(v,body){
 const l=v.light,a=v.accent,b=v.body,d=shade(b,.62),iridescent=/prism/.test(v.id);
 const feather=(i)=>iridescent?prism[i%prism.length]:i%3===0?l:i%3===1?b:a;
 const wing=(side)=>{
  const x=n=>80+side*n;
  return `<g class="bond-wing" style="transform-origin:80px 87px">${p(`M${x(5)} 94Q${x(15)} 52 ${x(57)} 19L${x(63)} 26Q${x(60)} 53 ${x(41)} 75L${x(45)} 79 ${x(25)} 95Z`,body)}${Array.from({length:7},(_,i)=>p(`M${x(10+i)} ${91-i*2}Q${x(25+i*4)} ${77-i*3} ${x(57-i*3)} ${26+i*5}L${x(54-i*2)} ${49+i*5}Q${x(37-i)} ${79+i} ${x(15+i)} ${99-i}Z`,feather(i))).join('')}${line(`M${x(8)} 93Q${x(28)} 53 ${x(55)} 27`,l,1.6)}</g>`;
 };
 return `<g class="bond-tail" style="transform-origin:80px 103px">${Array.from({length:5},(_,i)=>{const x=32+i*23;return p(`M${73+i*3} 100Q${x-8} 122 ${x} ${i%2?150:143}Q${x+13} 128 ${85+i} 105Z`,feather(i))+line(`M${80+i} 108Q${x+2} 130 ${x+1} ${i%2?146:139}`,l,.9);}).join('')}</g>`+
 wing(1)+wing(-1)+p('M75 70Q62 88 68 105Q73 121 88 118Q101 108 94 94L86 77Z',body)+
 p('M73 85Q73 107 85 114L91 104 85 84Z',l)+p('M77 81Q61 72 64 57Q66 42 82 47L91 57 84 73Z',body)+
 p('M64 58L49 63 62 69 69 66Z',a)+eye(74,57,/dawn/.test(v.id)?'#ffe986':a,.75)+
 p('M67 48L60 31 72 39 80 21 84 42 97 32 91 53Z',a)+p('M75 42L80 29 81 46Z',l)+
 line('M73 116l-6 11m18-9 7 9M64 127h8m17 0h7',d,1.8)+marking(v,82,95,6);
}

export function referenceCompanion(v,body){
 const draw={bunny,fox,dragon,griffin,fairy,kirin,phoenix}[v.speciesId];
 return draw?draw(v,body):'';
}
