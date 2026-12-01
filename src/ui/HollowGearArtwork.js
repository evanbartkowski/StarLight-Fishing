const shapes = {
  hollowLine: "M8 34c0-15 24-15 24 0S8 49 8 34m0-12c0-15 24-15 24 0M19 10v35",
  hollowLantern:
    "M17 11v-3a7 7 0 0 1 14 0v3M13 15h22v26H13ZM10 43h28M18 21l6-5 6 5v14l-6 5-6-5Z",
  crystalLure: "m24 5 10 13-4 22-6 5-6-5-4-22Zm0 0v40M14 18h20",
  echoLure: "M20 8c-13 3-13 29 0 32l9-7V15Zm15 9q8 7 0 14m5-19q13 12 0 24",
  hollowPressure:
    "M12 12h24v13c0 13-12 19-12 19S12 38 12 25Zm8 7h8v12h-8m-4-5h16",
  hollowReel:
    "M24 8a16 16 0 1 0 0 32 16 16 0 0 0 0-32Zm0 7a9 9 0 1 1 0 18 9 9 0 0 1 0-18Zm0 10 15 15h6M8 8l5 5",
};
export const hollowGearArt = (id) =>
  shapes[id]
    ? `<svg viewBox="0 0 48 48" role="img" aria-label="Cave equipment"><defs><radialGradient id="hollow-gear-${id}"><stop stop-color="#8bd8e9" stop-opacity=".3"/><stop offset="1" stop-color="#8b8fe9" stop-opacity="0"/></radialGradient></defs><circle cx="24" cy="24" r="24" fill="url(#hollow-gear-${id})"/><path d="${shapes[id]}" fill="none" stroke="#b0dbe7" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`
    : "";
