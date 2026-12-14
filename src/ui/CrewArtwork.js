import { getPetLook } from '../data/PetSkins.js';
// Original portraits, safely inset inside the journal's round frames.
const portrait = body => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96" aria-hidden="true"><circle cx="48" cy="48" r="48" fill="#102b40"/><circle cx="48" cy="43" r="35" fill="#18465b"/><path d="M7 68Q27 59 48 68T89 68V96H7Z" fill="#22566b"/><path d="M12 75Q30 68 49 76T84 75" fill="none" stroke="#6aa4b4" stroke-width="1"/>${body}</svg>`;
const eye = (x,y) => `<circle cx="${x}" cy="${y}" r="3.2" fill="#102b40"/><circle cx="${x+.9}" cy="${y-1}" r="1" fill="#fff"/>`;
export const CREW_PORTRAITS = {
  cat: portrait(`<path d="M28 70Q26 48 35 45H61Q70 50 68 72Z" fill="#f2e4d8" stroke="#213a4e" stroke-width="1.5"/><path d="M29 56Q28 44 22 29L38 34Q48 30 59 34L75 28 68 53Q66 69 48 69T29 56" fill="#f5e8d9" stroke="#213a4e" stroke-width="1.5"/><path d="M23 30 39 35 42 49 33 55Q26 46 23 30" fill="#ca7544"/><path d="M60 34 74 29 67 51 55 46Z" fill="#4c4851"/><path d="m28 35 7 4-4 6m32-7 7-4-3 11" fill="#dca6a0"/><path d="M43 34Q52 30 57 36L53 48 47 45Z" fill="#ca7544"/><ellipse cx="38" cy="50" rx="4" ry="5" fill="#6fba90"/><ellipse cx="58" cy="50" rx="4" ry="5" fill="#6fba90"/><path d="M38 47v6m20-6v6" stroke="#193f3c" stroke-width="1.8"/><circle cx="39" cy="48" r="1.2" fill="#fff"/><circle cx="59" cy="48" r="1.2" fill="#fff"/><path d="m45 56 3 3 3-3Z" fill="#c17d87"/><path d="M48 59q-3 6-7 1m7-1q3 6 7 1M34 57 19 54m15 7-14 2m42-6 15-3m-15 7 14 2" fill="none" stroke="#f2eee5" stroke-width="1.2" stroke-linecap="round"/><ellipse cx="36" cy="73" rx="8" ry="4" fill="#f2e4d8"/><ellipse cx="61" cy="73" rx="8" ry="4" fill="#ca7544"/>`),
  shark: portrait(`<path d="m28 52-14-16 2 19-4 14 19-9" fill="#7195a8" stroke="#20384d" stroke-width="1.5"/><path d="M40 42 51 23 59 44" fill="#83a2b3" stroke="#20384d" stroke-width="1.5"/><path d="M23 55Q35 33 62 42 78 47 83 59 66 73 41 65Z" fill="#8faab8" stroke="#20384d" stroke-width="1.5"/><path d="M30 59Q53 58 79 61 58 73 30 59" fill="#e2eceb"/><path d="M47 63Q39 79 59 72L64 63" fill="#6d91a6" stroke="#20384d" stroke-width="1.2"/>${eye(69,53)}<path d="M46 49q-3 5-1 9m5-9q-3 5-1 9m5-8q-2 4-1 8" fill="none" stroke="#4b6c80" stroke-width="1.3"/><path d="M70 62q6 2 11-3" fill="none" stroke="#28435a" stroke-width="1.2"/><path d="m74 63 2 3 2-4" fill="#fff"/>`),
  pelican: portrait(`<path d="M31 67 29 78m12-10 3 11" stroke="#d7a261" stroke-width="3"/><path d="M27 80h-8m23 0h10" stroke="#d7a261" stroke-width="2"/><path d="M17 58Q15 44 31 43L46 34Q54 34 57 42L55 54Q47 79 20 68Z" fill="#eee8d8" stroke="#294359" stroke-width="1.5"/><path d="M26 49Q37 45 45 59L27 68 20 61Z" fill="#93a6ac"/><path d="M25 52 36 61m-12-4 10 9" stroke="#c8d2ce" stroke-width="1.2"/><path d="M40 43Q35 24 48 23 60 23 61 35L56 48" fill="#f9f0d8" stroke="#294359" stroke-width="1.5"/><path d="M46 24q4-10 10-1" fill="#e4d7b8"/>${eye(54,33)}<path d="M56 36Q70 34 82 37Q86 39 80 43L62 48Q56 44 56 36" fill="#e9ae52" stroke="#9b6a42" stroke-width="1.3"/><path d="M57 40Q70 46 78 42Q68 52 58 46Z" fill="#d97706"/><path d="M80 38.5 84 40 80 42.5" fill="#9a3412"/><path d="M58 37.5Q70 36 81 38" fill="none" stroke="#fde68a" stroke-width="1.1"/>`),
  dolphin: portrait(`<path d="M26 57 11 48 16 60 11 72 29 65" fill="#6f9cb7" stroke="#254259" stroke-width="1.5"/><path d="M40 43Q42 25 56 29Q52 36 52 43" fill="#779fb7" stroke="#254259" stroke-width="1.4"/><path d="M22 58C29 40 44 35 58 37C67 38 73 43 76 50C80 51 85 53 86 56C87 59 83 61 77 61C73 61 70 62 66 64C54 71 36 70 22 58Z" fill="#80acc2" stroke="#254259" stroke-width="1.5"/><path d="M27 60C41 65 56 63 68 57C73 56 79 57 83 59C76 62 71 62 66 64C53 71 37 70 27 60Z" fill="#d9e9e5"/><path d="M49 61Q43 79 60 72L63 62" fill="#6a96b2" stroke="#254259" stroke-width="1.3"/><path d="M31 48C42 40 56 39 68 44" fill="none" stroke="#c0dbe1" stroke-width="1.3" stroke-linecap="round"/><ellipse cx="67" cy="54" rx="3.4" ry="2.1" fill="#f9a8d4" opacity="0.45"/><circle cx="67.5" cy="48.5" r="3.1" fill="#102b40"/><circle cx="68.5" cy="47.5" r="1.15" fill="#fff"/><circle cx="66.5" cy="49.7" r="0.55" fill="#bae6fd"/><path d="M72 56.5Q78 58 84 56" fill="none" stroke="#254259" stroke-width="1.2" stroke-linecap="round"/><path d="M64 46.5Q67.5 44.5 70.5 46.5" fill="none" stroke="#254259" stroke-width="0.9" stroke-linecap="round"/><path d="M28 26q-4-6-8-1m50 47q5-5 9 0" fill="none" stroke="#80bdd0"/>`),
};

