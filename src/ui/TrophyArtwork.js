// Hand-authored enamel badges. Every achievement has its own motif.
const motifs = {
  aquarium_breed:'<ellipse cx="17" cy="27" rx="8" ry="11" fill="none" stroke-width="2"/><ellipse cx="31" cy="25" rx="8" ry="13" fill="none" stroke-width="2"/><path d="m13 24 4 3 4-3m6-4 4 4 4-4" fill="none"/>',
  aquarium_gene:'<path d="M16 8c24 8-8 24 16 32M32 8C8 16 40 32 16 40M18 13h12m-9 7h6m-6 8h6m-9 7h12" fill="none" stroke-width="2"/>',
  aquarium_grown:'<path d="M24 39V17m0 13C8 31 9 16 24 24m0-1c16 1 15-14 0-7" fill="none" stroke-width="2"/><path d="m24 6 3 5-3 5-3-5Z"/>',
  aquarium_legends:'<path d="m9 29-2-14 10 7 7-14 7 14 10-7-2 14Zm2 4h26v6H11Z" fill="none" stroke-width="2"/>',
  aquarium_visitors:'<path d="M8 37h32M12 35V19l12-9 12 9v16M20 35V24h8v11" fill="none" stroke-width="2"/><circle cx="8" cy="18" r="4"/><circle cx="40" cy="18" r="4"/>',
  aquarium_palace:'<path d="M7 39V23h9V13l8-7 8 7v10h9v16ZM11 23v-8l-4-4-4 4v8m34 0v-8l4-4 4 4v8M20 39V28h8v11" fill="none" stroke-width="2"/>',
  echoes_first:'<path d="M19 9h10v6l5 5v16q0 4-10 4t-10-4V20l5-5Zm0 0V6h10v3" fill="none" stroke-width="2"/><path d="m24 21 2 5 5 2-5 2-2 5-2-5-5-2 5-2Z"/>',
  echoes_five:'<path d="M13 10h23v25q0 5-6 5H13q-5 0-5-5t5-5h17M13 10q-5 0-5 5v20m22-5v5q0 5 6 5M17 18h13m-13 5h10" fill="none" stroke-width="2"/>',
  echoes_ten:'<path d="M10 13q8-4 14 1 7-5 14-1v24q-7-4-14 0-6-4-14 0Zm14 1v23" fill="none" stroke-width="2"/><path d="m17 17 1.5 4 4 1.5-4 1.5-1.5 4-1.5-4-4-1.5 4-1.5Z"/>',
  echoes_fifteen:'<path d="M9 31q8-7 15 0t15 0M9 37q8-7 15 0t15 0" fill="none" stroke-width="2"/><path d="m24 7 3 10 10 3-10 3-3 10-3-10-10-3 10-3Z"/>',
  echoes_complete:'<circle cx="24" cy="23" r="16" fill="none"/><path d="m24 7 4 11 11 4-11 4-4 12-4-12-11-4 11-4ZM8 38q8-4 16 0t16 0" fill="none" stroke-width="2"/><circle cx="24" cy="22" r="3"/>',
  first_catch:'<path d="M12 25q9-13 20-3l6-4v15l-6-4q-11 10-20-4Z"/><circle cx="28" cy="23" r="1.3" fill="#112b42"/><path d="M19 13v6q0 4-4 4" fill="none"/>',
  divine_angler:'<path d="m24 9 4 11 11 4-11 4-4 11-4-11-11-4 11-4Z"/><circle cx="24" cy="24" r="6" fill="#9db4e8"/>',
  reach_sea2:'<path d="M18 38q-8-12 3-24m8 24q-6-17 4-26M18 28l-7-6m10-1 5-6m3 15 8-7" fill="none" stroke-width="3"/>',
  reach_sea3:'<circle cx="24" cy="24" r="7"/><ellipse cx="24" cy="24" rx="17" ry="6" transform="rotate(-30 24 24)" fill="none"/><path d="m13 11 1 3 3 1-3 1-1 3-1-3-3-1 3-1Z"/>',
  reach_sea4:'<path d="m10 18 14-8 14 8ZM13 20h5v15h-5Zm17 0h5v15h-5Zm-8 0h4v15h-4ZM10 37h28"/>',
  reach_sea5:'<path d="M11 29q-2-9 7-10 1-12 12-7 6 1 6 9 8 3 2 10H12Z"/><path d="m24 19 2 6 6 1-6 2-2 6-2-6-6-2 6-1Z" fill="#fff1d1"/>',
  reach_sea6:'<path d="m10 36 10-21h8l10 21Z"/><path d="m20 15 4 8 4-8M20 11l-3-5m8 4 2-5m5 8 5-3" fill="none" stroke="#ffa97d" stroke-width="2"/>',
  reach_sea7:'<circle cx="24" cy="24" r="14" fill="none"/><path d="M24 13v12l8 5M14 11l-5 1 1 6m24 20 5-1-1-6" fill="none" stroke-width="2"/><circle cx="24" cy="24" r="3"/>',
  level_5:'<path d="m13 29 11-10 11 10-3 4-8-7-8 7Z"/>',
  level_10:'<path d="m13 24 11-10 11 10-3 4-8-7-8 7Zm0 10 11-10 11 10-3 4-8-7-8 7Z"/>',
  level_20:'<path d="m13 20 11-10 11 10m-22 9 11-10 11 10m-22 9 11-10 11 10" fill="none" stroke-width="4"/>',
  first_fossil:'<path d="M34 15c-18-11-29 12-14 19 12 7 22-10 10-16-8-5-16 7-8 11 5 3 9-5 4-6" fill="none" stroke-width="3"/>',
  all_fossils:'<path d="M12 16h24v22H12Z" fill="none"/><path d="m15 28 19-8m-17 0 9 15m-8-10 13 1m-7-5 1 13" fill="none" stroke-width="2"/>',
  fossil_set_megalodonJaw:'<path d="M11 19q13-18 26 0v10q-13 14-26 0Z" fill="none" stroke-width="3"/><path d="m14 17 4 7 3-10 4 9 3-9 3 10 4-7m-19 15 3-6 4 9 4-9 3 7" fill="none"/>',
  fossil_set_dunkleosteus:'<path d="m10 24 12-12 15 4 3 13-15 8-15-8Zm12-12 3 25m-15-13 30 5m-15-4 12-9" fill="none" stroke-width="2.5"/><circle cx="32" cy="22" r="2"/>',
  fossil_set_plesiosaur:'<path d="M12 29q16 10 17-4t8-12m-11 16-9-12m5 14-8 7m14-9 9 8" fill="none" stroke-width="3"/><path d="M12 29h17" fill="none" stroke-dasharray="2 2"/>',
  catch_trophy:'<path d="M15 12h18v11q0 9-9 9t-9-9Zm0 4H9v6q0 5 7 5m17-11h6v6q0 5-7 5M24 32v6m-8 1h16" fill="none" stroke-width="2.5"/>',
  catch_legendary:'<path d="M11 28q11-17 24-3l5-5v16l-6-6q-13 9-23-2Z"/><path d="m22 8 2 5 5 2-5 2-2 5-2-5-5-2 5-2Z" fill="#fff3cc"/>',
  shiny_finder:'<path d="m24 8 14 14-14 18L10 22Zm-14 14h28M24 8l-6 14 6 18 6-18Z" fill="none" stroke-width="2"/>',
  journal_14:'<path d="M11 12q7-3 13 2 6-5 13-2v24q-7-3-13 1-6-4-13-1Zm13 2v23m-9-17h5m-5 6h5m9-6h4m-4 6h4" fill="none" stroke-width="2"/>',
  journal_complete:'<path d="M12 10h24v29H12Z" fill="none" stroke-width="2"/><path d="m17 25 5 5 10-13" fill="none" stroke-width="3"/><path d="M16 10v29" fill="none"/>',
  cartographer_unknown:'<path d="m9 14 10-4 10 4 10-4v25l-10 4-10-4-10 4Zm10-4v25m10-21v25" fill="none" stroke-width="2"/><circle cx="25" cy="23" r="5"/><path d="m25 18 2 5-2 5-2-5Z" fill="#fff3d4"/>',
  friend_of_the_deep:'<path d="M12 26q-8-12 4-15 6-1 8 5 2-6 8-5 12 3 4 15L24 38Z" fill="none" stroke-width="2"/><circle cx="24" cy="25" r="5"/><circle cx="17" cy="20" r="2"/><circle cx="31" cy="20" r="2"/>',
  titan_tamer:'<path d="M9 30q3-18 18-14l11 8-9 9-9-5-11 2Zm12-14-5-7 12 7M12 30l-3 8 11-10"/><circle cx="29" cy="23" r="2" fill="#112b42"/>',
  patience_of_the_tide:'<path d="M15 10h18m-18 28h18M17 11v6l14 14v6m0-26v6L17 31v6" fill="none" stroke-width="2"/><path d="m19 34 5-5 5 5Z"/>',
  coin:'<circle cx="24" cy="24" r="14"/><circle cx="24" cy="24" r="10" fill="none" stroke="#81673b"/><path d="M24 16v16m5-12q-10-7-10 0t10 8q-4 7-10 0" fill="none" stroke="#81673b" stroke-width="2"/>',
  gem:'<path d="m10 18 7-8h14l7 8-14 21Zm0 0h28M17 10l7 29 7-29" fill="none" stroke-width="2"/>',
  star:'<path d="m24 9 4 10 11 1-8 7 2 12-9-6-9 6 2-12-8-7 11-1Z"/>',
  lock:'<rect x="13" y="22" width="22" height="17" rx="3"/><path d="M17 22v-7a7 7 0 0 1 14 0v7" fill="none" stroke-width="3"/><circle cx="24" cy="29" r="2" fill="#112b42"/>',
  check:'<circle cx="24" cy="24" r="16" fill="none" stroke-width="2"/><path d="m15 24 6 6 13-14" fill="none" stroke-width="3"/>',
};
const cache=new Map();
export function trophyArtwork(id) {
  if(!cache.has(id)){
    const motif=motifs[id]||motifs.catch_trophy;
    const hue=[...id].reduce((n,c)=>n+c.charCodeAt(0),0)%4;
    const color=['#d9c394','#9cd7cd','#b8c9ed','#d8b7d9'][hue];
    cache.set(id,`<svg class="trophy-art" viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><path d="m24 2 19 10v24L24 46 5 36V12Z" fill="#16344b" stroke="${color}" stroke-width="1.2"/><g fill="${color}" stroke="${color}" stroke-width="1" stroke-linecap="round" stroke-linejoin="round">${motif}</g></svg>`);
  }return cache.get(id);
}
