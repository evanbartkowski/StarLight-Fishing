const shinyPalettes = {
  bunny:['#7162ad','#fff5d0','#ffbfa1'], otter:['#e5d4ff','#fff9e9','#bda0ff'], wisp:['#f2b5e3','#fff7e1','#ffca74'], moth:['#376880','#d8fff0','#f7d18a'], fox:['#333858','#eee1ff','#ffca8a'], griffin:['#66868b','#fff0d2','#f5b6de'], fairy:['#edc28a','#fff8e1','#96e9eb'], dragon:['#535b80','#fff1cb','#88f0dc'], kirin:['#e6a3b7','#fff3d6','#aae9ef'], phoenix:['#72c6d5','#f4fffb','#c2a7ff'],
};
export function companionAppearance(variant, appearance) {
  const stage = Math.max(0, Math.min(3, appearance.growthStage || 0));
  const colors = appearance.shiny && shinyPalettes[variant.speciesId];
  const look={...variant,...(colors?{body:colors[0],light:colors[1],accent:colors[2]}:{})};
  const blend=(a,b,t)=>'#'+a.slice(1).match(/../g).map((c,i)=>Math.round(parseInt(c,16)*(1-t)+parseInt(b.slice(1+i*2,3+i*2),16)*t).toString(16).padStart(2,'0')).join('');
  const tint=['#a5c3d0','#99cafa','#a6e5d6','#dfc4ff'][stage];
  return {...look,body:blend(look.body,tint,[0,.09,.15,.23][stage]),light:blend(look.light,'#fff6df',stage*.035),accent:blend(look.accent,tint,stage*.12),stage};
}

