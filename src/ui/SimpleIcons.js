// Original small vector illustrations: soft colors, rounded contours, no font glyphs.
const sun='<circle cx="16" cy="16" r="7" fill="#f8cb76"/><path d="M16 3v3m0 20v3M3 16h3m20 0h3M7 7l2 2m14 14 2 2M7 25l2-2M23 9l2-2" stroke="#f8cb76" stroke-width="2"/>';
const cloud='<path d="M8 24C1 24 2 14 9 15 8 5 23 5 24 15c8-1 9 9 1 9Z" fill="#d8e9ed" stroke="#97bacb"/>';
const eye='<path d="M13 16h.01m6 0h.01" stroke="#655450" stroke-width="2" stroke-linecap="round"/><path d="M14 20q2 2 4 0" fill="none" stroke="#9b6d66" stroke-linecap="round"/>';
const medal=(metal,rim)=>`<path d="m9 3 7 3 7-3-2 13H11Z" fill="#8d9dbb"/><path d="m11 3 5 10 5-10" fill="none" stroke="#d6e4e4" stroke-width="2"/><circle cx="16" cy="21" r="9" fill="${metal}" stroke="${rim}" stroke-width="1.2"/><circle cx="16" cy="21" r="6" fill="none" stroke="${rim}"/><path d="m16 16 1.5 3 3.5.5-2.5 2.4.6 3.5-3.1-1.7-3.1 1.7.6-3.5-2.5-2.4 3.5-.5Z" fill="#fff0cf"/>`;
const motifs={
 pencil:'<path d="m5 22-2 8 8-2L28 11 21 4Z" fill="#dfc98d" stroke="#a3c2cb"/><path d="m19 6 7 7M6 22l5 5M9 23 23 9" fill="none" stroke="#fff0bf" stroke-width="1.6"/><path d="m3 30 2-8 6 6Z" fill="#adc5d0"/><path d="m21 4 3-2q2-1 4 2l2 2q1 2-2 5Z" fill="#b68fae"/>',
 check:'<path d="m16 2 5 2 5 1 2 6 2 5-3 5-2 6-6 1-3 2-5-3-6-2-1-6-2-3 3-5 2-6 6-1Z" fill="#8ac5b2" stroke="#bce2c9"/><circle cx="16" cy="16" r="9" fill="#386d70"/><path d="m10 16 4 4 8-9" fill="none" stroke="#e0efd4" stroke-width="2.6" stroke-linecap="round"/>',
 lock:'<path d="M9 14V9a7 7 0 0 1 14 0v5" fill="none" stroke="#9cb4c5" stroke-width="3"/><rect x="5" y="13" width="22" height="16" rx="4" fill="#c3ad87" stroke="#e1d0a8"/><circle cx="16" cy="20" r="2.5" fill="#52637b"/><path d="M16 21v4" stroke="#52637b" stroke-width="2"/>',
 trophy:'<path d="M9 7H4v5q0 7 8 7m11-12h5v5q0 7-8 7" fill="none" stroke="#c8a777" stroke-width="2.5"/><path d="M8 3h16l-1 12q-1 7-7 7t-7-7Z" fill="#e7c486" stroke="#ad895c"/><path d="M11 6h3v10q0 3 2 4-5-1-5-6Z" fill="#fff0c4"/><path d="M16 22v5m-6 2h12" stroke="#e7c486" stroke-width="3" stroke-linecap="round"/><path d="m17 8 1 3 3 1-3 1-1 3-1-3-3-1 3-1Z" fill="#fff0c4"/>',
 medal:medal('#e7c486','#b58f5e'),
 medal_silver:medal('#b8d0df','#7f9cac'),
 medal_bronze:medal('#d3a087','#a77868'),
 captain:'<path d="M5 29q0-9 11-9t11 9" fill="#547e95" stroke="#86aebb"/><path d="m11 21 5 6 5-6" fill="#e4d9be"/><path d="M9 12q0-9 7-9t7 9v4q-1 7-7 7t-7-7Z" fill="#d9b69d"/><path d="M8 14V9h16v5l-3-3H11Z" fill="#635757"/><path d="M5 8q-3-8 11-7T27 8l-4 3H9Z" fill="#e1e5d8" stroke="#89a4b4"/><path d="M8 10q8 6 16 0" fill="#334e67"/><path d="M16 3v5m-3-2q3 4 6 0" fill="none" stroke="#b99d6b"/><path d="M12 15h.1m7 0h.1" stroke="#404c59" stroke-width="1.6" stroke-linecap="round"/><path d="M14 19q2 2 4 0" fill="none" stroke="#9e706d"/>',
 refresh:'<path d="M26 12A11 11 0 0 0 7 8L4 12m2 8a11 11 0 0 0 19 4l3-4" fill="none" stroke="#afd5da" stroke-width="2.3" stroke-linecap="round"/><path d="m3 5 1 8 8-1m17 15-1-8-8 1" fill="none" stroke="#e7cf9d" stroke-width="2.3" stroke-linecap="round"/>',
 scroll:'<path d="M9 4h17q-4 1-4 6v14q0 5-5 5H5q5-2 4-6Z" fill="#e1cfaa" stroke="#ac9675"/><path d="M9 4Q1 2 3 10h6m13 14h7q0 6-7 5h-6" fill="#f0dfba" stroke="#ac9675"/><path d="M12 11h7m-7 4h7m-7 4h5" stroke="#9d886a" stroke-width="1.3" stroke-linecap="round"/>',
 cavern:'<path d="M2 27 4 15 12 4h10l7 11 1 12Z" fill="#789697" stroke="#a7b9ae"/><path d="M8 27V18q8-17 16 0v9Z" fill="#193b4a"/><path d="m12 9 1 9 3-7 3 5 2-7M7 27l3-7 2 7m8 0 2-6 4 6" fill="#a9c6bc"/><path d="m17 21 2-4 2 4-2 3Z" fill="#a1e2d5"/><path d="M3 29h26" stroke="#678f94" stroke-width="2" stroke-linecap="round"/>',
 timer:'<circle cx="16" cy="18" r="11" fill="#a9c7ce" stroke="#6e92a6"/><circle cx="16" cy="18" r="8" fill="#e5e5d3"/><path d="M16 18v-5m0 5 4 2M16 3v4m-4-4h8" stroke="#54758a" stroke-width="2" stroke-linecap="round"/>',
 sun:sun+eye,
 clear:'<path d="m11 6 1.5 3.6L16 11l-3.5 1.4L11 16l-1.5-3.6L6 11l3.5-1.4Z" fill="#a5f3fc" stroke="#67e8f9" stroke-width=".8"/><path d="m22 10 1.1 2.4 2.4 1.1-2.4 1.1L22 17l-1.1-2.4-2.4-1.1 2.4-1.1Z" fill="#fef08a"/><path d="M5 22q5-3 10 0t12 0" fill="none" stroke="#7dd3fc" stroke-width="2" stroke-linecap="round"/><path d="M8 27q4-2 8 0t8 0" fill="none" stroke="#bae6fd" stroke-width="1.7" stroke-linecap="round"/>',
 dawn:'<circle cx="16" cy="17" r="8" fill="#f3b68a"/><path d="M5 20h22M8 25h16M16 3v3M5 9l3 2m16 0 3-2" stroke="#f9d3a3" stroke-width="2" stroke-linecap="round"/>',
 sunset:'<circle cx="16" cy="17" r="8" fill="#e9a0a8"/><path d="M5 20h22M8 25h16M16 4v3M5 10l3 2m16 0 3-2" stroke="#f7c6b3" stroke-width="2" stroke-linecap="round"/>',
 moon:'<path d="M23 5C8 10 12 24 26 24 8 38-7 12 11 4q5-2 12 1Z" fill="#d9d0ef" stroke="#aaa3cf"/><path d="m25 9 1 3 3 1-3 1-1 3-1-3-3-1 3-1Z" fill="#f9df99"/>',
 cloud,
 fog:cloud+'<path d="M5 26h19M9 29h18" stroke="#b0d3d6" stroke-width="1.6" stroke-linecap="round"/>',
 rain:cloud+'<path d="m10 26-1 3m8-3-1 3m8-3-1 3" stroke="#8acfe4" stroke-width="2" stroke-linecap="round"/>',
 storm:cloud+'<path d="m17 15-5 9h5l-1 7 8-11h-6l2-5Z" fill="#f6d385" stroke="#bba16c"/>',
 blood_moon:'<circle cx="16" cy="16" r="11" fill="#d68b9e"/><path d="M20 6a11 11 0 0 0 3 20" fill="none" stroke="#edb6b0" stroke-width="2"/><circle cx="12" cy="12" r="2" fill="#b77491"/><circle cx="14" cy="21" r="3" fill="#b77491"/>',
 aurora_borealis:'<path d="M3 25V12q6-11 12 0t14-6v18q-9 10-15 1T3 25" fill="#98d7ce"/><path d="M5 22V11m6 12V9m6 15V17m6 5V14m5 4V9" stroke="#cfb7eb" stroke-width="2"/>',
 bucket:'<path d="M8 13V9a8 8 0 0 1 16 0v4" fill="none" stroke="#b6ccd6" stroke-width="2"/><path d="m5 12 3 17h16l3-17Z" fill="#8cc6d7" stroke="#537d9f" stroke-width="1.5"/><ellipse cx="16" cy="12" rx="11" ry="3" fill="#bdedf0" stroke="#537d9f"/><path d="M11 21q4-5 8-1l4-2v7l-4-2q-4 3-8-2Z" fill="#f5d493"/><circle cx="17" cy="20" r=".7" fill="#537083"/>',
 coin:'<circle cx="16" cy="16" r="12" fill="#f2ce86" stroke="#b99057" stroke-width="1.5"/><circle cx="16" cy="16" r="8.5" fill="none" stroke="#d8ab67"/><path d="m16 9 2 5 5 2-5 2-2 5-2-5-5-2 5-2Z" fill="#fff0bf"/>',
 gem:'<path d="m4 12 7-7h10l7 7-12 16Z" fill="#a8d9ed" stroke="#709bbb" stroke-width="1.3"/><path d="M4 12h24M11 5l5 23 5-23" fill="none" stroke="#e0f6fa" stroke-width="1.3"/>',
 shield:'<path d="m16 3 11 5v9q-1 8-11 13C6 25 6 22 5 17V8Z" fill="#9fcfca" stroke="#568c9e"/><path d="m11 16 4 4 7-9" fill="none" stroke="#edf4da" stroke-width="2" stroke-linecap="round"/>',
 star:'<path d="m16 3 4 8 9 1-6 7 1 10-8-5-8 5 1-10-6-7 9-1Z" fill="#f2d798" stroke="#c4a578"/>',
 wind:'<path d="M4 12h18q8 0 5-6-4-5-7 0M3 18h19q9 0 5 7-3 4-6 0M6 24h8" fill="none" stroke="#b9dce0" stroke-width="2.2" stroke-linecap="round"/>',
 anchor:'<path d="M16 9v19M6 20q0 9 10 9t10-9M10 13h12M3 22l3-4 4 3m12 0 4-3 3 4" fill="none" stroke="#a9c6d9" stroke-width="2.2" stroke-linecap="round"/><circle cx="16" cy="6" r="3" fill="none" stroke="#a9c6d9" stroke-width="2"/>',
 map:'<path d="m3 7 8-3 10 3 8-3v22l-8 3-10-3-8 3Z" fill="#d7d9ba" stroke="#86a8aa"/><path d="M11 4v22M21 7v22" stroke="#a5b4a8"/><path d="m15 10 6 7-6 6-3-6Z" fill="#92b7be"/>',
 fish:'<path d="M3 17q10-14 20-3l7-5v17l-7-5Q13 31 3 17Z" fill="#a7d8d4" stroke="#648fa5"/><circle cx="19" cy="16" r="2" fill="#fff"/><circle cx="19.5" cy="16" r="1" fill="#344d61"/>',
 shell:'<path d="M16 29C4 25-4 9 6 6q5-4 10 0 5-4 10 0 10 3-10 23Z" fill="#edbdba" stroke="#bc8ea2"/><path d="M16 28 6 7m10 21V7m0 21L26 7" fill="none" stroke="#f7ded0"/>',
 palm:'<path d="M14 29q2-13 5-19" fill="none" stroke="#bd9676" stroke-width="3"/><path d="M19 11Q8-4 3 13q9-5 16-2Q19-1 30 8q-8-2-11 3 15-1 11 12-2-8-11-12Q6 5 7 22q3-8 12-11Z" fill="#94cbb6" stroke="#669e9f"/><path d="M4 29q11-7 25 0" fill="#e5c696"/>',
 roulette:'<circle cx="16" cy="16" r="13" fill="#bd9b7d" stroke="#e2c49c"/><circle cx="16" cy="16" r="10" fill="#354c65"/><path d="M16 6v20M6 16h20M9 9l14 14M9 23 23 9" stroke="#d39b9b" stroke-width="4"/><circle cx="16" cy="16" r="6" fill="#92c4bd"/><circle cx="16" cy="16" r="2" fill="#f5e1b2"/>',
 cards:'<rect x="3" y="6" width="18" height="23" rx="3" fill="#b5c5dd" transform="rotate(-12 12 18)"/><rect x="11" y="3" width="18" height="24" rx="3" fill="#f1e8d8" stroke="#abb6cb"/><path d="m20 9 5 6-5 6-5-6Z" fill="#cf929c"/>',
 chip:'<circle cx="16" cy="16" r="12" fill="#a3ceca" stroke="#e2ebd7" stroke-width="3" stroke-dasharray="4 4"/><circle cx="16" cy="16" r="7" fill="none" stroke="#668e9e"/><path d="m16 10 2 4 4 2-4 2-2 4-2-4-4-2 4-2Z" fill="#f0e6c4"/>',
 heart:'<path d="M16 28C-9 10 10-3 16 8 22-3 41 10 16 28Z" fill="currentColor"/>',
 diamond:'<path d="m16 2 12 14-12 14L4 16Z" fill="currentColor"/>',
 spade:'<path d="M16 2C11 9-2 17 6 24q6 3 10-4-1 6-5 9h10q-4-3-5-9 4 7 10 4C34 17 21 9 16 2Z" fill="currentColor"/>',
 club:'<path d="M16 19C0 31-5 11 9 13-1-3 33-3 23 13c14-2 9 18-7 6-1 5-2 8-5 10h10q-4-3-5-10Z" fill="currentColor"/>',
};
motifs.abyssal_storm=motifs.storm;
const cache=new Map();
export function simpleIcon(name){if(!cache.has(name))cache.set(name,`<svg class="simple-icon" viewBox="0 0 32 32" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false" stroke-linejoin="round">${motifs[name]||motifs.star}</svg>`);return cache.get(name);}
