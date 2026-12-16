import {BLOOM_TREASURES} from '../../functions/shared/CoralReefModel.js';
import { TREASURE_ITEMS } from '../data/TreasureData.js';

// Original vector drawings. One definition drives the ocean, haul, inventory and
// specimen view. Resolve by catalog ID so existing saves need no art migration.
const catalog = new Map(TREASURE_ITEMS.filter(item => !item.isCrate).map(item => [item.id, item]));
catalog.set('sunken_safe',{id:'sunken_safe',name:'Sunken Iron Safe',color:'#657c83',glow:'#c7d9d5'});
['Ancient tide coins','Amethyst cluster','Moonstone pendant','Petrified star coral','Explorer’s silver compass','Celestial fragment','A drowned astronomer’s tablet','Pearl-inlaid bracelet'].forEach((name,i)=>catalog.set(`hollow_treasure_${i}`,{id:`hollow_treasure_${i}`,name,color:['#c9b57c','#b49be0','#b4d7e8'][i%3],glow:'#d6eaf3'}));
catalog.set('hollow_lantern_trinket',{id:'hollow_lantern_trinket',name:'A Lantern for the Lost',color:'#8bd9d1',glow:'#c8f3eb'});
catalog.set('hollow_wishing_pearl',{id:'hollow_wishing_pearl',name:'The Quiet Wish',color:'#d4d8ec',glow:'#fff0d0'});
catalog.set('cavern_fossil_tooth',{id:'cavern_fossil_tooth',name:'Fossilized Cave Tooth',category:'treasure',color:'#e7dec8',glow:'#5eead4'});
catalog.set('cavern_pearl',{id:'cavern_pearl',name:'Cavern Moon Pearl',category:'treasure',color:'#cffafe',glow:'#67e8f9'});
catalog.set('cavern_opal',{id:'cavern_opal',name:'Tide-Washed Opal',category:'treasure',color:'#a5f3fc',glow:'#f0abfc'});
for(const item of BLOOM_TREASURES)catalog.set(item.id,item);
catalog.set('reef_conch_pearl',{id:'reef_conch_pearl',name:'Golden Conch Pearl',category:'treasure',color:'#fef08a',glow:'#fde047'});
catalog.set('reef_coral_comb',{id:'reef_coral_comb',name:'Carved Coral Haircomb',category:'treasure',color:'#fb7185',glow:'#fda4af'});
catalog.set('reef_brass_astrolabe',{id:'reef_brass_astrolabe',name:'Atoll Brass Compass',category:'treasure',color:'#f59e0b',glow:'#fef08a'});
catalog.set('reef_sun_amber',{id:'reef_sun_amber',name:'Sunlit Ambergris Sphere',category:'treasure',color:'#fb923c',glow:'#fde68a'});
const artworkId = item => {
  if (catalog.has(item?.id)) return item.id;
  if (catalog.has(item?.speciesId)) return item.speciesId;
  if (item?.isSunkenSafe || String(item?.id || '').startsWith('sunken_safe_')) return 'sunken_safe';
  const lowName = String(item?.name || '').toLowerCase();
  if (lowName === 'fossilized cave tooth') return 'cavern_fossil_tooth';
  if (lowName === 'cavern moon pearl') return 'cavern_pearl';
  if (lowName === 'tide-washed opal') return 'cavern_opal';
  return null;
};
const drawings = new Map(), svgCache = new Map(), paths = new WeakMap(), sprites = new Map();
const gold = '#e9bc68', ink = '#493b57', light = '#fff0c2';
const p = (d, fill = 'none', stroke = ink, width = 1.5, opacity = 1) => ({ d, fill, stroke, width, opacity });
const ellipse = (x, y, rx, ry, fill, stroke = ink, width = 1.5) => p(`M${x-rx} ${y}a${rx} ${ry} 0 1 0 ${rx*2} 0a${rx} ${ry} 0 1 0 ${-rx*2} 0`, fill, stroke, width);
const gem = (x, y, r, color) => [p(`M${x} ${y-r}l${r*.8} ${r*.6}l${-r*.25} ${r*1.15}l${-r*.55} ${r*.25}l${-r*.55} ${-r*.25}l${-r*.25} ${-r*1.15}Z`, color), p(`M${x} ${y-r}v${r*2}m${-r*.8} ${-r*1.4}h${r*1.6}`, 'none', light, .8)];
const lines = (d, stroke = gold, width = 1.5) => p(d, 'none', stroke, width);

function designFossil(shape, item) {
  const bone = '#ece4cd', boneMid = '#d5c9ab', boneDark = '#9d9078', rock = '#3a4252', rockEdge = '#64748b';
  const g = item.glow || '#5eead4', py = '#e5b84b';
  switch (shape) {
    case 'skull':
      return [
        p('M-27 12L-23-11L-6-23L18-19L27-3L21 17L-8 23Z', rock, rockEdge, 1.4),
        p('M-22 3C-23-13-11-22 6-19L23-7L25 2L14 9L5 6L-4 14L-18 11Z', bone, boneDark, 1.5),
        p('M-19-10Q-4-20 13-12', 'none', '#fff9eb', 1.2),
        ellipse(-4, -5, 6.2, 6.2, '#1a202c', boneDark, 1.3),
        ellipse(-5.2, -6.5, 2.2, 2.0, rock, 'none'),
        ellipse(15, -3, 2.4, 2.0, '#1a202c', boneDark, 1),
        p('M-15 8L-9 12L-2 8L4 13L11 7L17 11L22 3', 'none', boneDark, 1.3),
        ...[-7, 0, 7, 14].map(x => p(`M${x} 7l2 7l2.5-7Z`, '#fffaf0', boneDark, .7)),
        p('M-16 14Q-6 20 8 15', 'none', boneMid, 2.2),
      ];
    case 'jaw':
      return [
        p('M-26 11Q-20-16 0-20L24-12L26 12L5 24L-19 20Z', rock, rockEdge, 1.4),
        p('M-23-6Q-3 9 23-14L19 4Q-2 24-22 7Z', boneMid, boneDark, 1.5),
        p('M-20 4Q-2 19 16 1', 'none', boneDark, 1.1),
        ...[-17, -10, -3, 4, 11, 17].map((x, idx) => {
          const y = 1 - Math.abs(x) * .22 + (idx % 2 ? 0 : -1);
          return p(`M${x - 2.6} ${y}l2.6-12.5l2.8 11.5Z`, '#fffbf2', boneDark, .85);
        }),
        lines('M-13 9Q-1 14 11 5', '#fff8e7', 1.0),
      ];
    case 'tooth':
      return [
        p('M-24 12L-20-18L18-20L24 10L4 25L-16 20Z', rock, rockEdge, 1.4),
        p('M-19-16Q0-25 19-16L16-6Q0-12-16-6Z', '#8a7f70', '#57534e', 1.4),
        p('M-16-7Q0-13 16-7L0 24Z', '#f5efe0', boneDark, 1.5),
        p('M-4-7L0 21L7-7Z', '#ffffff60', 'none'),
        lines('M-13-4L-1 21M13-4L1 21', boneDark, 1.1),
        lines('M-11-14L-10-9M0-16V-11M11-14L10-9', '#57534e', 1.1),
      ];
    case 'ribcage':
    case 'skeleton':
      return [
        p('M-27 14L-24-13L-4-23L24-15L27 12L6 24L-20 21Z', rock, rockEdge, 1.4),
        lines('M-22 4Q-6-9 21-2', bone, 4.2),
        ...[-14, -7, 0, 7, 13].map((x, i) => {
          const h = 11 + (i % 3) * 2.5;
          return p(`M${x} ${-2 - (i < 2 ? 2 : 0)}q-6-${h * .7} 2-${h}M${x} 1q-4 ${h * .7} 3 ${h}`, 'none', '#f5eedc', 2.6);
        }),
        ellipse(-20, 4, 6.5, 5.2, bone, boneDark, 1.3),
        ellipse(-22, 3, 2, 2, '#1e293b', boneDark, .9),
        lines('M-18-8Q-4-17 12-12', 'none', boneDark, .8),
        p('M15 2l9-5M16 4l8 6', 'none', boneMid, 2.2),
      ];
    case 'vertebra':
      return [
        p('M-25 14L-21-16L4-25L25-12L23 16L0 25Z', rock, rockEdge, 1.4),
        p('M-6-10L-4-25H4L6-10L18-17L24-9L12 0L23 10L17 17L6 10L4 24H-4L-6 10L-18 17L-24 9L-12 0L-23-10L-17-17Z', bone, boneDark, 1.4),
        ellipse(0, 0, 10.5, 11.5, boneMid, '#fff8e8', 1.2),
        ellipse(0, 0, 4.8, 5.4, '#243242', boneDark, 1.1),
        ellipse(0, 0, 2.3, 2.6, g, 'none'),
      ];
    case 'spine':
      return [
        p('M-27 14L-23-16L4-24L27-11L22 18L-9 23Z', rock, rockEdge, 1.4),
        lines('M-21 10Q-8-14 6 2T22-12', boneDark, 2.2),
        ...[[-19, 8], [-12, -2], [-4, -4], [4, 2], [12, -1], [19, -9]].map(([x, y], i) =>
          p(`M${x - 4} ${y - 3}L${x} ${y - 9}L${x + 4} ${y - 3}L${x + 3} ${y + 5}L${x - 3} ${y + 5}Z`, i % 2 ? bone : boneMid, boneDark, 1)),
      ];
    case 'wing_bone':
      return [
        p('M-26 16L-24-10L0-24L25-14L23 15L-6 23Z', rock, rockEdge, 1.4),
        lines('M-20 12L-14-16L18-6', bone, 3.8),
        lines('M-14-16L-2 15M-10-14L8 12M-4-12L17 7M4-10L21 0', boneMid, 2.2),
        ellipse(-14, -16, 4.2, 3.6, '#fff8e8', boneDark, 1.2),
      ];
    case 'claws':
      return [
        p('M-25 14L-22-13L3-23L25-10L21 17L-11 23Z', rock, rockEdge, 1.4),
        p('M-18 14L-8 5L4 12L-10 20Z', boneMid, boneDark, 1.2),
        p('M-9 7C-17-6-8-22 6-20C-2-11-3-3-1 5Z', bone, boneDark, 1.3),
        p('M-2 7C-3-7 9-21 21-15C12-9 9-1 6 7Z', bone, boneDark, 1.3),
        p('M4 11C10 1 20-3 24 5C17 7 12 11 8 15Z', boneMid, boneDark, 1.1),
      ];
    case 'crab_carapace':
      return [
        p('M-25 14L-22-14L2-23L24-12L22 17L-9 23Z', rock, rockEdge, 1.4),
        p('M-18 5Q-18-17 0-17Q18-17 18 5Q9 10 0 8Q-9 10-18 5Z', bone, boneDark, 1.4),
        p('M-11 5L-7 16H7L11 5Z', boneMid, boneDark, 1.2),
        lines('M0 15V22M-7-9L-4-5M7-9L4-5M-12-2H12M-9 4H9', boneDark, 1.4),
      ];
    case 'turtle_shell':
      return [
        p('M-25 15L-22-13L0-23L23-12L23 16L-7 23Z', rock, rockEdge, 1.4),
        ellipse(0, 0, 18, 19, boneMid, boneDark, 1.6),
        p('M-7-10H7L12 0L7 11H-7L-12 0Z', bone, boneDark, 1.2),
        lines('M-7-10L-15-13M7-10L15-13M12 0H18M-12 0H-18M7 11L13 15M-7 11L-13 15', boneDark, 1.2),
      ];
    case 'trilobite':
      return [
        p('M-24 14L-21-14L0-23L22-14L23 15L0 24Z', rock, rockEdge, 1.4),
        ellipse(0, 1, 14, 18, boneMid, boneDark, 1.4),
        p('M-12-10Q0-22 12-10L15-4H-15Z', bone, boneDark, 1.3),
        lines('M0-10V18', boneDark, 2.2),
        ...[-5, 0, 5, 10, 14].map(y => lines(`M-11 ${y}Q0 ${y + 3.5} 11 ${y}`, boneDark, 1.3)),
        ellipse(-6, -11, 2.2, 2.0, '#1e293b', g, .9),
        ellipse(6, -11, 2.2, 2.0, '#1e293b', g, .9),
      ];
    case 'ammonite':
    case 'spiral':
    case 'nautilus':
      return [
        p('M-25 14L-22-14L0-23L24-13L22 16L-8 23Z', rock, rockEdge, 1.4),
        ellipse(0, 0, 18.5, 18, shape === 'nautilus' ? bone : '#c6974b', boneDark, 1.6),
        p('M14 4C19-12-1-21-11-6C-20 10 4 19 10 5C14-4 0-11-5-3C-8 4 5 8 4 1Q2-3 0 0', 'none', shape === 'nautilus' ? boneDark : py, 2.4),
        lines('M0-17V-10M13-11L8-6M16 4H9M-11-11L-6-6M-15 4H-8M0 16V9', shape === 'nautilus' ? '#fff8e8' : '#fef08a', 1.1),
      ];
    case 'coral':
      return [
        p('M-25 15L-22-14L4-23L24-12L21 18L-9 23Z', rock, rockEdge, 1.4),
        lines('M0 17V-3M0 7L-13-3L-17-14M-13-3L-12-16M0 2L12-6L16-17M12-6L19-8M0-3L-5-16M0-3L6-18', bone, 3.8),
        lines('M0 15V-3M-12-3L-17-14M12-6L16-17', g, 1.2),
      ];
    case 'keystone':
      return [
        p('M-25 14L-21-15L2-24L24-13L22 17L-7 23Z', rock, rockEdge, 1.4),
        p('M0-20L15 0L0 20L-15 0Z', '#0891b2', '#67e8f9', 1.8),
        p('M0-20L8 0L0 20L-8 0Z', '#22d3ee', '#e0f2fe', 1.1),
        ellipse(0, 0, 5.5, 5.5, '#cffafe', '#0e7490', 1),
      ];
    default:
      return null;
  }
}

