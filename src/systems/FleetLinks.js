export function aquariumLinkTarget(text) {
  if(typeof text!=='string')return null;
  const encoded=text.match(/[?&]aquarium=([^\s&#]+)/)?.[1];
  if(!encoded)return null;
  try {
    const host=decodeURIComponent(encoded).trim();
    return /^[\w -]{1,128}$/.test(host)?host:null;
  } catch { return null; }
}
