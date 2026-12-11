import {CEREMONY_DURATION,CEREMONY_REVEAL,CEREMONY_MUSIC} from './RealmCeremonyMusic.js';
import {ZONE_ALMANAC_DATA} from './almanac.config.js';
import {REALM_SCORE_ASSETS} from './RealmScoreAssets.js';
const chapters=[
 {ordinal:'first',scene:'shoals',quote:'The sea remembers the hands that learned its gentleness before they sought its depths.',colors:['#071c2d','#267b8d','#f0d49d','#81e0dc'],creatures:['realm_1_sunlit_humpback_whale','golden_seahorse','realm_1_coral_sea_turtle']},
 {ordinal:'second',scene:'bioluminescence',quote:'When the last daylight leaves, the small and patient lights become the stars.',colors:['#020d18','#15515c','#b6e7e2','#796cd0'],creatures:['ghost_jelly','realm_2_midnight_lantern_ray','realm_2_luminescent_box_jellyfish']},
 {ordinal:'third',scene:'shimmerfall',quote:'No star is lost when it falls. Some are simply learning another sky.',colors:['#100e30','#574781','#e1d7fa','#8ecbff'],creatures:['realm_3_visitor_0','realm_3_crescent_veil_ray','realm_3_sundial_seahorse']},
 {ordinal:'fourth',scene:'atlantis',quote:'A city is not forgotten while one heart can still hear its bells beneath the tide.',colors:['#031c25','#246758','#e4c17a','#7dc9ad'],creatures:['grotto_mythic_sphinx','realm_4_gilded_arch_ray','realm_4_corinthian_seahorse']},
 {ordinal:'fifth',scene:'aether',quote:'Beyond the reach of every anchor, even the ocean learns to dream of flight.',colors:['#1b2047','#766493','#f0dcec','#b7daf3'],creatures:['realm_5_aetherian_water_unicorn','realm_5_gossamer_wing_ray','realm_5_mooncloud_whale']},
 {ordinal:'sixth',scene:'hellfire',quote:'The deep does not kindle its fires to end the world, but to teach it how to begin again.',colors:['#160e1c','#733637','#f7cd8c','#d57754'],creatures:['grotto_mythic_phoenix','realm_6_volcanic_glass_ray','realm_6_brimstone_seahorse']},
 {ordinal:'seventh',scene:'chrono',quote:'At the edge of every ending, the tide keeps one more beginning in its hands.',colors:['#040a1d','#262351','#e1cef8','#81c7d7'],creatures:['chrono_whale','realm_7_visitor_0','realm_7_quantum_veil_ray']},
];
export const REALM_CINEMATICS=Object.fromEntries(chapters.map((chapter,index)=>{const id=index+1,zone=ZONE_ALMANAC_DATA[`sea_${id}`];return[id,{id,...chapter,name:zone.name,perk:zone.perk,title:`Congratulations on conquering the ${chapter.ordinal} realm, ${zone.name}.`,score:REALM_SCORE_ASSETS[id],music:CEREMONY_MUSIC[id],duration:CEREMONY_DURATION,revealAt:CEREMONY_REVEAL,titleFadeAt:8.1}];}));