// Cut shale edges, mineral seams, bone pores and raised anatomical ridges.
// Built once per specimen and cached with the rest of the treasure paths.
function fossilPlate(shape,item,parts) {
  let seed=17;
  for(const ch of item.id) seed=(Math.imul(seed,31)+ch.charCodeAt(0))>>>0;
  const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const rim=['#9e866b','#748e90','#977866','#8596a8'][seed%4];
  const points=Array.from({length:16},(_,i)=>{
    const a=i*Math.PI/8, r=24+rand()*5;
    return Math.round(r*Math.cos(a))+' '+Math.round(r*.94*Math.sin(a));
  });
  const edge='M'+points.join('L')+'Z';
  const plate=[p(edge,'#283439',rim,1.15),p('M'+points.slice(8).join('L')+'L14 -7L1 -4L-12 5Z','#ffffff13','none'),
    lines('M-23 10L-15 11L-10 18L-3 21M18 -13L14 -14L11 -18M21 2L16 7L17 11L12 15',rim,.78)];
  const shade='#775538',ivory='#fff1ce',copper='#c89d66';
  const relief=d=>plate.push(lines(d,shade,1.65),lines(d,ivory,.65));
  const spot=(x,y,r)=>plate.push(ellipse(x,y,r,r*.82,'#422f22',copper,.55));
  const name=item.name.toLowerCase();
  const mineral=item.glow||'#a7decb';
  // Some specimens share a catalog class only for collection scoring.
  // Their anatomy replaces the default matrix impression completely.
  const outline=(d,fill=ivory)=>plate.push(p(d,fill,shade,1.2));
  const matrix=plate.length;
  if(name.includes('sponge')){
    for(const [x,y,w] of [[-12,-5,7],[10,-11,8],[-2,-19,9]]){
      outline(`M${x-w} ${y}Q${x-w-3} 15 0 19Q${x+w+2} 14 ${x+w} ${y}Z`,'#cda76b');
      for(let j=0;j<4;j++)relief(`M${x-w+j*w*.48} ${y}Q${x-w+j*w*.48} 6 0 17`);
      plate.push(ellipse(x,y,w,4,'#3d413d',ivory,2),ellipse(x,y,w*.62,1.7,mineral,'none'));
    }
  }else if(name.includes('fern')){
    for(let i=0;i<9;i++){
      const y=15-i*4,x=-y*.44,w=17-i*.95;
      for(const k of [-1,1]){
        const dx=k*w;
        outline(`M${x} ${y}q${dx*.56} -7 ${dx} -6q${-dx*.47} 8 ${-dx} 6Z`,i%2?'#b4b78b':ivory);
      }
    }
    relief('M-11 22L11 -24');
  }else if(name.includes('egg')){
    outline('M0 -23C14 -23 27 13 8 20Q-16 29 -16 6Q-15 -14 0 -23Z','#ae7755');
    for(let i=0;i<4;i++)relief(`M-12 ${i*6-7}q6 6 13 0q8 4 12 -1`);
    plate.push(lines('M3 -20L-1 -10L5 -4L-3 4L3 11L0 18M-3 4L-12 8M5 -4L11 -5',mineral,1.75));
  }else if(name.includes('unborn')){
    outline('M0 -26L6 -8L24 -10L11 2L20 19L0 12L-17 22L-11 4L-25 -8L-6 -7Z','#a283a5');
    for(let i=0;i<5;i++){
      const a=i*Math.PI*.4;
      relief(`M0 0L${Math.sin(a)*21} ${-Math.cos(a)*21}`);
    }
    plate.push(ellipse(0,0,8,8,'#25233f',ivory),...gem(0,0,5,mineral));
  }else if(name.includes('beak')){
    outline('M-20 -6Q-13 -25 8 -18Q21 -15 23 8L10 0L0 7L-16 13Z','#b56d44');
    outline('M-16 13Q1 25 18 4L4 8L-6 6Z');
    relief('M-16 -5Q-5 -20 16 -8M-17 1Q-5 -14 19 0M-11 10L-7 2L2 -1');
    spot(-10,-5,3);
  }else if(name.includes('hoof')){
    outline('M-17 16C-25 3 -15 -20 -4 -21L-2 -16L-3 11Z M17 16C25 3 15 -20 4 -21L2 -16L3 11Z');
    relief('M-16 9Q-17 -5 -7 -16L-8 6ZM16 9Q17 -5 7 -16L8 6Z');
    plate.push(ellipse(-9,18,4,3,copper,shade),ellipse(9,18,4,3,copper,shade));
  }else if(name.includes('auditory')||name.includes('hinge')){
    outline('M-14 -15Q9 -28 18 -9Q28 9 8 17Q-8 24 -18 12L-13 3L-21 -7Z');
    plate.push(ellipse(1,0,13,12,'#805a36',copper));
    relief('M-11 1C-8 -16 15 -10 10 3C6 13 -8 10 -4 0Q-1 -5 4 0');
    if(name.includes('hinge'))outline('M-9 9L-14 24L-8 16L2 23L8 13Z');
    else spot(-12,-10,2.6);
  }else if(name.includes('flipper')||name.includes('winged ray')){
    outline('M-6 -20L-10 -15L-6 -4L4 -4L8 -17L2 -21Z');
    for(let i=-2;i<=2;i++){
      const dx=i*(name.includes('winged')?11:6);
      const y=23-i*i*2.5;
      plate.push(lines(`M${i*3} -4L${dx} ${y}`,ivory,3.3));
      for(let j=0;j<5;j++)plate.push(ellipse(i*3+(dx-i*3)*j/5,-3+(y+3)*j/5,1.9,1.9,copper,shade,.7));
    }
  }
  if(plate.length===matrix){
    plate.push(...parts.slice(1));
    switch(shape){
      case 'skull':
        relief('M-21 -3Q-17 -13 -8 -13L-9 -10M-11 1Q-4 6 4 -2L12 -6L21 -4M-17 10Q-16 17 -1 17L16 12');
        plate.push(p('M-20 -3Q-16 -11 -12 -6L-14 2L-19 5Z M4 -6L6 -13L12 -9L10 -5Z','#293032',shade,.85));
        if(/heron|barracuda/i.test(item.name))plate.push(p('M10 0L29 4L12 6L3 4Z',ivory,shade,1));
        else relief('M-12 -11L-18 -20L-5 -16L0 -19L3 -15');
        break;
      case 'jaw':
        relief('M-21 -4Q-1 12 20 -8M-17 8Q-5 19 9 10');
        for(let i=0;i<7;i++)spot(i*5-15,6-i*.25-((i-3)**2)*.45,.8);
        plate.push(lines('M-17 -12L-18 -3M-10 -10L-11 0M-3 -10L-4 0M4 -11L3 0M11 -13L10 -2M17 -14L16 -4',copper,.65));
        break;
      case 'tooth':
        for(const sign of [-1,1])for(let i=0;i<10;i++){
          const x=sign*(15-i*1.42),y=-5+i*2.8;
          plate.push(p(`M${x} ${y}l${sign*1.6} 1l${-sign*3} 2Z`,ivory,shade,.4));
        }
        relief('M-17 -11Q-5 -18 0 -14Q7 -19 16 -11M-8 -8L-1 15M8 -8L2 15');
        break;
      case 'ribcage': case 'skeleton': case 'spine': {
        const spine=shape==='spine';
        for(let i=0;i<10;i++){
          const x=-15+i*3.6,y=spine?-Math.sin(i*.78)*4-1:((x-4)**2)*.012-4;
          plate.push(ellipse(x,y,1.7,2.1,ivory,shade,.65));
        }
        if(spine)relief('M-16 10L-11 14L-8 7M-2 5L2 12L4 6M10 4L15 8L17 -3');
        else relief('M-16 -7Q-9 -22 0 -15M-12 6Q-9 19 2 16M4 8Q8 16 15 13M17 -3L25 -8');
        break;
      }
      case 'vertebra':
        relief('M-15 -10L-8 -8L-3 -16L-1 -22M-19 11L-11 6Q1 21 15 7L19 10M4 -13Q11 -7 17 -11');
        for(let i=0;i<12;i++)spot(Math.cos(i*.524)*8,Math.sin(i*.524)*8,.65);
        break;
      case 'wing_bone':
        for(const [x,y] of [[-19,11],[-2,15],[8,12],[16,7],[21,0]]){
          plate.push(ellipse(x,y,2,1.45,ivory,shade,.65));
          relief(`M${x} ${y}l${x*.19} 4l-1 3`);
        }
        relief('M-14 -11L-13 5L-18 13M-10 -12L1 1L6 11M-6 -10L11 -5L16 3');
        break;
      case 'claws':
        relief('M-8 3Q-11 -11 1 -18M1 4Q3 -9 16 -14M8 10Q13 4 20 4');
        for(const x of [-7,2,10])spot(x,x>3?10:4,1.5);
        break;
      case 'crab_carapace': case 'trilobite':
        for(const side of [-1,1]){
          relief(`M${side*9} -12Q${side*21} -6 ${side*18} 11L${side*14} 1`);
          for(let i=0;i<6;i++)relief(`M${side*3} ${i*3-5}q${side*(13-i)} -2 ${side*(13-i)} 6`);
          spot(side*7,-9,1.8);
        }
        relief('M-4 -5Q-4 14 0 17Q4 14 4 -5Q0 -12 -4 -5');
        break;
      case 'turtle_shell':
        relief('M-8 -8L0 -13L8 -8L9 6L0 13L-9 6ZM-8 -4L0 -1L8 -4M-8 5L0 8L8 5');
        for(let i=0;i<24;i++)spot(Math.sin(i*.262)*16,Math.cos(i*.262)*17,.8);
        break;
      case 'ammonite': case 'spiral': case 'nautilus':
        for(let i=0;i<31;i++){
          const a=i*.203,x=Math.cos(a),y=Math.sin(a),r=shape==='ammonite'&&i%2?21:18;
          relief(`M${x*13} ${y*13}Q${x*16-y*2} ${y*16+x*2} ${x*r} ${y*r}`);
        }
        if(shape==='nautilus')plate.push(p('M13 3Q24 0 22 12L11 20L6 11Z','#997457',ivory,1.1));
        break;
      case 'coral':
        for(const [x,y] of [[-17,-14],[-12,-16],[-5,-16],[6,-18],[16,-17],[19,-8]]){
          relief(`M${x-3} ${y-3}l3 5l4 -4`);spot(x,y,1.8);
        }
        relief('M-9 20L-3 15L1 5L4 14L11 19');
        break;
      case 'keystone':relief('M-17 3L-10 14L-4 17M17 -3L10 -14L4 -17M-5 0L0 -8L5 0L0 8Z');break;
    }
    // Diagnostic horns, spurs and crests distinguish related species.
    if(name.includes('plesiosaur'))outline('M-22 -2L-26 -14L-20 -20L-13 -19L-16 -13L-21 -12L-16 -1Z');
    if(name.includes('starglass'))relief('M-10 -12L-19 -21L-9 -18M10 -12L19 -21L9 -18');
    if(name.includes('poseidon'))outline('M-14 8Q-26 -6 -10 -18L-15 -6L-7 -9L-11 -3L-7 5Z');
    if(name.includes('glow coral'))for(const x of [-16,-6,6,16])plate.push(ellipse(x,-16,3,4,mineral,ivory,.75));
    if(name.includes('comet ray'))relief('M-19 10L-25 12L-15 -16M5 9L22 17L15 5');
    if(name.includes('winged ray'))outline('M-7 -11L-26 3L-21 9L-8 -4Z M6 -11L27 3L23 9L7 -4Z');
    if(name.includes('crinoid'))plate.push(ellipse(0,3,6,7,copper,shade),...gem(0,2,4,mineral));
    if(name.includes('starwhale vertebra'))outline('M-5 -7Q-13 -13 -21 -19L-9 -19L0 -14L9 -19L21 -19L5 -7Z');
    if(name.includes('gorgon'))outline('M-19 -10Q-24 -18 -15 -24L-11 -13L-4 -25L0 -14L9 -25L7 -15Z');
    if(name.includes('fractured'))plate.push(lines('M3 -18L-1 -11L5 -8L1 0L7 4L3 10','#302323',2.2));
    if(name.includes('lanternfish')){relief('M-8 -13Q-1 -32 17 -18L22 -8');plate.push(ellipse(22,-9,3,4,mineral,shade));}
    if(name.includes('mosasaur')||name.includes('first-sea'))outline('M-24 -5L-19 -21L-16 -6L-6 -18L-8 -3L-3 1Z',name.includes('obsidian')?'#957285':ivory);
    if(name.includes('celestial'))outline('M8 9L22 2L15 15L8 13L0 22L-7 15L-17 18L-18 10Z');
    if(name.includes('crinoid')||name.includes('fan'))for(let j=-4;j<=4;j++)relief(`M0 8Q${j*6} -10 ${j*5} ${-22+j*j*.8}`);
    if(name.includes('cinder'))outline('M-15 -5L-24 -14L-19 4L-24 11L-12 6L-9 -1Z M15 -5L24 -14L19 4L24 11L12 6L9 -1Z');
    if(name.includes('ashbound')||name.includes('ancestral'))for(let j=0;j<4;j++)for(const k of [-1,1])outline(`M${k*11} ${j*4-4}l${k*11} 8l${-k*13} -3Z`,name.includes('ashbound')?'#cf8050':ivory);
    if(name.includes('meteor')||name.includes('comet'))for(let j=0;j<3;j++)outline(`M${j*7-1} -12l10 -13l-3 13Z`,mineral);
    if(name.includes('starglass')||name.includes('astral'))plate.push(...gem(0,-6,8,mineral));
    if(name.includes('salamander')||name.includes('plesiosaur'))relief('M-12 -6L-19 -14L-24 -10M-12 6L-17 16L-23 15M8 -6L16 -17L22 -14M9 4L16 17L23 16');
    if(name.includes('chrono')||name.includes('epoch')||name.includes('timeless'))for(let j=0;j<18;j++)spot(22*Math.sin(j*.349),22*Math.cos(j*.349),1.1);
    if(name.includes('zephyr')||name.includes('spine-fin'))outline('M-12 -6L-12 -22L-5 -14L-2 -25L4 -4L-1 -1Z');
    if(name.includes('cloud nautilus')||name.includes('abyssal nautilus'))for(let j=0;j<4;j++)relief(`M14 10Q${30-j*3} 13 ${23-j*4} 22`);
    if(name.includes('cartilage'))relief('M-22 5L-27 -6L-17 -4M15 -10L27 -15L18 3M-18 9L-14 23L-1 22');
  }
  for(let i=0;i<36;i++){
    const x=Math.round(rand()*34-17),y=Math.round(rand()*32-16);
    plate.push(p(`M${x} ${y}l${(rand()*1.6+.25).toFixed(1)} -.5`,'none',i%2?ivory:'#371f13',.65,.52));
  }
  return plate;
}