// Species-specific additions change the silhouette at every growth milestone.
// Moving groups contain no nested groups so the sprite layer extractor stays exact.
export function evolutionIllustration(v, body) {
  const s = v.stage; if (!s) return { behind:'', front:'' };
  const c = v.accent, l = v.light;
  const path = (d, fill=body, extra='') => `<path d="${d}" fill="${fill}" ${extra}/>`;
  const line = (d, color=c, width=2) => path(d,'none',`stroke="${color}" stroke-opacity=".9" stroke-width="${width}" stroke-linecap="round"`);
  const gem = (x,y,r=5) => path(`M${x} ${y-r} L${x+r*.6} ${y} L${x} ${y+r} L${x-r*.6} ${y}Z`,c)+line(`M${x} ${y-r} V${y+r}`,l,.8);
  let behind='', front='';
  switch(v.speciesId) {
    case 'bunny':
      front = path('M53 101 L52 116 L65 111 L72 125 L81 114 L91 125 L98 111 L109 116 L106 101 Q80 115 53 101Z',l)+gem(81,116,4+s);
      if(s>=2) behind += `<g class="bond-ears">${path('M51 66 Q13 12 30 9 Q50 9 64 64 M98 64 Q123 6 140 14 Q152 30 109 73',body)}${line('M34 20 Q38 34 51 51 M134 25 Q127 39 115 53',l,3)}</g>`;
      if(s>=3) front += path('M71 45 Q81 28 94 39 Q80 35 81 46 Q83 53 90 53 Q74 61 71 45Z',c)+line('M55 120 Q40 124 42 138 M106 119 Q121 126 119 138',l,3);
      break;
    case 'otter':
      behind = path('M48 91 Q29 112 48 132 L60 121 L63 96 M107 91 Q132 111 115 134 L101 120 L99 96',body);
      front = path('M53 94 Q80 108 107 94 L104 106 Q80 122 56 106Z',l)+[68,80,92].map(x=>gem(x,107,3+s)).join('');
      if(s>=2) behind += `<g class="bond-tail">${path('M104 115 Q145 120 138 72 Q158 115 140 133 L111 140Z')}${line('M127 127 Q141 110 141 94',l,3)}</g>`;
      if(s>=3) front += path('M57 55 L55 36 L68 48 L80 29 L94 48 L105 36 L103 56Z',l)+gem(80,43,6);
      break;
    case 'wisp':
      behind = `<g class="bond-flame">${path('M39 108 Q2 84 21 58 Q19 83 42 78 M118 104 Q155 81 138 52 Q138 78 116 74',c)}</g>`;
      front = gem(82,76,7+s)+line('M58 120 Q80 138 105 120',l,2);
      if(s>=2) behind += path('M58 48 L49 17 L68 29 L80 7 L93 29 L113 17 L103 48Z',c)+path('M67 37 L80 20 L93 37Z',l);
      if(s>=3) front += [40,120].map(x=>line(`M${x} 68 V110`,c,2)+gem(x,115,6)).join('');
      break;
    case 'moth':
      behind = `<g class="bond-wing">${path('M49 53 Q4 11 9 46 L22 78 L7 91 L30 95 L18 128 L60 117 M111 53 Q156 11 151 46 L138 78 L153 91 L130 95 L142 128 L100 117',c)}</g>`;
      front = gem(80,87,5+s);
      if(s>=2) behind += `<g class="bond-tail">${path('M49 111 Q20 142 35 155 L64 112 M111 111 Q140 142 125 155 L96 112',l)}${line('M46 129 L40 144 M114 129 L120 144',c,3)}</g>`;
      if(s>=3) front += `<g class="bond-wing">${[39,121].map(x=>path(`M${x-11} 57 Q${x} 30 ${x+11} 57 Q${x} 82 ${x-11} 57Z`,l)+gem(x,57,7)).join('')}</g>`;
      break;
    case 'fox':
      behind = `<g class="bond-tail">${path('M69 123 Q19 150 13 115 Q8 89 33 71 Q20 109 65 106Z')}${path('M33 71 Q14 78 13 101 L30 99Z',l)}</g>`;
      if(s>=2) behind += `<g class="bond-tail">${path('M92 119 Q142 151 152 126 Q162 100 140 68 Q149 109 96 102Z')}${path('M140 68 Q158 78 155 104 L142 100Z',l)}</g>`;
      front = path('M58 105 L54 120 L69 115 L80 134 L90 116 L105 123 L101 105 Q80 119 58 105Z',l);
      if(s>=3) { behind += `<g class="bond-tail">${path('M75 123 Q27 139 12 142 Q26 155 57 148 L81 129 M91 124 Q132 134 147 145 Q128 159 102 145Z',c)}</g>`; front+=gem(81,59,9)+gem(80,123,6); }
      break;
    case 'griffin':
      behind = path('M64 55 L48 20 L68 35 L78 8 L89 35 L108 19 L97 58Z',c);
      front = path('M57 89 L59 109 L70 102 L80 117 L91 102 L104 108 L101 90 Q80 106 57 89Z',l);
      if(s>=2) behind += `<g class="bond-wing">${path('M56 83 L9 70 L17 58 L3 47 L18 38 L13 18 Q49 29 66 71 M104 83 L151 70 L143 58 L157 47 L142 38 L147 18 Q111 29 94 71',body)}${line('M20 30 L50 67 M140 30 L110 67',l,3)}</g>`;
      if(s>=3) behind+=`<g class="bond-tail">${path('M99 118 Q149 135 149 99 Q158 140 132 149 L98 132',c)}</g>`;
      break;
    case 'fairy':
      behind = `<g class="bond-wing">${path('M68 85 Q6 49 6 12 Q45 21 74 72 M92 85 Q154 49 154 12 Q115 21 86 72',l,'opacity=".8"')}</g>`;
      front = path('M67 104 L45 132 L68 128 L80 143 L93 128 L117 132 L93 104 L80 120Z',body)+gem(80,120,5+s);
      if(s>=2) behind+=`<g class="bond-tail">${path('M59 55 Q26 74 44 146 Q49 107 70 95 M99 55 Q131 74 116 146 Q110 108 91 95',body)}</g>`;
      if(s>=3) front += [57,69,81,93,105].map((x,i)=>gem(x,29-Math.sin(i/4*Math.PI)*15,4)).join('');
      break;
    case 'dragon':
      behind = path('M57 58 Q26 32 36 10 Q39 32 71 43 M96 45 Q125 34 124 9 Q140 34 104 61',c);
      front = [98,109,120].map(y=>gem(82,y,4+s*.7)).join('');
      if(s>=2) behind += `<g class="bond-wing">${path('M58 89 Q32 9 4 12 L11 54 L25 48 L29 79 L43 67 L48 97 M102 89 Q128 9 156 12 L149 54 L135 48 L131 79 L117 67 L112 97',body)}${line('M7 15 L48 81 M153 15 L112 81',l,2)}</g>`;
      if(s>=3) { behind += `<g class="bond-tail">${path('M107 115 Q151 148 151 111 L142 95 L158 106 Q166 143 137 154 L108 140',c)}</g>`; front+=path('M52 57 L44 69 L58 68 M109 57 L118 70 L105 67',l); }
      break;
    case 'kirin':
      behind=line('M43 23L34 10M61 21L73 6M39 17L28 14M67 15L79 12',c,2.2);
      front=path('M70 87Q88 82 108 92L104 99Q87 94 74 99Z',l)+gem(87,94,4+s);
      if(s>=2)behind+=path('M55 47Q77 43 81 65Q76 83 87 97Q68 99 67 79Q72 61 55 56Z',l)+line('M63 51Q79 59 73 76',c,1.6);
      if(s>=3){behind+=line('M34 10L31 3M73 6L85 3M28 14L21 8',l,1.6);front+=gem(49,48,4)+[67,106].map(x=>gem(x,126,3)).join('');}
      break;
    case 'phoenix':
      behind=`<g class="bond-tail">${path('M66 101Q3 140 11 157Q36 131 75 118',v.body)}${path('M96 101Q157 140 149 157Q124 131 85 118',l)}${line('M63 113Q36 134 21 146M98 114Q125 134 139 146',c,1.4)}</g>`;
      front=path('M69 44L53 20 73 31 80 4V40Z',v.body)+path('M80 40V4L87 31 107 20 93 44Z',l)+gem(80,31,4+s);
      if(s>=2)behind+=`<g class="bond-wing">${path('M63 76Q38 11 3 6L10 28 3 41 22 42 16 59 39 61 34 79 59 94Z',v.body)}${path('M97 76Q122 11 157 6L150 28 157 41 138 42 144 59 121 61 126 79 101 94Z',l)}${line('M12 15Q35 33 53 72M148 15Q125 33 107 72',c,1.8)}</g>`;
      if(s>=3)behind+=`<g class="bond-tail">${[38,60,100,122].map(x=>path(`M80 107Q${x} 119 ${x} 151Q${x+14} 131 85 107`,x<80?v.body:l)+gem(x,145,4)).join('')}</g>`;
  }
  return { behind, front };
}
