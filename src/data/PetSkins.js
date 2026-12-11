import { COSMETICS } from '../../functions/shared/GemShopCatalog.js';
// Shared colors drive the actual companions and their crew portraits.
const look = (id, label, cost, desc, colors, motif = 'none') => Object.freeze({ id, label, cost, desc,
  colors: Object.freeze(colors), motif });
export const PET_SKINS = Object.freeze({
  cat: Object.freeze({
    default: look('default', 'Seaside Calico', 0, 'Angela’s familiar ginger coat and snowy paws.', { top: '#fb923c', body: '#ea580c', shadow: '#9a3412', fin: '#c2410c', belly: '#f8fafc', patch: '#78350f', accent: '#2dd4bf', eye: '#6fba90' }),
    midnight: look('midnight', 'Midnight Familiar', 12, 'Ink-violet fur, silver starlight and a tiny moon charm.', { top: '#7681ad', body: '#414565', shadow: '#20243e', fin: '#343850', belly: '#d8dcf1', patch: '#272c4b', accent: '#9ce3e3', eye: '#99e4d1' }, 'stars'),
    sakura: look('sakura', 'Sakura Cloud', 20, 'A soft cream coat with rosy petals and a seafoam bow.', { top: '#fff0da', body: '#f4d7ce', shadow: '#c594ab', fin: '#cc8da5', belly: '#fff5e9', patch: '#dd9eb5', accent: '#7ccdbd', eye: '#7c9ed6' }, 'petals'),
  }),
  pelican: Object.freeze({
    default: look('default', 'Coastal Seafarer', 0, 'Ivory feathers, slate wings and a sunny bill.', { top: '#ffffff', body: '#f1f5f9', shadow: '#cbd5e1', fin: '#64748b', belly: '#f8fafc', patch: '#94a3b8', accent: '#f59e0b', eye: '#0f172a' }),
    storm: look('storm', 'Storm Courier', 12, 'Slate-blue plumage, silver wing bars and a copper scarf.', { top: '#b6ceda', body: '#7894ad', shadow: '#3e586f', fin: '#304b68', belly: '#dce6ec', patch: '#96c1ce', accent: '#deaa75', eye: '#123847' }, 'scarf'),
    sunset: look('sunset', 'Astral Wayfarer', 20, 'Moon-ivory plumage, an embroidered midnight mantle and a gilded comet crest.', { top: '#f5f2de', body: '#dce8e6', shadow: '#9aadc6', fin: '#3d587c', belly: '#fcf4dc', patch: '#8acbd0', accent: '#ebd093', eye: '#35588a' }, 'constellation'),
  }),
  dolphin: Object.freeze({
    default: look('default', 'Bluewater Friend', 0, 'Gracie’s gentle periwinkle-blue ocean coat.', { top: '#7c9be0', body: '#6583be', shadow: '#5370ab', fin: '#ffffff', belly: '#dbeafe', patch: '#9ec5ee', accent: '#a7e4ef', eye: '#0f172a' }),
    aurora: look('aurora', 'Aurora Tide', 12, 'Violet-to-teal silk, a pearl wave and tiny star freckles.', { top: '#b6a5e8', body: '#5c9eb5', shadow: '#376b9b', fin: '#d4ecf1', belly: '#d9edf2', patch: '#88dbcf', accent: '#b9ece4', eye: '#16364a' }, 'aurora'),
    rose: look('rose', 'Rosewater', 20, 'Pearlescent rose with flowing ivory markings.', { top: '#f1b6d0', body: '#d48eaf', shadow: '#9b719f', fin: '#fff0e4', belly: '#ffe5e4', patch: '#f7d5dd', accent: '#fff0d4', eye: '#473b62' }, 'wave'),
  }),
  shark: Object.freeze({
    default: look('default', 'Silver Reef', 0, 'Sylus’s classic blue coat and silver belly.', { top: '#6093cd', body: '#5587c1', shadow: '#3f6fa3', fin: '#477aa8', belly: '#dbeafe', patch: '#8ab4dd', accent: '#d2e5f1', eye: '#0f172a' }),
    tiger: look('tiger', 'Tiger Reef', 12, 'Warm sandstone, bold cocoa stripes and ivory fin tips.', { top: '#e2bd86', body: '#ba916d', shadow: '#846757', fin: '#987459', belly: '#f3dfc2', patch: '#604e4d', accent: '#fff0d2', eye: '#293b4d' }, 'tiger'),
    abyss: look('abyss', 'Abyssal Sentinel', 20, 'Midnight armor with cyan seams and a silver underside.', { top: '#606a9c', body: '#343e67', shadow: '#202a4c', fin: '#2c3559', belly: '#bdcede', patch: '#8adbdc', accent: '#78d9e5', eye: '#e1faf5' }, 'abyss'),
  }),
});

export function getPetLook(petId, skinId = 'default') {
  const family = Object.hasOwn(PET_SKINS, petId) ? PET_SKINS[petId] : null;
  const premium = typeof skinId === 'string' && skinId.startsWith('premium:') ? COSMETICS[skinId.slice(8)] : null;
  if (family && premium?.slot === 'companion') {
    const [pearl,body,gold] = premium.colors;
    return { ...family.default, id:skinId, label:premium.name, motif:({voyager:'constellation',sakura:'petals',sovereign:'abyss',divine:'constellation',crystal:'wave'})[premium.motif]||(premium.theme==='ice'?'constellation':'aurora'), colors:{...family.default.colors,top:pearl,body,shadow:premium.colors[3]||(premium.theme==='ice'?'#465f8e':premium.theme==='rose'?'#75577c':'#574374'),belly:pearl,patch:gold,accent:gold,fin:body} };
  }
  return family ? (Object.hasOwn(family, skinId) ? family[skinId] : family.default) : null;
}

export function normalizePetLooks(owned = {}, selected = {}) {
  const ownedPetSkins = {}, petSkins = {};
  for (const petId of Object.keys(PET_SKINS)) {
    ownedPetSkins[petId] = [...new Set(['default', ...(Array.isArray(owned?.[petId]) ? owned[petId].filter(id => Object.hasOwn(PET_SKINS[petId], id)) : [])])];
    petSkins[petId] = ownedPetSkins[petId].includes(selected?.[petId]) ? selected[petId] : 'default';
  }
  return { ownedPetSkins, petSkins };
}