function design(item) {
  const n = item.name.toLowerCase(), c = item.color || '#6dc5d0', g = item.glow || light;
  if (item.category === 'fossil' || String(item.id || '').startsWith('fossil_')) {
    const inferred = /trilobite/.test(n) ? 'trilobite' : item.fossilShape || (
      /coral|sponge|fern/.test(n) ? 'coral' :
      /egg/.test(n) ? 'turtle_shell' :
      /unborn star/.test(n) ? 'vertebra' :
      /ammonite/.test(n) ? 'ammonite' :
      /nautilus/.test(n) ? 'nautilus' :
      /megalodon|tooth/.test(n) ? 'tooth' :
      /pliosaur|skull/.test(n) ? 'skull' :
      /keystone|atlantis/.test(n) ? 'keystone' :
      /ribcage|skeleton/.test(n) ? 'ribcage' :
      /jaw/.test(n) ? 'jaw' :
      /vertebra/.test(n) ? 'vertebra' : 'ribcage'
    );
    const fossilArt = designFossil(inferred, item);
    if (fossilArt) return fossilPlate(inferred,item,fossilArt);
  }
  let a;
  if(item.id==='hollow_lantern_trinket'){
    a=[ellipse(0,0,23,28,'#7acac620','none'),p('M-11-17H11L14 18H-14Z','#648b9a77',gold,1.8),ellipse(0,6,6,10,'#d6f4bf','none'),p('M-17-20H17V-15H-17ZM-17 18H17V23H-17Z','#96b6c2',gold),lines('M-7-21V-28Q0-37 7-28V-21M-11-15V18M11-15V18',gold,2)];
  } else if (/\bsafe\b/.test(n)) {
    a=[p('M-25-23H19L26-17V25H-25Z','#526871','#293e4d',2),p('M-21-18H20V19H-21Z','#233d4a','#a8bfc1',1.3),
      p('M-17-15H17V16H-17Z','#758b8b','#394e5c',1.6),p('M-25-23H19L26-17H-18Z','#9bb1ad','#40545c'),
      ellipse(1,0,9,9,'#3d5664',gold),ellipse(1,0,3,3,gold,'#e7d5a0'),lines('M1-7V7M-6 0H8M-4-5L6 5M-4 5L6-5','#d5c191',2),
      p('M-23-10H-17V-3H-23ZM-23 7H-17V14H-23Z','#bd9b6a','#455866'),ellipse(13,10,1.8,2.4,'#263c4a',gold,.7),
      lines('M-19 21H21M-13-11H12','#cad9d2',.7),...[-19,19].map(x=>ellipse(x,21,2,2,'#ac8d65','#eadbb4',.7)),
      p('M-25 12L-20 14L-22 22L-25 21ZM17-22L22-20L21-16L16-18Z','#9b7354','none')];
  } else if (/hourglass/.test(n)) {
    a = [p('M-13-18H13C13-7 5-6 3 0C5 6 13 7 13 18H-13C-13 7-5 6-3 0C-5-6-13-7-13-18Z', '#86cfe04d', '#b9e7f4'),
      p('M-11-13H11L2-2H-2ZM-11 16L-2 6H2L11 16Z', '#d7b9ff', '#aa79dd', 1),
      lines('M0-1V4M-18-19V19M18-19V19', gold, 2.5),
      p('M-22-24H22V-19H-22ZM-22 19H22V24H-22Z', gold),
      lines('M-17-22H17M-17 22H17', light, 1), ellipse(0, 1, 2, 2, '#fff0e8', 'none')];
  } else if (/keystone|diamond|memory shard|prism/.test(n)) {
    a = /shard/.test(n) ? [p('M-4-28L13-11L5 25L-9 18L-15-1Z',c,gold,2),lines('M-4-28L0-7L5 25M0-7L13-11M0-7L-9 18',g)] :
      [p('M-13-18H13L26-3L0 26L-26-3Z',c,gold,2),lines('M-13-18L-8-3L0 26L8-3L13-18M-26-3H26',g,1.5)];
    if (/prism/.test(n)) a.push(lines('M-23-18L-30-23M0-23V-30M23-18L30-23M25 11L30 16',gold,2));
  } else if (/lantern opal/.test(n)) {
    a=[lines('M-9-23Q0-35 9-23',gold,2),p('M-16-21H16L21-16H-21ZM-18-16H18V18H-18ZM-21 18H21L16 24H-16Z','#24364d',gold,2),...gem(0,1,14,c),lines('M-11-15V18M11-15V18',gold,1.5)];
  } else if (/swamp relic/.test(n)) {
    a=[p('M-12-24H12V-15L21-5L16 20L0 25L-16 20L-21-5L-12-15Z','#718f75',gold,2),p('M-14-3L-5-7L-6 1H-12ZM5-7L14-3L12 1H6Z','#253e3e'),lines('M0-8L-3 8H3M-9 14Q0 10 9 14M-13-18H13',gold,1.5)];
  } else if (/roots/.test(n)) {
    a=[p('M-6-27H8L5-7L14 3L20 23L10 24L6 8L-1 2L-5 12L-6 26L-15 26L-15 10L-9-3Z','#92735e',gold),lines('M-1-23L-3-3L-10 13M1-2L13 16M-7 8L-21 16L-24 26M12 11L24 14L28 23','#bf9b73',2)];
  } else if (/moss/.test(n)) {
    a=[p('M-26 16L-20-3L-7-12L11-10L25 8L18 23H-17Z','#4a5b66','#889784'),p('M-24 9L-19-5L-10-1L-5-16L4-8L13-14L18-2L25 4L19 13L8 10L0 19L-8 12L-18 17Z','#56d799','#a1f3c5'),...[-13,-4,7,17].map((x,i)=>ellipse(x,i%2?2:7,2,2,'#d0ffd1','none'))];
  } else if (/music box/.test(n)) {
    a = [p('M-20-4L15-4L21 3V18H-20Z', '#338e91'), p('M-20-4V-20L15-17V-4Z', '#8ee5cc'),
      p('M-16-15Q-1-23 11-12Q-1-3-16-15Z', '#dbb5dc', gold), lines('M-16 3H16M-16 14H17M20 9H25V14', gold, 2),
      ellipse(-1, -12, 4, 4, '#fff4d6'), p('M-2-5H2V8H-2Z', gold), ellipse(-2, 10, 4, 2, gold)];
  } else if (/comb/.test(n)) {
    a = [p('M-22-7Q0-22 22-7V-1H-22Z', '#f6dcc1', gold), ...Array.from({length:9}, (_,i) => p(`M${-20+i*5}-1v19h2v-19Z`, '#f9e6d0', '#b89477', .7)),
      ...[-12,0,12].map(x => ellipse(x, -8-(x===0?3:0), 3, 3, '#fff7ef'))];
  } else if (/signet/.test(n)) {
    // Sculpted heirloom Imperial Signet ring: heavy bevelled gold hoop, fluted laurel shoulders, octagonal emerald-intaglio seal with crowned trident crest
    a = [
      // Recessed inner band wall (3D thickness inside the ring bore)
      p('M-16 3C-17 16 -9 24 0 24C9 24 17 16 16 3L11 4C11 13 6 18 0 18C-6 18 -11 13 -11 4Z', '#8a5d1c', ink, 1.3),
      p('M-11 7C-8 14 8 14 11 7C8 17 -8 17 -11 7Z', '#5c3c10', 'none'),
      // Outer heavy sculpted gold shank tapering into flared royal shoulders
      p('M-17 -5C-23 5 -18 23 0 25C18 23 23 5 17 -5L11 -1C15 6 13 17 0 18C-13 17 -15 6 -11 -1Z', gold, ink, 1.5),
      // Engraved shoulder fluting & rim highlight
      lines('M-17 5Q-13 20 0 22Q13 20 17 5', light, 1.2),
      lines('M-15 -1L-11 4M-17 2L-13 6M15 -1L11 4M17 2L13 6', '#9a6b22', 1.1),
      // Stepped octagonal sovereign bezel
      p('M-18 -9L-10 -22L10 -22L18 -9L13 2L-13 2Z', '#b7822b', ink, 1.5),
      p('M-15 -9L-8 -19L8 -19L15 -9L11 0L-11 0Z', gold, light, 1.0),
      // Deep imperial emerald intaglio stone
      p('M-12 -9L-7 -16L7 -16L12 -9L8 -2L-8 -2Z', '#0f766e', '#fde047', 1.2),
      p('M-10 -10L-6 -14.5L3 -14.5L-5 -4Z', '#10b98166', 'none'),
      // Raised gold imperial crown-trident emblem
      p('M-6 -5L-5 -12L-2 -8.5L0 -14L2 -8.5L5 -12L6 -5Z', '#fde047', '#713f12', 0.8),
      lines('M-6 -4H6', '#fef08a', 1.1),
      // Bezel corner rivets & specular gleam
      ...[-13, 13].map(x => ellipse(x, -9, 1.5, 1.5, '#fef9c3', '#92400e', 0.6)),
      lines('M-9 -17L-3 -17.5M9 -17L12 -12', '#ffffffcc', 1.0),
    ];
  } else if (/cameo/.test(n)) {
    a = [
      lines('M-6-22C-8-29 8-29 6-22', gold, 2.2),
      ellipse(0, -2, 18, 21, gold, ink, 1.6),
      ...Array.from({ length: 12 }, (_, i) => {
        const ang = (i / 12) * Math.PI * 2;
        return ellipse(+(Math.cos(ang) * 16).toFixed(1), +(-2 + Math.sin(ang) * 19).toFixed(1), 2.1, 2.1, '#fff8f0', '#c08457', 0.8);
      }),
      ellipse(0, -2, 13.5, 16.5, '#f472b6', '#9d174d', 1.2),
      ellipse(-3, -6, 9, 11, '#fb718566', 'none'),
      p('M-4-12C3-14 6-8 4-3C7-1 8 2 4 4L2 6C4 9 6 11 8 12H-9C-9 7-5 5-5 1C-9-1-10-8-4-12Z', '#fff5eb', '#fbcfe8', 0.9),
      p('M-7-6Q-11-3-8 2Q-5 5-10 9', 'none', '#ffe4e6', 1.2),
      ellipse(0, 15.5, 3.2, 3.8, '#fbcfe8', '#9d174d', 1),
    ];
  } else if (/crown|diadem|tiara/.test(n)) {
    const high = /quantum/.test(n) ? -23 : -19;
    a = [p(`M-23 9L-20-12L-10-3L0 ${high}L10-3L20-12L23 9L19 18H-19Z`, c, gold, 2), p('M-20 9H20L18 15H-18Z', gold),
      ...gem(0,-3,6,g), ...[-19,19].map(x => ellipse(x,-11,2.8,2.8,g)), lines('M-14 11H-8M8 11H14', light)];
    if (/sun/.test(n)) a.push(lines('M0-25V-29M-9-21L-14-25M9-21L14-25', gold, 2));
    if (/cloud/.test(n)) a.push(p('M-13 5Q-21-2-12-5Q-9-14-3-6Q5-10 6-2Q16-5 16 5Z', '#ecf7fd', gold, 1));
    if (/quantum/.test(n)) a.push(ellipse(0, 0, 28, 9, 'none', '#b69aff', 1));
  } else if (/meteorite compass/.test(n)) {
    // Star iron, a recessed midnight dial, and an unmistakable compass rose.
    a = [
      ellipse(0,-27,5,5,'none','#b4bfd5',2.4),
      p('M-8-25L8-25L19-20L26-8L27 8L19 21L6 27L-10 26L-22 17L-27 4L-24-12L-17-21Z','#39445b','#8c9aaf',1.3),
      p('M-24-9L-16-20L-8-24L-17-12L-20 3L-24 12L-26 4Z','#697c94','none'),
      p('M10-24L19-20L25-9L21-4L18-15ZM20 17L6 27L-6 26L4 21Z','#1f2b43','none'),
      ...[[-20,-12,1.8],[-21,10,2],[14,21,1.5],[21,-10,1.6]].map(([x,y,r])=>ellipse(x,y,r,r,'#202c43','#8597ac',.65)),
      ellipse(0,0,22.2,22.2,'#b0a78c','#e0d9b6',1.3),
      ellipse(0,0,19.7,19.7,'#1c3149','#5e7e95',1),
      ellipse(0,0,17.2,17.2,'#13223c','#9dbcbf',.65),
      ...Array.from({length:24},(_,i)=>{const angle=i*Math.PI/12,r=i%3===0?17:18.3;return lines(`M${(Math.sin(angle)*r).toFixed(2)} ${(-Math.cos(angle)*r).toFixed(2)}L${(Math.sin(angle)*19).toFixed(2)} ${(-Math.cos(angle)*19).toFixed(2)}`,i%3===0?'#e8d9ad':'#7e9ba9',i%3===0?1:.5);}),
      p('M0-12L3-3L12 0L3 3L0 12L-3 3L-12 0L-3-3Z','#6b9aab','none'),
      p('M-9-9L0-4L9-9L4 0L9 9L0 4L-9 9L-4 0Z','#375774','none'),
      p('M0-16L5 4L0 1L-5 4Z','#bcebe2','#e7f8e8',.7),
      p('M0-16V1L-5 4Z','#6ebbc6','none'),
      p('M0 15L-3-1L0 1L3-1Z','#d5b38c','#f2dab0',.5),
      ellipse(0,0,2.5,2.5,'#e4d9af','#fcf4d0',.75),
      lines('M-4-26H4M-4-24H4','#c3cfcd',1),
      lines('M-14-9Q-13-14-8-15M-15-4V-6','#c1e9e1',1.1),
      p('M11-12L12-9L15-8L12-7L11-4L10-7L7-8L10-9Z','#e4f4e1','none'),
      lines('M-22 18L-19 16M21 10L24 12','#a2b9bb',.7),
    ];
  } else if (/hour|compass|orrery|sun disk|cog/.test(n)) {
    if (/cog/.test(n)) {
      a = [p('M-7-23H7L8-17L14-14L20-17L26-7L20-3V3L26 7L20 17L14 14L8 17L7 23H-7L-8 17L-14 14L-20 17L-26 7L-20 3V-3L-26-7L-20-17L-14-14L-8-17Z', '#b78a63', gold), ellipse(0,0,11,11,'#102936',gold), ellipse(0,0,4,4,gold)];
      a.push(ellipse(0,0,17,17,'none','#57341b',1.2),ellipse(0,0,15,15,'none',light,.85),
        lines('M-11 0H11M0 -11V11M-8 -8L8 8M8 -8L-8 8',gold,1.5),ellipse(0,0,5,5,'#854c23',light,1.1),
        ellipse(0,0,2.4,2.4,'#7ae8e1','#103842',.8),lines('M-6 -21H5M-23 -7L-19 -13M16 -14L19 -15L23 -9',light,1.4));
      for(let i=0;i<6;i++)a.push(ellipse(Math.sin(i*Math.PI/3)*19,Math.cos(i*Math.PI/3)*19,1.35,1.35,'#483124',gold,.65));
    } else if (/orrery/.test(n)) {
      a = [lines('M0 8V20M-14 22H14',gold,3), ellipse(0,-4,25,10,'none',gold), ellipse(0,-4,10,22,'none','#bad3e5'), ellipse(0,-4,7,7,'#d6e3fa'), ellipse(22,-8,4,4,c), ellipse(-5,-25,3,3,g)];
    } else {
      a = [ellipse(0,0,22,22,c,gold,2), ellipse(0,0,16,16,'#123744',gold),
        /sun disk/.test(n) ? p('M0-14L4-6L12-9L8-1L15 4L6 7L5 16L0 10L-6 16L-6 7L-15 3L-8-1L-12-9L-4-6Z',gold) : p('M0-18L6 5L0 1L-6 5ZM0 17L-4 3L0 5L4 3Z', '#efcdb8',gold), lines('M-18 0H-13M13 0H18M0-18V-13M0 13V18',light)];
    }
  } else if (/harp/.test(n)) {
    a = [p('M-20-21Q-2-12 18-20L11 21H-17L-20-21Z', '#b7e6e8', gold, 3),
      ...[-12,-6,0,6,12].map((x,i)=>lines(`M${x} ${-16-i*.4}L${x-2} 17`, '#d6c3f1', 1)), p('M-20 18H13V23H-20Z',gold)];
  } else if (/\bkey\b|scepter|staff/.test(n)) {
    if (/obsidian scepter/.test(n)) {
      // Carved volcanic glass, copper bindings and a crystal held in split claws.
      a = [
        p('M-21 24L-16 29L10-4L5-9Z', '#151a29', '#8d91aa', 1.2),
        p('M-20 24L-17 25L7-6L5-8Z', '#596075', 'none'),
        p('M-17 26L-16 28L9-4L7-5Z', '#080f1d', 'none'),
        lines('M-13 19L-7 12L-7 8L0 0L2-1', '#f97316', .9),
        p('M-23 23L-20 29L-15 31L-11 26L-17 21Z', '#1b2033', '#b38664', 1.2),
        p('M-20 24L-17 28L-14 27L-17 24Z', '#ce8150', 'none'),
        p('M-16 16L-10 21L-8 18L-14 13ZM-10 8L-4 13L-2 10L-8 5Z', '#bd8657', '#3b2a2b', .8),
        lines('M-15 15L-10 19M-9 7L-4 11', '#f4c693', .8),
        p('M-2-5L9 3L14-4L3-12Z', '#ac7048', '#302333', 1.2),
        p('M0-5L9 1L11-2L2-9Z', '#e9bc68', 'none'),
        p('M4-9L-1-15L-4-29L2-25L7-14L11-9Z', '#191e30', '#9296b4', 1.2),
        p('M-4-29L0-22L2-15L6-10L3-15L0-26Z', '#586078', 'none'),
        p('M10-7L19-9L24-18L30-24L28-13L22-4L13-3Z', '#151b2c', '#9594ae', 1.2),
        p('M23-14L30-24L26-11L21-6L15-5L21-9Z', '#414b65', 'none'),
        p('M14-31L24-21L21-11L13-6L6-17L7-25Z', '#a84027', '#e5ad70', 1.1),
        p('M14-31L15-20L7-25Z', '#ffdc8d', 'none'),
        p('M14-31L24-21L15-20Z', '#ff9d46', 'none'),
        p('M7-25L15-20L6-17Z', '#f97316', 'none'),
        p('M15-20L24-21L21-11L13-6Z', '#d95a26', 'none'),
        p('M6-17L15-20L13-6Z', '#ffb33e', 'none'),
        p('M15-25L19-20L15-12L11-18Z', '#fde047', 'none'),
        lines('M14-29L9-24M8-17L12-9M24-20L21-13', '#fff2be', .8),
        p('M3-12L7-15L10-8L8-5ZM18-8L23-14L25-10L20-5Z', '#c58c5d', '#4c3441', .8),
        lines('M2-19L4-15M24-16L26-20M-11 4L-7 6', '#f6c48a', .7),
      ];
    } else {
      a = [lines('M-14 22L10-5',gold,5), /key/.test(n)?ellipse(14,-12,9,9,'none',gold,4):p('M5-6L1-16L13-25L24-15L21-5Z', '#293444', gold),
        ...gem(13,-13,5,c), /\bkey\b/.test(n) ? lines('M-8 13L0 19M-12 18L-5 24',gold,4) : lines('M3-22L3-28M20-23L26-25M24-8L29-7M-15 23L-11 26',gold,2)];
    }
  } else if (/spool/.test(n)) {
    a = [p('M-13-15H13V15H-13Z','#d6e3ff',gold), ellipse(0,-16,21,6,gold), ellipse(0,16,21,6,gold),
      ...[-10,-5,0,5,10].map(y=>lines(`M-13 ${y}Q0 ${y+5} 13 ${y}`, '#b496e8',1.5)), lines('M13 7Q28 13 20 24L28 26', '#e3ccff',2)];
  } else if (/mask/.test(n)) {
    a = [p('M-20-20Q0-28 20-20L17 10L0 24L-17 10Z','#e8e1d5',gold), p('M-14-5L-4-8L-5-1H-12ZM4-8L14-5L12-1H5Z','#273541'),
      lines('M0-11L-3 7H3M-8 13Q0 9 8 13M-17-16L17-16','#a79c9d'), lines('M12-20L8-11L12 0L7 9','#7d787f',.9)];
  } else if (/feather/.test(n)) {
    a = [p('M-17 19Q-29-16 18-25Q30 5-9 16L-17 19Z','#d7f2f8',gold), lines('M-24 27L15-19','#ac88d9',2),
      ...[-9,-2,5,12].map((v,i)=>lines(`M${v-7} ${13-i*7}L${v-14} ${-1-i*6}M${v-7} ${13-i*7}L${v+7} ${7-i*6}`, '#71bbca',1))];
  } else if (/bottl|message/.test(n)) {
    a = [p('M-6-24H6V-12Q17-9 14 13Q13 22 0 22Q-13 22-14 13Q-17-9-6-12Z','#60bdaf88','#a4e9dd'), p('M-7-26H7V-20H-7Z','#a98055',gold),
      /coldfire/.test(n) ? p('M-7 13Q-14 1-2-4L0 4L8-5Q15 9 6 15Z','#9dd6ff','#c7bbfc') : p('M-6-6L7-4L5 16L-7 14Z','#fff0ce','#c8ae8d'),
      lines('M-8-9Q-11 0-9 10','#e3fff8',1.5)];
  } else if (/chalice|crucible/.test(n)) {
    a = [/crucible/.test(n) ? p('M-20-17H20L14 14L5 19H-5L-14 14Z','#635665',gold,2) : p('M-18-21H18Q19-2 4 3V16H14V21H-14V16H-4V3Q-19-2-18-21Z',c,gold,2),
      ellipse(0,-18,18,5,/molten/.test(n)?'#ffaf47':'#bde7e1',gold), lines('M-12-8Q0 1 12-8',g,2), ...gem(0,1,4,g)];
    if (/fungal/.test(n)) a.push(p('M-13-20Q-11-33-1-23Q10-34 15-20Z','#d9b8f9',gold));
  } else if (/sigil/.test(n)) {
    a = [p('M0-26L23-13V13L0 26L-23 13V-13Z','#241c3d','#ad94e8',2), ellipse(0,0,16,16,'none',c,2),
      p('M0-14L12 7H-12Z','#433163','#c9a7ff'), ellipse(0,0,4,4,'#110c22','#dec2ff'), lines('M-19-11L19 11M-19 11L19-11','#9079ca',.8)];
  } else if (/seed/.test(n)) {
    a = [ellipse(0,3,14,21,'#252746','#b9a0f2',2), p('M0 19Q-12 4 3-12Q15-1 0 19Z','#a6b8f5','#e5d5ff'), lines('M-25 6Q0-18 25-6Q0 18-25 6Z','#b693e8',1.5), ellipse(0,2,3,3,'#fff9da','none')];
  } else if (/heart/.test(n)) {
    a = [p('M0 23C-5 16-27 3-22-13C-18-25-4-23 0-13C4-23 18-25 22-13C27 3 5 16 0 23Z',c,gold,2),
      lines('M0 17L-4 3L4-3L0-13M-4 3L-15-5M4-3L14-10',g,1.6)];
    if (/caldera/.test(n)) a.push(lines('M-18 2L-10 4L-8 12M11 8L15-2L19-5','#ffb34a',2));
  } else if (/coral fan|glow coral/.test(n)) {
    a = [p('M-4 25H4L7 17H-7Z','#c5bfa8'), lines('M0 20V-5M0 8L-17-4L-23-17M-17-4L-16-21M0 2L16-8L21-23M16-8L25-10M0-5L-6-21M0-5L8-24',c,4),
      lines('M0 18V-5M-16-4L-22-16M16-8L21-21',g,1)];
  } else if (/fern|kelp|moss|roots/.test(n)) {
    a = [lines('M0 24Q-10 5 6-25', '#9b9274',3)];
    for(let i=0;i<5;i++) { const y=15-i*8; a.push(p(`M0 ${y}Q-23 ${y-8} -16 ${y-16}Q-3 ${y-12} 0 ${y}M0 ${y}Q22 ${y-6} 17 ${y-14}Q5 ${y-13} 0 ${y}`,c,g,1)); }
  } else if (/sponge/.test(n)) {
    a = [p('M-20 18L-17-14Q-11-25-5-11L-3 4L0-19Q7-29 12-17L14-1Q27-13 25 1L18 22Z','#aabfb2',gold),
      ...[[-11,-9],[6,-15],[19,2],[-9,7],[6,10]].map(([x,y])=>ellipse(x,y,3,4,'#445c5d',g,1))];
  } else if (/trilobite/.test(n)) {
    a = [ellipse(0,0,17,24,'#afa99c',gold), p('M-12-13Q0-27 12-13L17-6H-17Z',c), lines('M0-14V21','#63666a',2),
      ...[-6,0,6,12,18].map(y=>lines(`M-13 ${y}Q0 ${y+4} 13 ${y}`, '#666268',1.4)), ellipse(-7,-14,2,2,g),ellipse(7,-14,2,2,g)];
  } else if (/nautilus|ammonite|turtle|crab|shell/.test(n)) {
    a = [ellipse(0,0,23,22,c,gold,2)];
    if (/turtle/.test(n)) a.push(p('M-8-13H8L15 0L8 14H-8L-15 0Z','#b9b4a4'),lines('M-8-13L-16-17M8-13L16-17M15 0H23M-15 0H-23M8 14L14 19M-8 14L-14 19',gold));
    else if (/crab/.test(n)) a.push(p('M-21 8Q0-29 21 8L13 3Q0-9-13 3Z','#d9c7a8'), lines('M0 8V28M-16 6L-21 16M16 6L21 16',gold,2));
    else if (/shell/.test(n) && !/ammonite/.test(n)) a.push(...[-16,-8,0,8,16].map(x=>lines(`M0 18L${x}-15`,g,1.8)),ellipse(2,6,8,8,'#fff3ed'));
    else a.push(p('M16 6C23-15-2-25-14-8C-25 12 5 23 12 6C18-6-1-14-6-4C-11 6 6 10 5 1Q3-4 0 0','none',g,3));
  } else if (item.id === 'cavern_fossil_tooth') {
    // Fossilized Cave Tooth: serrated ancient leviathan fang rooted in layered cavern limestone with glowing bioluminescent quartz shards
    a = [
      // Stratified cavern stone matrix with fractured planes
      p('M-25 11L-22 -14L-3 -25L21 -16L25 8L9 23L-14 21Z', '#2d3a4b', '#64748b', 1.5),
      p('M-22 -14L-3 -25L12 -12L-9 -4Z', '#405268', 'none'),
      p('M10 -12L25 8L9 23L2 7Z', '#1e293b', 'none'),
      lines('M-20 6L-11 11M13 13L21 6', '#475569', 1.0),
      // Mineralized dark-amber root collar with sculpted root grooves
      p('M-15 -14Q-1 -23 13 -12L10 -2Q-1 -8 -13 -2Z', '#6e5c49', '#3b3127', 1.4),
      p('M-12 -12Q-2 -18 9 -11L7 -6Q-2 -11 -10 -5Z', '#8c7760', 'none'),
      lines('M-9 -14L-8 -6M-2 -17V-8M5 -14L4 -6', '#45382b', 1.1),
      // Curved serrated ivory-enamel fang blade
      p('M-12 -3Q-1 -9 10 -2Q11 12 -4 26Q-14 14 -12 -3Z', '#efe6ce', '#7c6f5b', 1.6),
      // Warm mineralized shadow edge + bright glossy enamel ridge
      p('M4 -2Q8 10 -4 24Q2 12 2 -3Z', '#cbbda0', 'none'),
      p('M-7 -3Q-6 10 -4 21L0 11L2 -3Z', '#fffaf0aa', 'none'),
      // Fine enamel growth lines, small fossil hairline crack & serrated cutting edge notches
      lines('M-7 -1Q-7 10 -4 21M3 0Q3 9 -3 19M-6 5L-1 7L-4 11', '#8d7d65', 0.95),
      lines('M-11 3L-13 5M-11 8L-13 10M-9 13L-11 15M8 4L10 6M6 9L8 11', '#7c6f5b', 1.0),
      // Twin bioluminescent cavern quartz prisms growing out of the limestone rim
      p('M13 -11L20 -23L25 -12L18 -5Z', '#14b8a6', '#99f6e4', 1.1),
      p('M18 -5L26 -10L24 0L16 1Z', '#2dd4bf', '#ccfbf1', 1.0),
      lines('M20 -21L17 -8', '#ffffffcc', 0.9),
    ];
  } else if (item.id === 'cavern_pearl') {
    // Cavern Moon Pearl: dark mineral clam cradle holding an iridescent crescent-lit moon pearl
    a = [
      p('M-24 6Q-22-17 0-20Q22-17 24 6Q13 21 0 21Q-13 21-24 6Z', '#1e3a52', '#5eead4', 1.5),
      lines('M-14-12L-6 4M0-17V2M14-12L6 4', '#38bdf866', 1.2),
      ellipse(0, 6, 17, 10, '#0f2537', '#67e8f9', 1.2),
      ellipse(0, 2, 12.5, 12.5, '#cffafe', '#67e8f9', 1.5),
      p('M-7-4Q-10 5-2 10Q-4 4-3-4Z', '#ffffffcc', 'none'),
      ellipse(-4, -3, 3.2, 2.4, '#ffffff', 'none'),
    ];
  } else if (item.id === 'cavern_opal') {
    // Tide-Washed Opal: smooth wet mineral stone cradling a prismatic fire opal cabochon
    a = [
      p('M-24 9C-25-9-11-22 3-21C19-20 26-5 22 11C17 23-14 25-24 9Z', '#334155', '#94a3b8', 1.5),
      ellipse(1, 0, 14, 15, '#67e8f9', '#e0f2fe', 1.4),
      p('M-8-5L1-12L10-2L2 10Z', '#f0abfc', 'none'),
      p('M-3 2L7-4L11 5L0 11Z', '#34d399aa', 'none'),
      p('M-10 3L-2-6L1 3L-5 9Z', '#fde04799', 'none'),
      ellipse(-4, -6, 3.5, 2.2, '#ffffffcc', 'none'),
    ];
  } else if (item.id === 'hollow_treasure_0' || /tide coins/.test(n)) {
    a = [
      ellipse(-7, 9, 13, 13, '#c9b57c', gold, 1.5),
      ellipse(-7, 9, 8.5, 8.5, 'none', '#854d0e', 1),
      ellipse(7, -6, 14, 14, gold, ink, 1.6),
      ellipse(7, -6, 9.5, 9.5, '#fef08a', '#92400e', 1.1),
      lines('M1-7Q7-12 13-7M1-3Q7 2 13-3', '#92400e', 1.4),
    ];
  } else if (item.id === 'hollow_treasure_1' || /amethyst cluster/.test(n)) {
    a = [
      p('M-22 17L-14 4L14 4L23 17Z', '#3b2d4d', '#7c6f91', 1.4),
      p('M-16 12L-19-8L-10-16L-4-4L-6 12Z', '#7e22ce', '#d8b4fe', 1.3),
      p('M-4 13L-6-16L1-26L9-15L7 13Z', '#a855f7', '#f3e8ff', 1.5),
      p('M7 13L11-11L19-14L20 12Z', '#9333ea', '#e9d5ff', 1.3),
      lines('M1-26V9M-11-14L-10 6', '#ffffffaa', 1),
    ];
  } else if (item.id === 'hollow_treasure_2' || /moonstone pendant/.test(n)) {
    a = [
      lines('M-11-16Q0-29 11-16', '#cbd5e1', 2),
      ellipse(0, 3, 16, 19, '#64748b', '#e2e8f0', 1.6),
      ellipse(0, 3, 11, 14, '#bae6fd', '#f8fafc', 1.3),
      p('M-5-4Q-7 5-1 11Q-2 5 0-4Z', '#ffffffcc', 'none'),
      ellipse(0, -14, 3, 3, gold, ink, 1),
    ];
  } else if (item.id === 'hollow_treasure_3' || /petrified star coral/.test(n)) {
    a = [
      p('M-22 14L-19-12L2-22L22-10L19 16L-8 22Z', '#9a8f7b', '#6b6356', 1.5),
      ...[[-8, -5], [8, -4], [0, 8]].map(([cx, cy]) =>
        p(`M${cx} ${cy - 7}L${cx + 2} ${cy - 2}L${cx + 7} ${cy}L${cx + 2} ${cy + 2}L${cx} ${cy + 7}L${cx - 2} ${cy + 2}L${cx - 7} ${cy}L${cx - 2} ${cy - 2}Z`, '#d6e8f0', '#64748b', 1)),
    ];
  } else if (item.id === 'hollow_treasure_5' || /celestial fragment/.test(n)) {
    a = [
      p('M-22 8L-13-19L9-24L24-4L14 19L-11 22Z', '#312e81', '#a5b4fc', 1.6),
      p('M-11-9L6-14L14 2L-3 12Z', '#6366f1', '#e0e7ff', 1),
      lines('M-13-19L14 19M9-24L-11 22', '#fde047', 1.2),
      ellipse(0, -1, 3, 3, '#fef9c3', 'none'),
    ];
  } else if (item.id === 'hollow_treasure_6' || /tablet/.test(n)) {
    a = [
      p('M-18-22H14L20-16V20H-18Z', '#475569', '#94a3b8', 1.6),
      lines('M14-22L9-11L15-4L7 4', '#0f172a', 1.5),
      ellipse(-1, -4, 10, 10, 'none', gold, 1.3),
      ellipse(-1, -4, 3, 3, gold, 'none'),
      lines('M-12 13H12M-10 17H8', '#cbd5e1', 1.2),
    ];
  } else if (item.id === 'hollow_treasure_7' || /bracelet/.test(n)) {
    a = [
      p('M-22 3C-23-16 23-16 22 3C21 17-21 17-22 3ZM-14 3C-14 10 14 10 14 3C14-6-14-6-14 3Z', gold, ink, 1.5),
      ...[-13, -7, 0, 7, 13].map((x, idx) => ellipse(x, 8 + (idx === 2 ? 2 : 0), 3.4, 3.4, '#fffdf5', '#94a3b8', 0.9)),
    ];
  } else if (/fire opal|opal cluster/.test(n)) {
    // Fire Opal Cluster: volcanic basalt matrix laced with glowing magma fissures and 5 multi-faceted iridescent fire opal spires
    a = [
      // Dark volcanic basalt base rock
      p('M-25 14L-22 2L-11 -4L10 -5L24 4L22 17L5 24L-15 22Z', '#1c1917', '#57534e', 1.6),
      p('M-22 2L-9 -3L6 5L-14 14Z', '#292524', 'none'),
      lines('M-19 11L-7 9L4 14L17 11M-4 15L2 21', '#ea580c', 1.3),
      lines('M-15 11L-6 10L4 14', '#fde047', 0.75),
      // Rear-left amber-scarlet opal spire
      p('M-19 7L-22 -9L-13 -18L-6 -6L-9 9Z', '#dc2626', '#fbbf24', 1.3),
      p('M-22 -9L-13 -18L-12 -3L-17 5Z', '#fb923c', 'none'),
      // Rear-right fiery vermilion spire
      p('M7 8L12 -14L21 -16L22 4L14 11Z', '#ea580c', '#fde047', 1.3),
      p('M12 -14L21 -16L17 -2L11 4Z', '#facc15', 'none'),
      // Tall central incandescent Fire Opal crystal tower
      p('M-9 11L-11 -13L0 -27L11 -13L9 11L0 16Z', '#ef4444', '#fef08a', 1.5),
      p('M-11 -13L0 -27L1 -6L-7 8Z', '#fb923c', 'none'),
      p('M0 -27L11 -13L6 6L1 -6Z', '#b91c1c', 'none'),
      // Iridescent play-of-color flash facets (opalescent emerald, turquoise & gold internal fire)
      p('M-5 -12L0 -20L4 -9L-1 -2Z', '#fef08a', 'none'),
      p('M-7 -3L-1 -6L1 4L-5 7Z', '#34d399cc', 'none'),
      p('M2 -5L8 -9L7 2L1 5Z', '#38bdf899', 'none'),
      // Front-left & front-right jewel buds
      p('M-17 13L-14 1L-7 3L-8 14Z', '#f97316', '#fde047', 1.1),
      p('M8 14L11 2L19 5L16 15Z', '#f59e0b', '#fef08a', 1.1),
      // Crisp white glassy facet reflections
      lines('M0 -24L-6 -12M13 -12L18 -13M-13 -15L-17 -8', '#ffffffdd', 1.1),
      ellipse(-2, -16, 1.5, 2.2, '#ffffff', 'none'),
    ];
  } else if (item.id === 'lava_geode' || /lava geode/.test(n)) {
    a = [
      p('M-24 14L-21-10L-3-23L21-14L24 12L5 24L-17 20Z', '#1c1917', '#78350f', 1.6),
      p('M-17 7L-13-9L1-15L14-7L15 8L1 16Z', '#450a0a', '#ea580c', 1.3),
      ...gem(-6, -1, 9, '#f97316'),
      ...gem(6, 2, 8, '#fde047'),
      lines('M-20 4L-12 2M15-10L21-5', '#fb923c', 1.3),
    ];
  } else if (/tooth|jaw/.test(n)) {
    a = [p('M-22-17Q0-27 22-17L18-8L0 24L-18-8Z','#efe3c9','#9f988d',2),p('M-22-17Q0-27 22-17L18-8Q0-16-18-8Z','#a7a09b'),lines('M0-12L-3 15','#fff8df',2)];
    if (/jaw/.test(n)) a = [p('M-24-10Q-4 11 24-17L18 5Q0 27-24 5Z','#b6af9e',gold), ...Array.from({length:7},(_,i)=>p(`M${-20+i*6} ${-3-Math.abs(i-3)*2}l3-10l3 10Z`,'#f4e8ce'))];
  } else if (/skull/.test(n)) {
    a = [p('M-23-6Q-20-24 1-22L17-15L25-1L19 12L4 20L-5 11L-23 7Z','#d6cdb5',gold),ellipse(-8,-5,7,8,'#343848'),ellipse(10,-7,6,6,'#343848'),p('M0 1L-4 8H4Z','#343848'), lines('M0 18L3 10M7 16L9 8M14 12L16 5','#88837b',2)];
  } else if (/egg/.test(n)) {
    a = [p('M0-26C21-16 27 19 8 24H-8C-27 19-21-16 0-26Z','#62565c',gold),lines('M-3-20L4-10L-2 0L6 9L2 23M-2 0L-14 4M4-10L15-8','#f1a45e',2)];
  } else if (/skeleton|cartilage|spine|vertebra|impression/.test(n)) {
    a = [lines('M-23 2Q-8-5 4 0L23-4','#cfcbba',4), ...[-15,-7,1,9,17].map(x=>lines(`M${x} 0q-4-13 3-18M${x} 0q-4 13 3 18`, '#b8b3a7',2.8)), ellipse(-21,2,6,8,c,gold)];
    if (/ray/.test(n)) a.push(lines('M-20 2L-7-23L8 0L-7 24Z','#e2d8b8',1.5));
    if (/vertebra/.test(n)) a=[p('M-7-10L-5-26H5L7-10L19-17L25-10L13 0L24 10L19 17L7 10L5 26H-5L-7 10L-19 17L-25 10L-13 0L-25-10L-19-17Z','#c3bcaa',gold),ellipse(0,0,11,12,'#9c9d93','#eee1c5'),ellipse(0,0,5,6,'#304654','#e0cda7')];
  } else if (/unborn star/.test(n)) {
    a = [ellipse(0,0,24,24,'#554c65',gold),p('M0-20L6-6L21-5L10 5L13 20L0 12L-13 20L-10 5L-21-5L-6-6Z','#b5a4cf','#e8d1ff',2),lines('M-8-11L-3 0L-8 7M8-11L3 0L8 7','#766487')];
  } else if(item.id==='reef_solar_brooch'){
    a=[p('M0-30L6-15L22-22L16-6L30 0L16 6L22 22L6 16L0 30L-6 16L-22 22L-16 6L-30 0L-16-6L-22-22L-6-15Z','#eb994f',gold,2),ellipse(0,0,14,14,'#2c898c',gold,3),ellipse(0,0,8,8,'#75f7df','#fffac6'),ellipse(-3,-4,3,2,'white','none')];
  } else if(item.id==='reef_rose_crown'){
    a=[p('M-24-15L-10-3L0-23L10-3L24-15L19 13Q0 22-19 13Z','#d84767',gold,2),lines('M-20 6Q0 15 20 6M-9 0L0 9L9 0',gold,2),ellipse(0,-3,5,7,'#affff3',gold)];
  } else if(item.id==='reef_nacre_lyre'){
    a=[lines('M-16-21Q-29 14 0 20Q29 14 16-21M-17-13H17M-9 22H9',gold,5),lines('M-9-13V15M-3-13V19M3-13V19M9-13V15','#ded6ff',1.6),ellipse(-16,-20,5,5,'#bdbfff',gold),ellipse(16,-20,5,5,'#decfff',gold)];
  } else if (item.id === 'reef_conch_pearl') {
    a = [
      p('M-22 10C-26-8-8-24 10-20C22-17 26-2 18 12C8 23-12 22-22 10Z', '#fda4af', '#9d174d', 1.5),
      lines('M-15 6C-8-6 6-10 14 2M-8 13C0 2 9 0 15 9', '#fff1f2', 1.2),
      ellipse(-1, 3, 9, 9, '#fef9c3', '#d97706', 1.4),
      ellipse(-4, 0, 3.2, 2.5, '#ffffff', 'none'),
    ];
  } else if (/pearl/.test(n)) {
    a = [ellipse(0,0,21,21,/black/.test(n)?'#333b61':c,gold,2),ellipse(-6,-7,9,7,'#f0eef380','none'),ellipse(-8,-9,4,3,'#fff7f0','none')];
    if (/storm/.test(n)) a.push(p('M5-16L-7 2H1L-6 18L13-5H4Z','#f7e9ab','none'));
    if (/neon/.test(n)) a.push(ellipse(0,0,26,9,'none','#b5ffda',1.5));
  } else if (/anchor/.test(n)) {
    a = [ellipse(0,-20,6,6,'none',gold,4), lines('M0-14V22M-13-8H13M-23 3Q-20 23 0 22Q20 23 23 3', '#9daab4',5), p('M-25 0L-25 11L-14 5ZM25 0L25 11L14 5Z',gold)];
  } else if (/\bcan\b/.test(n)) {
    a = [p('M-16-16H16V17Q0 26-16 17Z','#958b7b',gold),ellipse(0,-16,16,5,'#53676c',gold),lines('M-11-8L-8-1L-12 6M9 3L5 9L9 16','#b47850',3),ellipse(3,-17,5,2,'#172e3b')];
  } else if (/wood|branch/.test(n)) {
    a = [p('M-26 9L-19-1L-8-4L-5-20L2-23L3-5L20-12L27-6L6 5L-10 13L-23 16Z','#a7815a',gold),lines('M-21 11L-9 7L-1-1L-2-16M5 0L19-6','#6d513d',1.3)];
  } else if (/coin bag/.test(n)) {
    a = [p('M-9-15L-14-24H14L9-15Q27 1 18 18Q0 29-18 18Q-27 1-9-15Z','#a78560',gold),lines('M-11-13H11',light,3),ellipse(0,5,9,10,gold),lines('M0-1V12M4 1H-3V5H3V9H-4','#956c3d',1.8)];
  } else if (/vent/.test(n)) {
    a = [p('M-23 22L-14 1L-11-17L5-23L15-10L17 9L25 22Z','#686d73',gold),ellipse(0,-17,11,5,'#162e3a','#a0cfcb'),lines('M-4-23Q-14-30-3-31M6-24Q16-29 8-32','#b3e9e1',2)];
  } else {
    // Mineral families retain their geology instead of masquerading as a chest.
    a = [p('M-25 15L-22-5L-9-22L11-23L24-7L25 13L9 24H-11Z',/obsidian/.test(n)?'#312e43':'#73657a',gold), ...gem(-7,-1,14,c), ...gem(10,5,11,g), lines('M-16 16L-7 9M11-14L18-8',light,1)];
    if (/obsidian rock/.test(n)) a=[p('M-24 18L-21-3L-6-24L8-15L15-23L25 4L19 21Z','#252a40','#8794b2'),p('M-6-24L-3 4L-24 18M-3 4L19 21L8-15M-3 4L25 4','none','#56617e',2),lines('M-17-1L-10-10M15-12L21 3','#c9c1de',1.5)];
    if (/amber/.test(n)) a = [p('M-17-21L9-24L24-7L17 20L-8 24L-23 6Z','#e9b14f',gold),p('M-8-5L7 6M-5 4L4-9M-2 1L-10 8M0 2L9-4','none','#795b34',2),lines('M-15-14L-17-2','#fff3bf',3)];
    if (/tear/.test(n)) a = [p('M0-27C-2-15-25 4-18 17C-10 30 16 27 20 11C23 1 5-15 0-27Z',c,gold,2),lines('M-5-9Q-19 12-7 18',light,2)];
    if (/lantern opal/.test(n)) a.push(lines('M-10-23Q0-34 10-23M-14 17H14',gold,2));
  }
  // Engraving, hardware and glass highlights belong to the artifact itself.
  if (/cameo/.test(n)) a.push(ellipse(0,-2,12.2,15,'none','#ffe4ef',.75),
    ellipse(-1, -18, 2.5, 2.5, '#fff8f0', '#9d174d', .7),
    ellipse(-6, 13, 1.8, 1.8, '#fda4af', '#9d174d', .6), ellipse(6, 13, 1.8, 1.8, '#fda4af', '#9d174d', .6));
  if (/music box/.test(n)) a.push(p('M-17 2L14 2L18 7L-17 7Z','#c4cbd0',gold,.7), ...[-11,-6,-1,4,9].map(x=>lines(`M${x} 3v3`,'#5d7481',.7)),
    ellipse(9,12,3,3,'#e6bc78'), lines('M-17-14Q-7-22 8-16M-17 12V17H-10','#e3cfab',.7));
  if (/comb/.test(n)) a.push(lines('M-20-6Q0-18 20-6M-18-3Q0-12 18-3','#c89b67',.7), ...[-15,-5,5,15].map(x=>ellipse(x,-6-Math.cos(x/18)*3,1.2,1.4,'#fff6dc','#a98465',.5)));
  if (/hourglass/.test(n)) a.push(p('M-10-16L-6-16Q-8-9-3-5L-4-2Q-12-9-10-16Z','#e5f8ff88','none'), lines('M-10 15Q0 10 10 15','#f6e4bd',.7), ...[-18,18].flatMap(x=>[ellipse(x,-19,2,2,gold),ellipse(x,19,2,2,gold)]));
  if (/amber/.test(n)) a.push(p('M-17-17L-3-21L-12-6L-20 1Z','#fff1b755','none'), ellipse(10,9,3,4,'#f4d27366','#fff0bb88',.7), ellipse(-8,12,1.3,2,'#f5de9c88','none'));
  if (/crown|diadem|tiara/.test(n)) a.push(...[-13,13].map(x=>ellipse(x,5,2.5,3,'#7cded2','#fff0bd',.7)),lines('M-17 15H17M-9 11H-3M3 11H9','#947744',.7));
  if (/fossil coral fan/.test(n)) {
    a.unshift(p('M-29 12L-27-17L-9-28L17-25L29-4L24 24L-4 29L-24 23Z','#a9a58b','#7b8577',1.5));
    for(const s of a.slice(1)){if(s.stroke===c){s.stroke='#e9dfba';s.width=3;}if(s.stroke===g)s.stroke='#8c917b';}
    a.push(lines('M-25-11L-18-7M17-19L13-13M19 16L14 21M-16 19L-12 23','#6e7e72',.8));
  }
  return a;
}

