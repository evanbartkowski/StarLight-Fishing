// Vectors in the 900×440 collection frame. Keep the left third quiet for card text.
const repeat=(n,draw)=>Array.from({length:n},(_,i)=>draw(i)).join('');
const star=(x,y,r)=>`<path stroke="none" transform="translate(${x} ${y}) scale(${r})" d="M0-1Q.09-.1 1 0Q.09.1 0 1Q-.09.1-1 0Q-.09-.1 0-1" fill="#fff8d7"/>`;
function glow(key,color){
  return `<defs><radialGradient id="${key}-bloom"><stop stop-color="${color}"/><stop offset=".32" stop-color="${color}" stop-opacity=".46"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></radialGradient></defs>`;
}
export function nocturne(key){
  const bell=(x,y,size,angle)=>`<g transform="translate(${x} ${y}) rotate(${angle}) scale(${size})">
    <circle r="105" fill="url(#${key}-bloom)" opacity=".5"/>
    ${repeat(10,i=>{
      const x=i*10-45, d=90+38*Math.cos(i*1.62);
      return `<path d="M${x} -8q${12-i*2} 31 ${.08*x} 48t${x*.35} ${d*.43}t-9 35" fill="none" stroke="${i%2?'#a7fff5':'#e9bcff'}" opacity=".74" stroke-width="${i%3?.95:1.6}"/>`;
    })}
    ${[-1,1].map(side=>`<g transform="scale(${side} 1)"><path d="M6-4C46 40-7 50 14 76S8 121 4 139C14 100-11 93 1 71S23 37 6-4" fill="#d29bff" fill-opacity=".44" stroke="#eceaff"/>
    <path d="M22 0C2 43 54 66 25 100Q50 86 29 46T22 0" fill="#9cf5f5" fill-opacity=".52" stroke="#94dbff"/></g>`).join('')}
    <path d="M-59 0C-55-96 53-96 59 0Q45 16 29 3Q15 21 0 6Q-17 21-29 3Q-43 17-59 0" fill="url(#${key}-bell)" stroke="#bafffa" stroke-width="2"/>
    <ellipse cy="-2" rx="57" ry="11" fill="#1a326e" fill-opacity=".46" stroke="#fff0ff"/>
    ${repeat(7,i=>`<path d="M0-70Q${(i-3)*19}-59 ${(i-3)*16} 1" stroke="#ddfcff" stroke-opacity=".62" fill="none"/>`)}
    ${repeat(15,i=>`<circle cx="${-54+i*7.7}" cy="${2+7*Math.sin(i*.224)}" r="1.7" fill="#ffddff"/>`)}
    <ellipse cy="-20" rx="36" ry="29" fill="url(#${key}-bloom)"/>
    ${star(0,-25,18)}${star(-28,-39,6)}${star(36,-22,4)}</g>`;
  return glow(key,'#87fff1')+`<defs>
    <radialGradient id="${key}-bell" cx=".42" cy=".78" r=".76"><stop stop-color="#faffff"/><stop offset=".34" stop-color="#67d8ed" stop-opacity=".75"/><stop offset=".73" stop-color="#9478ed" stop-opacity=".62"/><stop offset="1" stop-color="#e0fff7"/></radialGradient>
    <linearGradient id="${key}-shaft" x2="0" y2="1"><stop stop-color="#d4fffa" stop-opacity=".45"/><stop offset="1" stop-color="#75baff" stop-opacity="0"/></linearGradient></defs>
    ${repeat(10,i=>`<path d="M${427+i*39} 0h${6+i%4*5}l${i*12-150} 351h-${42+i%3*6}Z" fill="url(#${key}-shaft)"/>`)}
    <ellipse cx="643" cy="-12" rx="260" ry="83" fill="url(#${key}-bloom)" opacity=".68"/>
    ${bell(409,171,.42,16)}${bell(794,113,.52,14)}${bell(703,182,.36,-12)}${bell(573,130,1.18,-9)}
    ${repeat(17,i=>star(368+(i*137)%479,36+(i*71)%277,i%4?2:5))}`;
}
export function volcano(key){
  return glow(key,'#ff8435')+`<defs><linearGradient id="${key}-basalt" x2=".18" y2="1"><stop stop-color="#ad5545"/><stop offset=".4" stop-color="#553243"/><stop offset="1" stop-color="#17142b"/></linearGradient></defs>
    <ellipse cx="587" cy="113" rx="240" ry="175" fill="url(#${key}-bloom)"/>
    <path d="M233 275L394 181L427 191L481 147L551 259L716 167L747 184L821 134L900 213V281H233" fill="#562e40"/>
    <path d="M269 277L420 217L502 161L550 102L579 107L599 100L631 105L678 155L691 178L769 231L884 277Z" fill="url(#${key}-basalt)" stroke="#ff9766"/>
    <path d="M551 104L519 167L420 217L504 161ZM557 121L528 207L391 257L506 197ZM612 120L673 219L745 256L658 183ZM627 108L692 199L762 228L680 162" fill="#251e35" opacity=".82"/>
    <path d="M422 260L508 199L533 170L510 212ZM625 115L696 209L667 186ZM579 115L558 185L568 205L541 250L554 207L542 186Z" fill="#ff9765" opacity=".43"/>
    <ellipse cx="588" cy="105" rx="91" ry="36" fill="url(#${key}-bloom)"/>
    ${[9,4,1.4].map((w,i)=>`<path d="M548 103L573 111L597 104L628 107M572 111L557 146L564 159L531 198L513 204L484 235L434 268M596 105L617 154L611 164L642 204L650 229L721 268M539 193L534 221L515 250M619 156L651 170L674 207L703 222" fill="none" stroke="${['#ff4b1866','#ff6825','#fff3ae'][i]}" stroke-linejoin="round" stroke-width="${w}"/>`).join('')}
    ${repeat(10,i=>`<ellipse cx="${592+i*10}" cy="${89-i*10}" rx="${23+i*5}" ry="19" fill="#4d3045" opacity=".34"/>`)}
    ${repeat(29,i=>`<circle cx="${482+i*73%210}" cy="${23+i*41%79}" r="${.6+i%4*.36}" fill="#ffcd83"/>`)}
    <path d="M551 99Q509 29 486 74M598 101Q617 4 670 73M578 106Q566 38 547 45" fill="none" stroke="#ffc178" stroke-width="1.5"/>
    ${repeat(16,i=>`<path d="M${444+(i*59)%286} ${245+i%5*5}l${i%2?-32:29} -6" stroke="#f68f6c" opacity=".34"/>`)}
    <ellipse cx="574" cy="280" rx="234" ry="19" fill="url(#${key}-bloom)" opacity=".67"/>`;
}
export function hourglass(key){
  return glow(key,'#bc96ff')+`<defs><linearGradient id="${key}-quartz"><stop stop-color="#b3cbff"/><stop offset=".26" stop-color="#61478f"/><stop offset=".54" stop-color="#232948"/><stop offset="1" stop-color="#b2bbff"/></linearGradient></defs>
  <g transform="translate(601 145)">
    <circle r="173" fill="url(#${key}-bloom)" opacity=".63"/>
    ${[-1,1].map(s=>`<g transform="scale(${s} 1)" fill="none" stroke="#a99bd1" opacity=".66">
    <path d="M103 124V29Q124-61 159 29V124M111 124V35Q134-31 151 35V124M172 129V-24L195-67L216-24V126M96 104H239M140 116H300"/>
    <path d="M96-69L129-119L196-88L229-110L265-52" stroke-dasharray="2 3"/>${star(129,-119,6)}${star(196,-88,4)}${star(229,-110,7)}</g>`).join('')}
    <g fill="none" stroke="#fae6b5"><circle r="119"/><circle r="111" stroke-dasharray="1 6"/><circle r="89" opacity=".6"/>
    <ellipse rx="168" ry="42" transform="rotate(-29)"/><ellipse rx="142" ry="41" transform="rotate(32)" opacity=".48"/>
    ${repeat(12,i=>`<path transform="rotate(${i*30})" d="M-3-114L0-97L3-114Z" fill="#dcc5a0"/>`)}</g>
    ${[-1,1].map(s=>`<g transform="scale(1 ${s})" stroke="#fce5ac">
    <path d="M-47-67C-48-24-6-18-4 0H4C6-18 48-24 47-67Z" fill="url(#${key}-quartz)" stroke-width="1.6"/>
    <path d="M-57 0V-61L-51-69H51L57-61V0M-56-75H56" stroke-width="3" fill="none"/>
    <path d="M-39-60Q-35-33-10-19" fill="none" stroke="#f1edff" stroke-width="2.6"/>
    ${star(0,-75,10)}${star(-57,-62,6)}${star(57,-62,6)}</g>`).join('')}
    <path d="M-37-49Q-9-41 38-49Q27-24 0-7Q-24-22-37-49M-39 63Q0 34 39 63Z" fill="#ffdc93"/>
    <path d="M0-22V54" stroke="#ffe9ad" stroke-width="2" stroke-dasharray="2 2"/>
    ${repeat(15,i=>star(-22+i*13%42,-56+i*7%18,1+i%3))}
    <circle r="32" fill="url(#${key}-bloom)"/>${star(0,0,13)}${star(-126,70,10)}${star(118,-71,9)}
  </g>`;
}
export function cherryTree(key){
  const clusters=[[610,134,1],[648,99,1.23],[679,64,1],[722,76,1.4],[757,52,1],[801,69,1.36],[840,103,1.3],[789,121,1],[735,113,.88],[668,157,.84],[595,193,.74],[840,173,.8],[541,141,.6]];
  return glow(key,'#ffbadd')+`<circle cx="643" cy="96" r="89" fill="url(#${key}-bloom)"/>
  <path d="M703 287Q790 241 735 181Q664 154 574 201Q609 166 715 155Q639 89 536 147Q585 81 709 126Q681 92 648 61Q728 94 760 153Q804 118 807 51Q836 104 778 175Q831 134 866 171Q824 149 788 197Q753 242 833 285Q791 261 763 275Z" fill="#51283e" stroke="#efb586" stroke-width="2"/>
  <path d="M762 261Q797 217 760 181L681 118M752 266Q785 216 747 181L664 172M746 152Q699 73 767 45M778 178Q791 99 867 105" stroke="#d59478" fill="none" stroke-width="2"/>
  <defs><g id="${key}-flowers">
  <path d="M-43 0Q-51-22-18-19Q-6-39 11-23Q34-31 36-9Q62 15 27 21Q18 33-3 21Q-27 31-32 12Q-55 20-43 0Z" fill="#a64b73"/>
  ${repeat(30,i=>{
    const x=Math.sin(i*2.4)*Math.sqrt(i)*7.4,y=Math.cos(i*2.4)*Math.sqrt(i)*4.7;
    return `<g transform="translate(${x} ${y}) rotate(${i*43}) scale(${.54+i%4*.17})"><path d="M0-4C-12-13 8-20 3-4C12-15 18-2 5 1C18 5 6 16 2 5C-1 17-14 10-5 3C-20 6-16-10 0-4" fill="${y>9?'#df779e':i%3?'#ffbbd1':'#fff0df'}"/><circle r="2.2" fill="#eb9d65"/></g>`;
  })}</g></defs>
  ${clusters.map(([x,y,s],i)=>`<use href="#${key}-flowers" transform="translate(${x} ${y}) rotate(${i%2?12:-15}) scale(${s})"/>`).join('')}
  ${repeat(24,i=>`<path d="M${420+(i*97)%429} ${112+(i*41)%149}q4-8 10-4q-3 7-10 4" fill="#ffc1d5" opacity=".76"/>`)}`;
}
export function phoenixWing(side,key){
  return `<g transform="translate(602 146) scale(${side} 1)">
    <path d="M0 34Q9-28 87-57L184-114Q171-17 54 62Z" fill="url(#${key}-fire)"/>
    ${repeat(12,i=>{
      const x=195-i*9- i*i*.28,y=-122+i*15,b=34+i*2;
      return `<path d="M10 27Q64 ${-48+i*6} ${x} ${y}Q${x-17} ${y+48} ${b} ${44+i*1.7}Z" fill="${['#a8394b','#d95039','#fa8039'][i%3]}" stroke="#ffc77d" stroke-width="1.2"/>
      <path d="M21 29Q74 ${-24+i*5} ${x-9} ${y+16}" stroke="#ffde96" stroke-width="1.7" fill="none"/>`;
    })}
    ${repeat(8,i=>`<path d="M6 19Q30 ${-44+i*7} ${94-i*6} ${-53+i*15}Q${59-i*2} ${2+i*9} 9 39" fill="url(#${key}-fire)" stroke="#ffe4a7"/>`)}
    <path d="M4 24Q20-33 91-57Q37-17 6 34Z" fill="#ffe4a2"/>
    ${star(47,-15,7)}${star(112,-48,5)}</g>`;
}