export function crewPortrait(petId, skinId = 'default') {
  const look = getPetLook(petId, skinId), source = CREW_PORTRAITS[petId];
  if (!look || !source) return '';
  if (look.id === 'default') return source;
  const p = look.colors;
  const maps = {
    cat: { '#f2e4d8': p.belly, '#f5e8d9': p.body, '#ca7544': p.patch, '#4c4851': p.shadow, '#dca6a0': '#e3afc5', '#6fba90': p.eye },
    pelican: { '#eee8d8': p.body, '#93a6ac': p.fin, '#c8d2ce': p.patch, '#f9f0d8': p.belly, '#e4d7b8': p.top },
    dolphin: { '#6f9cb7': p.fin, '#779fb7': p.top, '#80acc2': p.body, '#d9e9e5': p.belly, '#6a96b2': p.shadow, '#c0dbe1': p.patch },
    shark: { '#7195a8': p.fin, '#83a2b3': p.top, '#8faab8': p.body, '#e2eceb': p.belly, '#6d91a6': p.shadow, '#4b6c80': p.patch },
  };
  let art = source.replace(/#[0-9a-f]{6}/g, color => maps[petId][color] || color);
  const accent = p.accent;
  let detail = '';
  if (petId === 'cat') {
    detail = `<path d="M35 65q13 5 27 0" fill="none" stroke="${accent}" stroke-width="3"/>`;
    detail += look.motif === 'stars' ? '<path d="m45 36 2 4 4 1-4 2-2 4-1-4-4-2 4-1Z" fill="#e1eaff"/>'
      : `<path d="m47 69-7-3v7Zm0 0 7-3v7Z" fill="${accent}" stroke="#4c8e8b" stroke-width=".6"/><path d="m55 36 2-4 2 4 4-1-1 4 2 2-4 1-1 4-2-3-4 1 1-4-2-2Z" fill="#f6b8cf"/>`;
  } else if (petId === 'pelican') {
    if (look.motif === 'scarf') {
      detail = `<path d="M39 27q9-5 19-1v5l-19 1Z" fill="#1e293b" stroke="#475569" stroke-width=".7"/><circle cx="52" cy="29" r="4.2" fill="#67e8f9" stroke="#d97706" stroke-width="1.5"/><circle cx="50.6" cy="27.5" r="1.3" fill="#fff"/><path d="M41 45q9 6 16-1l-3 8-7-1-12 15 3-10-6 2Z" fill="${accent}" stroke="#7c2d12" stroke-width=".9"/><circle cx="50" cy="49" r="1.8" fill="#fde68a" stroke="#92400e" stroke-width=".5"/><path d="m23 52 12 3.5M21 57l11 3.5m-9 3.5 9 2.5" fill="none" stroke="#f1f5f9" stroke-width="1.6" stroke-linecap="round"/><path d="m28 53 1.4-2.8 1.4 2.8 2.8.7-2.2 1.9.7 2.8-2.6-1.5-2.5 1.5.6-2.8-2.2-1.9Z" fill="#bae6fd"/>`;
    } else {
      detail = `<path d="M46 24q-3-9 5-1" fill="none" stroke="#fda4af" stroke-width="2.2" stroke-linecap="round"/><path d="M49 23q2-10 7-1" fill="none" stroke="${accent}" stroke-width="2.2" stroke-linecap="round"/><path d="M41 45q9 6 16-1l-3 7q-6 8-15 15l2-8-6 1Z" fill="${accent}" stroke="#115e59" stroke-width=".9"/><circle cx="50" cy="49" r="2.6" fill="#fbbf24" stroke="#92400e" stroke-width=".6"/><circle cx="50" cy="49" r="1.4" fill="#fffbeb"/><path d="M24 50q7 1.5 12 7m-14-1.5q8 2.5 12 7.5" fill="none" stroke="#fef08a" stroke-width="1.6" stroke-linecap="round"/><path d="m32 54 1.6-3.2 1.6 3.2 3.2.8-2.6 2.2.8 3.2-2.9-1.7-2.8 1.7.7-3.2-2.6-2.2Z" fill="#fffbeb"/>`;
    }
  }
  else if (look.motif === 'tiger') detail = `<path d="m33 44 6 1 1 14-6-9Zm10-4 6 1-1 15-5-10Zm11 1 6 2-4 14-2-9Z" fill="${p.patch}"/>`;
  else if (look.motif === 'abyss') detail = `<path d="M28 54q13-18 27-9l-4-16" fill="none" stroke="${accent}" stroke-width="1.5"/><path d="m35 49 1-3 1 3 3 1-3 1-1 3-1-3-3-1Z" fill="#d9ffff"/>`;
  else detail = `<path d="M28 55q12-16 31-7l9-1q-9 9-19 5t-21 3Z" fill="${p.patch}"/><path d="m39 48 1-3 1 3 3 1-3 1-1 3-1-3-3-1Z" fill="${accent}"/>`;
  return art.replace('</svg>', detail + '</svg>');
}