function artwork(item) {
  const config = catalog.get(artworkId(item));
  if (!config) return null;
  if (!drawings.has(config.id)) drawings.set(config.id, design(config));
  return drawings.get(config.id);
}

export function treasureSvg(item) {
  const id = artworkId(item);
  const art = artwork(item);
  if (!art) return null;
  if (!svgCache.has(id)) {
    const colors=[...new Set(art.map(s=>s.fill).filter(color=>/^#[\da-f]{6}$/i.test(color)))];
    const defs=colors.map(color=>`<linearGradient id="${id}-${color.slice(1)}" x1="-18" y1="-25" x2="16" y2="28" gradientUnits="userSpaceOnUse"><stop stop-color="${tone(color,1.18,18)}"/><stop offset=".42" stop-color="${color}"/><stop offset="1" stop-color="${tone(color,.55)}"/></linearGradient>`).join('');
    svgCache.set(id, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-34 -34 68 68" width="64" height="64" data-treasure="${id}" aria-hidden="true"><defs>${defs}</defs><g stroke-linecap="round" stroke-linejoin="round">${art.map(s => `<path d="${s.d}" fill="${colors.includes(s.fill)?`url(#${id}-${s.fill.slice(1)})`:s.fill}" stroke="${s.stroke}" stroke-width="${s.width}" opacity="${s.opacity}"/>`).join('')}</g></svg>`);
  }
  return svgCache.get(id);
}

function tone(color,factor,add=0){return '#'+color.slice(1).match(/../g).map(channel=>Math.min(255,Math.round(parseInt(channel,16)*factor+add)).toString(16).padStart(2,'0')).join('');}

export function drawTreasureArtwork(ctx, item, scale = 1) {
  const id = artworkId(item);
  const art = artwork(item);
  if (!art || typeof Path2D === 'undefined') return false;
  // Rasterize once, with extra detail for the engraved meteorite compass.
  // World rendering is then one cheap blit,
  // rather than rebuilding material gradients and dozens of paths each frame.
  if (!sprites.has(id)) {
    const resolution=id==='realm_3_treasure_0'?4:2;
    const canvas = document.createElement('canvas'); canvas.width=68*resolution;canvas.height=68*resolution;
    const paint=canvas.getContext('2d');paint.scale(resolution,resolution);paint.translate(34,34);paint.lineCap='round';paint.lineJoin='round';
    const materials=new Map();
    for(const shape of art){
      if(!paths.has(shape))paths.set(shape,new Path2D(shape.d));
      let fill=shape.fill;
      if(/^#[\da-f]{6}$/i.test(fill)){
        if(!materials.has(fill)){const material=paint.createLinearGradient(-18,-25,16,28);material.addColorStop(0,tone(fill,1.18,18));material.addColorStop(.42,fill);material.addColorStop(1,tone(fill,.55));materials.set(fill,material);}
        fill=materials.get(fill);
      }
      paint.fillStyle=fill;paint.strokeStyle=shape.stroke;paint.lineWidth=shape.width;paint.globalAlpha=shape.opacity;
      if(shape.fill!=='none')paint.fill(paths.get(shape));
      if(shape.stroke!=='none')paint.stroke(paths.get(shape));
    }
    sprites.set(id,canvas);
  }
  ctx.drawImage(sprites.get(id),-34*scale,-34*scale,68*scale,68*scale);
  return true;
}
