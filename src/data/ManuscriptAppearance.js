// Each surviving document keeps a material, condition and hand of its own.
// Colors are fixed authoring data; archives store only the manuscript identity.
const appearance=(paper,wear,script,light,mid,edge,ink,muted,accent)=>Object.freeze({paper,wear,script,light,mid,edge,ink,muted,accent});
const appearances={
 kitchen_second_bowl:appearance('ochre','torn','hand','#cbb381','#ead4a5','#ad885d','#4c4436','#78644b','#934d4e'),
 alden_eraser:appearance('chart','folded','serif','#a9bfb8','#dce2cd','#8ea59e','#304b50','#516e70','#557e83'),
 curtis_last_receipt:appearance('dark','salt','ledger','#332e32','#514347','#242329','#e9d3b0','#c7b49c','#be9284'),
 shoals_bell:appearance('vellum','foxed','ancient','#c9c8aa','#ebe7d0','#aaa98d','#40534b','#617364','#7f9475'),
 shoals_ropewalk:appearance('fiber','repaired','hand','#bda67e','#dbc6a3','#987a58','#624633','#85684d','#9a5350'),
 nell_echo:appearance('field','waterline','field','#bec8c3','#e2e4d3','#a1afa8','#334d55','#5d7477','#8c5259'),
 trench_lantern:appearance('vellum','salt','script','#c3d4cf','#e3e9d6','#9fb6b0','#31555c','#5b7374','#709e9a'),
 trench_garden:appearance('fiber','foxed','ancient','#9cac97','#c5d0b6','#7d927e','#304d40','#57705c','#6d8a64'),
 issara_unwritten_song:appearance('moon','waterline','script','#c3bfd3','#e5dfed','#aaa1bf','#57476f','#7a6a8c','#ab92b2'),
 astral_meteor:appearance('charred','scorched','field','#bfa37e','#e4cfab','#846348','#55416b','#7c6480','#a47775'),
 astral_mender:appearance('vellum','stitched','hand','#cfd8d5','#f0edda','#b3c4c3','#4b5d86','#728398','#839dbe'),
 atlantis_door:appearance('edict','torn','serif','#b6c1ad','#dde1c8','#829b84','#315e52','#5c7c68','#719e7b'),
 atlantis_orchestra:appearance('dark','waterline','script','#253e3d','#3d5551','#192f32','#e7d7a8','#b9c3a4','#a2bfad'),
 aether_post:appearance('airmail','folded','hand','#ccd4dd','#eee7dc','#a8bac9','#63506d','#877087','#a17787'),
 aether_anchor:appearance('fiber','salt','ledger','#b4b3ac','#d7d5c1','#8c9290','#4b5361','#727785','#8994a8'),
 hellfire_cup:appearance('charred','scorched','ancient','#3d2b22','#634939','#271d1c','#f1d3a5','#c1a081','#db9d68'),
 hellfire_whale:appearance('field','scorched','field','#c0b5a3','#ded4be','#8f7e6d','#634333','#866752','#b2674e'),
 void_tomorrow:appearance('moon','folded','hand','#b9b1c8','#d7cbdc','#91819f','#57406d','#7a618b','#9b7cb4'),
 void_window:appearance('dark','gilded','ancient','#1d2438','#30334c','#121c30','#f1dfb7','#c6bbab','#d8bf86'),
};
const fallback=appearance('vellum','foxed','script','#d8c393','#f3e8c8','#b8a079','#62543f','#88715a','#b89a63');
export function manuscriptAppearance(page){return appearances[page?.id]||fallback;}
