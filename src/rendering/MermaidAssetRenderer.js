// Asset-based Mermaid Character Rendering Engine.
// Supports transparent PNG/WebP illustrations with 2D skeletal mesh strip animation (tail spine + independent flowing hair),
// multi-layer bone-rigged character packs (`mode: 'layered'`), and multi-frame sprite sheets (`mode: 'spritesheet'`).
import { getMermaidAssetConfig, listMermaidAssetIds } from '../data/MermaidAssetManifest.js';
import { getMermaidDesign } from '../data/MermaidDesigns.js';

const TAU = Math.PI * 2;

const imageCache = new Map(); // src -> { status: 'loading'|'ready'|'error', img, promise }
const tintedCache = new Map(); // `${src}|${hairColor}|${isShiny}` -> HTMLCanvasElement
const readyListeners = new Set();

function isBrowserImageSupported() {
  return typeof Image === 'function' && typeof document !== 'undefined';
}

function notifyLoaded(src) {
  for (const fn of readyListeners) {
    try { fn(src); } catch { /* ignore listener error */ }
  }
}

export function onMermaidAssetLoaded(listener) {
  if (typeof listener !== 'function') return () => {};
  readyListeners.add(listener);
  return () => readyListeners.delete(listener);
}

/**
 * Registers an already-decoded HTMLImageElement / HTMLCanvasElement / ImageBitmap for a given src
 * (useful for custom preloaders, mods, or automated tests).
 */
export function setMermaidAssetImage(src, drawable) {
  if (!src || !drawable) return;
  imageCache.set(src, { status: 'ready', img: drawable, promise: Promise.resolve(drawable) });
  notifyLoaded(src);
}

export function loadMermaidImage(src) {
  if (!src) return null;
  const existing = imageCache.get(src);
  if (existing) return existing;
  if (!isBrowserImageSupported()) return null;

  const img = new Image();
  img.decoding = 'async';
  img.crossOrigin = 'anonymous';
  const entry = { status: 'loading', img, promise: null };
  entry.promise = new Promise((resolve) => {
    const finishReady = () => {
      entry.status = 'ready';
      notifyLoaded(src);
      resolve(img);
    };
    img.onload = () => {
      if (typeof img.decode === 'function') {
        img.decode().then(finishReady, finishReady);
      } else {
        finishReady();
      }
    };
    img.onerror = () => {
      entry.status = 'error';
      resolve(null);
    };
  });
  img.src = src;
  imageCache.set(src, entry);
  return entry;
}

export function preloadMermaidAssets(speciesIds = listMermaidAssetIds()) {
  if (!isBrowserImageSupported()) return Promise.resolve([]);
  const promises = [];
  for (const id of speciesIds) {
    const cfg = getMermaidAssetConfig(id);
    if (!cfg) continue;
    if (cfg.mode === 'layered' && cfg.layers) {
      for (const layer of Object.values(cfg.layers)) {
        if (layer?.src) {
          const e = loadMermaidImage(layer.src);
          if (e?.promise) promises.push(e.promise);
        }
      }
    } else if (cfg.mode === 'spritesheet' && cfg.spritesheet?.src) {
      const e = loadMermaidImage(cfg.spritesheet.src);
      if (e?.promise) promises.push(e.promise);
    } else if (cfg.src) {
      const e = loadMermaidImage(cfg.src);
      if (e?.promise) promises.push(e.promise);
    }
  }
  return Promise.all(promises);
}

export function isMermaidAssetReady(speciesId) {
  const cfg = getMermaidAssetConfig(speciesId);
  if (!cfg) return false;
  if (cfg.mode === 'layered' && cfg.layers) {
    const srcs = Object.values(cfg.layers).map(l => l?.src).filter(Boolean);
    return srcs.length > 0 && srcs.every(src => imageCache.get(src)?.status === 'ready');
  }
  if (cfg.mode === 'spritesheet' && cfg.spritesheet?.src) {
    return imageCache.get(cfg.spritesheet.src)?.status === 'ready';
  }
  return Boolean(cfg.src && imageCache.get(cfg.src)?.status === 'ready');
}

export function mermaidPose(t = 0, effort = 1) {
  const time = Number.isFinite(t) ? t : 0;
  const e = Number.isFinite(effort) ? Math.max(0.45, Math.min(1.5, effort)) : 1;
  return {
    tail: Math.sin(time * 0.92 * e) * 3.8,
    fluke: Math.sin(time * 0.92 * e - 0.95) * 4.8,
    hair: Math.sin(time * 0.68 - 0.7) * 3.1,
    hairSec: Math.cos(time * 0.62 - 0.35) * 2.4,
    arm: Math.sin(time * 0.58 + 0.7) * 1.9,
    head: Math.sin(time * 0.52) * 0.55,
    bob: Math.sin(time * 0.68) * 1.15,
    effort: e,
    t: time,
  };
}

function rgbToHsl(r, g, b) {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const l = (max + min) * 0.5;
  if (max === min) return [0, 0, l];
  const d = max - min;
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  let h = 0;
  if (max === rn) h = ((gn - bn) / d + (gn < bn ? 6 : 0)) / 6;
  else if (max === gn) h = ((bn - rn) / d + 2) / 6;
  else h = ((rn - gn) / d + 4) / 6;
  return [h, s, l];
}

function hslToRgb(h, s, l) {
  if (s <= 0) {
    const v = Math.round(l * 255);
    return [v, v, v];
  }
  const hue2rgb = (p, q, t) => {
    let tt = t;
    if (tt < 0) tt += 1;
    if (tt > 1) tt -= 1;
    if (tt < 1 / 6) return p + (q - p) * 6 * tt;
    if (tt < 1 / 2) return q;
    if (tt < 2 / 3) return p + (q - p) * (2 / 3 - tt) * 6;
    return p;
  };
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
  const p = 2 * l - q;
  return [
    Math.round(hue2rgb(p, q, h + 1 / 3) * 255),
    Math.round(hue2rgb(p, q, h) * 255),
    Math.round(hue2rgb(p, q, h - 1 / 3) * 255),
  ];
}

function hexToRgb(hex) {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function isWarmSkinPixel(r, g, b, h, s, l) {
  const deg = h * 360;
  const warmHue = deg <= 40 || deg >= 346;
  // Fair/porcelain/peach/tan human skin tones: warm hue, gentle saturation, mid-high luminance
  return warmHue && r >= 145 && r >= g + 4 && g >= b - 8 && (r - b) <= 112 && s <= 0.50 && l >= 0.44 && l <= 0.96;
}

function getProcessedSprite(img, cfg, hairColor, tailColor, isShiny) {
  const normalizeHex = (h) => (typeof h === 'string' ? h.trim().toLowerCase() : '');
  const customHair = normalizeHex(hairColor);
  const baseHair = normalizeHex(cfg.baseHairHex);
  const needsHairAccent = Boolean(customHair && baseHair && customHair !== baseHair && /^#[0-9a-f]{6}$/.test(customHair));
  const customTail = normalizeHex(tailColor);
  const baseTail = normalizeHex(cfg.baseTailHex);
  const needsTailAccent = Boolean(customTail && baseTail && customTail !== baseTail && /^#[0-9a-f]{6}$/.test(customTail));
  if (typeof document === 'undefined') return img;

  const key = `${cfg.src}|stylized_v2|${needsHairAccent ? customHair : ''}|${needsTailAccent ? customTail : ''}|${isShiny ? '1' : '0'}`;
  if (tintedCache.has(key)) return tintedCache.get(key);

  const w = img.naturalWidth || img.width || cfg.width || 640;
  const h = img.naturalHeight || img.height || cfg.height || 384;
  if (!w || !h) return img;

  const off = document.createElement('canvas');
  off.width = w;
  off.height = h;
  const octx = off.getContext('2d', { willReadFrequently: true });
  // Mild downscale/upscale pre-pass softens high-frequency painterly micro-texture so the sprite matches vector art
  const softW = Math.max(160, Math.round(w * 0.56));
  const softH = Math.max(96, Math.round(h * 0.56));
  const tmp = document.createElement('canvas');
  tmp.width = softW;
  tmp.height = softH;
  const tctx = tmp.getContext('2d');
  if (tctx) {
    tctx.imageSmoothingEnabled = true;
    tctx.drawImage(img, 0, 0, softW, softH);
    octx.imageSmoothingEnabled = true;
    octx.drawImage(tmp, 0, 0, w, h);
  } else {
    octx.drawImage(img, 0, 0, w, h);
  }

  // Skin-safe cel-vector harmonization + optional hair/tail variety recoloring
  {
    try {
      const imgData = octx.getImageData(0, 0, w, h);
      const data = imgData.data;
      const hr = cfg.rig?.hairRegion || { u0: 0.30, u1: 0.74, vSplit: 0.44 };
      const [tr, tg, tb] = needsHairAccent ? hexToRgb(customHair) : [0, 0, 0];
      const [targetH, targetS] = needsHairAccent ? rgbToHsl(tr, tg, tb) : [0, 0];
      const [tlr, tlg, tlb] = needsTailAccent ? hexToRgb(customTail) : [0, 0, 0];
      const [tailH, tailS] = needsTailAccent ? rgbToHsl(tlr, tlg, tlb) : [0, 0];
      const uMin = Math.max(0.14, hr.u0 - 0.14);
      const uMax = 0.90;
      const vMax = Math.min(0.52, hr.vSplit + 0.08);
      const tailEnd = cfg.rig?.tailEndU ?? 0.58;

      for (let y = 0; y < h; y++) {
        const v = y / h;
        const rowOff = y * w;
        for (let x = 0; x < w; x++) {
          const idx = (rowOff + x) * 4;
          const a = data[idx + 3];
          if (a < 28) continue;

          const u = x / w;
          let r = data[idx];
          let g = data[idx + 1];
          let b = data[idx + 2];
          const [ph, ps, pl] = rgbToHsl(r, g, b);
          const skin = isWarmSkinPixel(r, g, b, ph, ps, pl);

          // Protective face/eyes/neck/bust exclusion ovals so facial features, eyes & skin remain pristine and cute
          const fdx = (u - 0.755) / 0.056;
          const fdy = (v - 0.255) / 0.095;
          const inFace = fdx * fdx + fdy * fdy < 1.0;
          const cdx = (u - 0.695) / 0.115;
          const cdy = (v - 0.415) / 0.112;
          const inChest = cdx * cdx + cdy * cdy < 1.0;

          // Subtle cel-vector tone stepping (stronger on hair/tail/scales, gentler on face/skin)
          const steps = inFace ? 16 : (skin ? 12 : 8);
          const quant = (val) => Math.round((val / 255) * steps) / steps * 255;
          const celMix = inFace ? 0.18 : (skin ? 0.28 : 0.42);
          r = Math.round(r * (1 - celMix) + quant(r) * celMix);
          g = Math.round(g * (1 - celMix) + quant(g) * celMix);
          b = Math.round(b * (1 - celMix) + quant(b) * celMix);

          if (needsHairAccent && u >= uMin && u <= uMax && v <= vMax && !skin && !inFace && !inChest) {
            // Preserve crisp dark lineart/eyes and bright specular glints; recolor full hair crown + flowing locks uniformly
            if (pl > 0.13 && pl < 0.94 && ps > 0.06) {
              const edgeU = Math.min(1, (u - uMin) / 0.05, (uMax - u) / 0.05);
              const edgeV = Math.min(1, (vMax - v) / 0.07);
              const mask = Math.max(0, Math.min(1, edgeU * edgeV));
              if (mask > 0.02) {
                const newS = Math.min(0.92, ps * 0.25 + Math.max(0.36, targetS) * 0.75);
                const [nr, ng, nb] = hslToRgb(targetH, newS, pl);
                const mix = 0.84 * mask;
                r = Math.round(r * (1 - mix) + nr * mix);
                g = Math.round(g * (1 - mix) + ng * mix);
                b = Math.round(b * (1 - mix) + nb * mix);
              }
            }
          }

          // Smooth iridescent tail & fluke colorization strictly below hair seam / along rear tail
          const inTailZone = u <= tailEnd + 0.05 && (v >= hr.vSplit + 0.01 || u <= 0.36);
          if (needsTailAccent && inTailZone && !skin && !inFace && !inChest) {
            if (pl > 0.14 && pl < 0.93 && ps > 0.07) {
              const edgeRight = Math.min(1, Math.max(0, (tailEnd + 0.05 - u) / 0.08));
              const edgeTop = u <= 0.34 ? 1 : Math.min(1, Math.max(0, (v - (hr.vSplit - 0.01)) / 0.08));
              const tMask = Math.max(0, Math.min(1, edgeRight * edgeTop));
              if (tMask > 0.02) {
                // Subtle hue shift toward complementary shimmer near fluke tips (u < 0.22)
                const tipHueShift = u < 0.22 ? ((0.22 - u) / 0.22) * 0.055 : 0;
                const newH = (tailH + tipHueShift) % 1;
                const newS = Math.min(0.90, ps * 0.34 + Math.max(0.34, tailS) * 0.66);
                const [nr, ng, nb] = hslToRgb(newH, newS, pl);
                const mix = 0.76 * tMask;
                r = Math.round(r * (1 - mix) + nr * mix);
                g = Math.round(g * (1 - mix) + ng * mix);
                b = Math.round(b * (1 - mix) + nb * mix);
              }
            }
          }

          // Subtle opalescent pearl sheen strictly on scales/fins/hair (never on face/skin)
          if (isShiny && !skin && !inFace && pl > 0.18) {
            const diag = (u * 0.72 + v * 0.48) % 1;
            const iridH = (0.52 + diag * 0.38) % 1;
            const [sr, sg, sb] = hslToRgb(iridH, 0.75, Math.min(0.95, pl + 0.18));
            const sMix = 0.16;
            r = Math.min(255, Math.round(r * (1 - sMix) + sr * sMix));
            g = Math.min(255, Math.round(g * (1 - sMix) + sg * sMix));
            b = Math.min(255, Math.round(b * (1 - sMix) + sb * sMix));
          }

          data[idx] = r;
          data[idx + 1] = g;
          data[idx + 2] = b;
        }
      }
      octx.putImageData(imgData, 0, 0);
    } catch {
      // Cross-origin tainted canvas fallback: keep original illustration cleanly untinted
      return img;
    }
  }

  if (tintedCache.size > 64) {
    tintedCache.delete(tintedCache.keys().next().value);
  }
  tintedCache.set(key, off);
  return off;
}

/**
 * High-quality 2D Skeletal Mesh Deformation renderer for horizontal fantasy RPG mermaid illustrations.
 * - Head, face, eyes, neck, and seashell bust (`headStartU .. headEndU`) are rendered in ONE rigid,
 *   completely unwarped pass so her face and expression never distort or shear.
 * - Tail & waist-fin drapes (`0 .. headStartU`) flow smoothly from a zero-slope hip hinge into a calm,
 *   realistic traveling dolphin kick with subtle silk waist-cloth lag.
 * - Trailing hair (`u < headStartU`, above `vSplit`) billows softly behind the head on an independent current.
 * - Outstretched front arm & hand (`headEndU .. 1.0`) glides smoothly from a seamless shoulder pivot.
 */
function drawMeshAnimatedMermaid(ctx, sprite, cfg, t, reduced, effort = 1) {
  const rig = cfg.rig;
  const dw = cfg.drawWidth || 134;
  const dh = cfg.drawHeight || 80;
  const sw = sprite.naturalWidth || sprite.width || cfg.width || 640;
  const sh = sprite.naturalHeight || sprite.height || cfg.height || 384;
  if (!sw || !sh) return;

  const headStartU = Math.min(0.64, Math.max(0.56, rig.headStartU ?? 0.61));
  const headEndU = Math.min(0.84, Math.max(headStartU + 0.14, rig.headEndU ?? 0.80));
  const tailEndU = Math.min(headStartU, rig.tailEndU ?? 0.56);
  const hr = rig.hairRegion || { u0: 0.18, u1: headStartU, vSplit: 0.44 };
  const hairEndU = Math.min(headStartU, hr.u1 ?? headStartU);
  const hairStartU = Math.max(0.32, Math.min(hairEndU - 0.1, hr.u0 ?? 0.36));

  const clampedEffort = Math.max(0.6, Math.min(1.25, Number.isFinite(effort) ? effort : 1));
  const phase = reduced ? 0 : t * (rig.waveSpeed || 1.55) * clampedEffort;
  const hairPhase = reduced ? 0 : t * (rig.hairSpeed || 1.10) * (0.9 + 0.1 * clampedEffort);
  const armPhase = reduced ? 0 : t * (rig.armSpeed || 1.15) * (0.9 + 0.1 * clampedEffort);

  // Serene whole-body buoyancy glide coupled gently to the dolphin kick — zero jitter or vertical squash
  const bob = reduced ? 0 : Math.sin(phase - 0.65) * (rig.torsoBob || 1.35);
  const torsoPitch = reduced ? 0 : Math.cos(phase - 0.55) * (rig.torsoPitch || 0.022);
  const halfW = dw * 0.5;
  const halfH = dh * 0.5;
  const ox = cfg.offsetX || 0;
  const oy = (cfg.offsetY || 0) + bob;

  const smoothstep = (x) => {
    const c = Math.max(0, Math.min(1, x));
    return c * c * (3 - 2 * c);
  };

  // Tail + subtle silky waist-cloth drape motion (vanishes smoothly with zero slope at headStartU)
  const tailOffset = (u) => {
    if (reduced || u >= headStartU) return { dx: 0, dy: 0 };
    // Primary smooth traveling dolphin kick from hips (tailEndU) to fluke tips (0)
    let dy = 0;
    let dx = 0;
    if (u < tailEndU) {
      const norm = (tailEndU - u) / Math.max(0.01, tailEndU); // 0 at hips -> 1 at fluke tip
      const env = smoothstep(norm) * Math.pow(norm, 0.78);
      const amp = (rig.tailAmp || 4.5) + ((rig.flukeAmp || 7.8) - (rig.tailAmp || 4.5)) * norm;
      const wave = Math.sin(phase - norm * 3.5);
      dy += wave * amp * env;
      // Gentle natural foreshortening toward hips at kick peaks
      dx += Math.abs(wave) * 1.1 * env;
    }
    // Delicate trailing silk/waist-fin flutter across hip drape (0.42 .. headStartU), zero at boundaries
    if (u >= 0.42 && u < headStartU) {
      const cu = (u - 0.42) / Math.max(0.01, headStartU - 0.42);
      const clothEnv = Math.sin(cu * Math.PI);
      const clothAmp = rig.clothAmp || 1.4;
      dy += Math.sin(phase - 0.85 - cu * 1.6) * clothAmp * clothEnv;
    }
    return { dx, dy };
  };

  // Trailing hair motion strictly behind her head (u < hairEndU), seamlessly anchored to 0 at hairEndU
  const hairOffset = (u) => {
    if (reduced || u >= hairEndU) return { dx: 0, dy: 0 };
    const span = Math.max(0.08, hairEndU - hairStartU);
    const norm = Math.max(0, Math.min(1, (hairEndU - u) / span));
    const env = smoothstep(norm) * Math.pow(norm, 0.7);
    const amp = rig.hairAmp || 3.4;
    return {
      dx: Math.cos(hairPhase - norm * 2.2) * amp * 0.32 * env,
      dy: (Math.sin(hairPhase - norm * 2.8) * amp + Math.cos(hairPhase * 0.62 + norm * 1.3) * amp * 0.28) * env,
    };
  };

  // Outstretched front arm & hand gentle realistic glide from shoulder pivot (headEndU .. 1.0)
  const armOffset = (u) => {
    if (reduced || u <= headEndU) return { dx: 0, dy: 0 };
    const norm = Math.max(0, Math.min(1, (u - headEndU) / Math.max(0.05, 1 - headEndU)));
    const env = smoothstep(norm);
    const amp = rig.armAmp || 2.3;
    return {
      dx: Math.cos(armPhase - norm * 1.1) * amp * 0.22 * env,
      dy: Math.sin(armPhase - norm * 1.4 + 0.5) * amp * env,
    };
  };

  ctx.save();
  ctx.translate(ox, oy);
  // Sleek sideways swimming trim: slight horizontal streamline and forward glide pitch
  ctx.rotate(torsoPitch - 0.07);
  ctx.scale(1.04, 0.91);
  ctx.imageSmoothingEnabled = true;
  if ('imageSmoothingQuality' in ctx) ctx.imageSmoothingQuality = 'high';

  const overlapSrc = 1.5;
  const overlapDst = 0.6;

  // 1) Rear tail, waist-drape & flowing back hair (20 smooth strips across 0 .. headStartU)
  const rearSlices = 20;
  const vSplit = hr.vSplit || 0.44;
  const splitSrcY = Math.round(vSplit * sh);
  const splitDstY = -halfH + vSplit * dh;
  const lowerH = halfH - splitDstY;

  for (let i = 0; i < rearSlices; i++) {
    const u0 = (i / rearSlices) * headStartU;
    const u1 = ((i + 1) / rearSlices) * headStartU;
    const uMid = (u0 + u1) * 0.5;

    const sx = Math.max(0, u0 * sw - (i > 0 ? overlapSrc : 0));
    const sxEnd = Math.min(sw, u1 * sw + overlapSrc);
    const sWidth = Math.max(1, sxEnd - sx);

    const dx = -halfW + u0 * dw - (i > 0 ? overlapDst : 0);
    const dxEnd = -halfW + u1 * dw + overlapDst;
    const dWidth = Math.max(0.5, dxEnd - dx);

    const inHairZone = !reduced && uMid >= hairStartU && uMid < hairEndU;

    if (inHairZone) {
      // Upper flowing back hair sub-slice (strictly behind head/face)
      const hOff = hairOffset(uMid);
      const hPrev = hairOffset(Math.max(hairStartU, u0));
      const hNext = hairOffset(Math.min(hairEndU, u1));
      const hTilt = Math.atan2(hNext.dy - hPrev.dy, Math.max(2, dWidth)) * 0.28;
      ctx.save();
      ctx.translate(dx + dWidth * 0.5 + hOff.dx, (-halfH + splitDstY) * 0.5 + hOff.dy);
      ctx.rotate(hTilt);
      ctx.drawImage(
        sprite,
        sx, 0, sWidth, splitSrcY + 2,
        -dWidth * 0.5, -(splitDstY + halfH) * 0.5, dWidth, (splitDstY + halfH) + 0.5,
      );
      ctx.restore();

      // Lower tail & waist-cloth sub-slice
      const tOff = tailOffset(uMid);
      const t0 = tailOffset(u0);
      const t1 = tailOffset(u1);
      const tilt = Math.atan2(t1.dy - t0.dy, Math.max(2, dWidth)) * 0.34;
      ctx.save();
      ctx.translate(dx + dWidth * 0.5 + tOff.dx, splitDstY + lowerH * 0.5 + tOff.dy);
      ctx.rotate(tilt);
      ctx.drawImage(
        sprite,
        sx, Math.max(0, splitSrcY - 1), sWidth, sh - Math.max(0, splitSrcY - 1),
        -dWidth * 0.5, -lowerH * 0.5, dWidth, lowerH + 0.5,
      );
      ctx.restore();
    } else {
      const tOff = tailOffset(uMid);
      const t0 = tailOffset(u0);
      const t1 = tailOffset(u1);
      const tilt = Math.atan2(t1.dy - t0.dy, Math.max(2, dWidth)) * 0.38;
      ctx.save();
      ctx.translate(dx + dWidth * 0.5 + tOff.dx, tOff.dy);
      if (tilt) ctx.rotate(tilt);
      ctx.drawImage(
        sprite,
        sx, 0, sWidth, sh,
        -dWidth * 0.5, -halfH, dWidth, dh,
      );
      ctx.restore();
    }
  }

  // 2) Crisp, completely RIGID Head, Face, Eyes, Neck & Seashell Bust (ONE single unwarped draw call!)
  {
    const sx = Math.max(0, headStartU * sw - overlapSrc);
    const sxEnd = Math.min(sw, headEndU * sw + overlapSrc);
    const dx = -halfW + headStartU * dw - overlapDst;
    const dxEnd = -halfW + headEndU * dw + overlapDst;
    ctx.drawImage(
      sprite,
      sx, 0, Math.max(1, sxEnd - sx), sh,
      dx, -halfH, Math.max(1, dxEnd - dx), dh,
    );
  }

  // 3) Outstretched Front Arm & Hand (6 smooth strips across headEndU .. 1.0 pivoting naturally from shoulder)
  const armSlices = 6;
  const armSpan = 1 - headEndU;
  for (let i = 0; i < armSlices; i++) {
    const u0 = headEndU + (i / armSlices) * armSpan;
    const u1 = headEndU + ((i + 1) / armSlices) * armSpan;
    const uMid = (u0 + u1) * 0.5;

    const sx = Math.max(0, u0 * sw - overlapSrc);
    const sxEnd = Math.min(sw, u1 * sw + (i < armSlices - 1 ? overlapSrc : 0));
    const sWidth = Math.max(1, sxEnd - sx);

    const dx = -halfW + u0 * dw - overlapDst;
    const dxEnd = -halfW + u1 * dw + (i < armSlices - 1 ? overlapDst : 0);
    const dWidth = Math.max(0.5, dxEnd - dx);

    const aOff = armOffset(uMid);
    const a0 = armOffset(u0);
    const a1 = armOffset(u1);
    const aTilt = Math.atan2(a1.dy - a0.dy, Math.max(2, dWidth)) * 0.30;

    ctx.save();
    ctx.translate(dx + dWidth * 0.5 + aOff.dx, aOff.dy);
    if (aTilt) ctx.rotate(aTilt);
    ctx.drawImage(
      sprite,
      sx, 0, sWidth, sh,
      -dWidth * 0.5, -halfH, dWidth, dh,
    );
    ctx.restore();
  }

  ctx.restore();
}

/**
 * Multi-Layer Skeletal Bone Rig renderer (`mode: 'layered'`).
 * Supports drop-in external character packs split into hairBack, tail, body, arms, hairFront, accessory.
 */
function drawLayeredMermaid(ctx, cfg, t, reduced, effort = 1) {
  const layers = cfg.layers || {};
  const dw = cfg.drawWidth || 134;
  const dh = cfg.drawHeight || 80;
  const phase = reduced ? 0 : t * (cfg.rig?.waveSpeed || 1.5) * effort;
  const bob = reduced ? 0 : Math.sin(phase * 0.72) * (cfg.rig?.torsoBob || 1.0);
  const order = ['hairBack', 'tail', 'body', 'arms', 'hairFront', 'accessory'];

  ctx.save();
  ctx.translate(cfg.offsetX || 0, (cfg.offsetY || 0) + bob);
  for (const key of order) {
    const layer = layers[key];
    if (!layer?.src) continue;
    const entry = loadMermaidImage(layer.src);
    if (!entry || entry.status !== 'ready' || !entry.img) continue;
    const img = entry.img;
    const lw = layer.drawWidth || dw;
    const lh = layer.drawHeight || dh;
    const px = (layer.pivotX ?? 0.5) * lw - lw * 0.5;
    const py = (layer.pivotY ?? 0.5) * lh - lh * 0.5;
    let rot = 0;
    if (!reduced) {
      if (key === 'hairBack' || key === 'hairFront') rot = Math.sin(phase * 0.78 - 0.6) * 0.085;
      else if (key === 'tail') rot = Math.sin(phase) * 0.11;
      else if (key === 'arms') rot = Math.sin(phase * 0.65 + 0.5) * 0.06;
      else if (key === 'body' || key === 'accessory') rot = Math.cos(phase * 0.72) * 0.025;
    }
    ctx.save();
    ctx.translate(px + (layer.offsetX || 0), py + (layer.offsetY || 0));
    ctx.rotate(rot);
    ctx.drawImage(img, -px - lw * 0.5, -py - lh * 0.5, lw, lh);
    ctx.restore();
  }
  ctx.restore();
}

/**
 * Multi-Frame Sprite-Sheet renderer (`mode: 'spritesheet'`).
 */
function drawSpritesheetMermaid(ctx, cfg, t, reduced, effort = 1) {
  const ss = cfg.spritesheet;
  if (!ss?.src) return false;
  const entry = loadMermaidImage(ss.src);
  if (!entry || entry.status !== 'ready' || !entry.img) return false;
  const img = entry.img;
  const frames = Math.max(1, ss.frames || 1);
  const cols = Math.max(1, ss.cols || frames);
  const rows = Math.max(1, ss.rows || Math.ceil(frames / cols));
  const fw = ss.frameWidth || Math.floor((img.naturalWidth || img.width) / cols);
  const fh = ss.frameHeight || Math.floor((img.naturalHeight || img.height) / rows);
  const fps = ss.fps || 8;
  const idx = reduced ? 0 : Math.floor(Math.max(0, t) * fps * effort) % frames;
  const col = idx % cols;
  const row = Math.floor(idx / cols);
  const dw = cfg.drawWidth || 134;
  const dh = cfg.drawHeight || 80;
  const bob = reduced ? 0 : Math.sin(t * 1.1) * 1.1;

  ctx.save();
  ctx.translate(cfg.offsetX || 0, (cfg.offsetY || 0) + bob);
  ctx.drawImage(img, col * fw, row * fh, fw, fh, -dw * 0.5, -dh * 0.5, dw, dh);
  ctx.restore();
  return true;
}

/**
 * Minimal graceful silhouette fallback used ONLY during the first few milliseconds before external WebP/PNG
 * assets finish decoding (or in headless Node.js unit tests without a browser DOM Image loader).
 */
function drawPreloadFallback(ctx, species, t, reduced, fish) {
  const d = getMermaidDesign(species);
  const hair = fish?.hairColor || d.hairColors[0];
  const tail = fish?.isShiny && fish?.shinyColors?.[0] ? fish.shinyColors[0] : (fish?.tailColor || d.tail);
  const fin = fish?.isShiny && fish?.shinyColors?.[2] ? fish.shinyColors[2] : (fish?.tailColor || d.fin);
  const p = mermaidPose(reduced ? 0.9 : t, fish?._mermaidEffort || 1);

  ctx.save();
  ctx.translate(0, p.bob);
  // Horizontal graceful silhouette strictly inside 148x92 bounds (width > height * 1.4)
  ctx.fillStyle = fin;
  ctx.beginPath();
  ctx.moveTo(-42, 4 + p.tail);
  ctx.quadraticCurveTo(-58, -14 + p.fluke, -66, -12 + p.fluke);
  ctx.quadraticCurveTo(-56, 3 + p.tail, -66, 20 + p.fluke);
  ctx.quadraticCurveTo(-52, 16 + p.tail, -42, 6 + p.tail);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = tail;
  ctx.beginPath();
  ctx.moveTo(8, -2);
  ctx.bezierCurveTo(-12, -5, -28, 1 + p.tail * 0.5, -44, 4 + p.tail);
  ctx.bezierCurveTo(-28, 13 + p.tail * 0.4, -8, 14, 10, 6);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = hair;
  ctx.beginPath();
  ctx.moveTo(38, -16);
  ctx.bezierCurveTo(22, -28, -4, -22 + p.hair * 0.5, -36, -14 + p.hair);
  ctx.bezierCurveTo(-12, -4 + p.hair * 0.5, 18, -2, 34, -8);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = d.skin || '#ffe6d8';
  ctx.beginPath();
  ctx.ellipse(24, 1, 16, 7, -0.18, 0, TAU);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(36, -10, 8.5, 0, TAU);
  ctx.fill();

  // Decorative seashell top covering bust
  ctx.fillStyle = d.bodice || '#f472b6';
  ctx.beginPath();
  ctx.arc(28, 0, 4.2, 0, TAU);
  ctx.arc(34, 1, 3.8, 0, TAU);
  ctx.fill();
  ctx.restore();
}

export function drawAssetMermaid(ctx, species, time = 0, fish = null) {
  if (!species || species.shape !== 'mermaid') return false;
  const reduced = Boolean(fish?.options?.reducedMotion || globalThis.__starlightSettings?.reducedMotion);
  const t = reduced ? 0.9 : (Number.isFinite(time) ? time : 0);
  const effort = Number.isFinite(fish?._mermaidEffort) ? fish._mermaidEffort : 1;
  const cfg = getMermaidAssetConfig(species.id);

  ctx.save();
  try {
    let drewAsset = false;

    if (cfg?.mode === 'layered' && cfg.layers) {
      const ready = isMermaidAssetReady(species.id);
      if (!ready) preloadMermaidAssets([species.id]);
      else {
        drawLayeredMermaid(ctx, cfg, t, reduced, effort);
        drewAsset = true;
      }
    } else if (cfg?.mode === 'spritesheet' && cfg.spritesheet?.src) {
      drewAsset = drawSpritesheetMermaid(ctx, cfg, t, reduced, effort);
    } else if (cfg?.src) {
      const entry = loadMermaidImage(cfg.src);
      if (entry?.status === 'ready' && entry.img) {
        const sprite = getProcessedSprite(entry.img, cfg, fish?.hairColor, fish?.tailColor, Boolean(fish?.isShiny));
        drawMeshAnimatedMermaid(ctx, sprite, cfg, t, reduced, effort);
        drewAsset = true;
      }
    }

    if (!drewAsset) {
      drawPreloadFallback(ctx, species, t, reduced, fish);
    }

    // Subtle animated underwater cohesion: silky current ribbons, delicate fluke-kick micro-bubbles, and iridescent scale glints
    if (!reduced) {
      const design = getMermaidDesign(species);
      const ribbonCol = fish?.hairColor || cfg?.auraTint || design.light || '#bae6fd';
      const tailTint = fish?.tailColor || cfg?.baseTailHex || design.fin || '#7dd3fc';
      const wavePhase = t * (cfg?.rig?.waveSpeed || 1.85) * effort;

      // Soft translucent water-current ribbon trailing gracefully from fluke & hair tips
      ctx.save();
      ctx.lineCap = 'round';
      ctx.strokeStyle = tailTint;
      ctx.globalAlpha = 0.24;
      ctx.lineWidth = 1.6;
      const tailY = Math.sin(wavePhase - 3.6) * 5.2;
      ctx.beginPath();
      ctx.moveTo(-54, 4 + tailY * 0.7);
      ctx.quadraticCurveTo(-63, 4 - tailY * 0.5, -70, 5 + tailY * 0.35);
      ctx.stroke();

      ctx.strokeStyle = ribbonCol;
      ctx.globalAlpha = 0.22;
      ctx.lineWidth = 1.3;
      const hairY = Math.sin(t * 1.42 - 2.6) * 3.8;
      ctx.beginPath();
      ctx.moveTo(-26, -15 + hairY * 0.7);
      ctx.quadraticCurveTo(-40, -18 - hairY * 0.5, -52, -13 + hairY * 0.45);
      ctx.stroke();

      // Tiny buoyant pearl-bubbles released gently from her tail kick
      for (let b = 0; b < 3; b++) {
        const bp = ((t * 0.52 + b * 0.34) % 1 + 1) % 1;
        const bx = -48 - bp * 19 + Math.sin(t * 2.1 + b * 2.4) * 2.5;
        const by = 6 + (b - 1) * 5.5 - bp * 13;
        const br = (1.05 + (b % 2) * 0.45) * (1 - bp * 0.45);
        ctx.globalAlpha = Math.sin(bp * Math.PI) * 0.45;
        ctx.strokeStyle = '#e0f2fe';
        ctx.lineWidth = 0.75;
        ctx.beginPath();
        ctx.arc(bx, by, br, 0, TAU);
        ctx.stroke();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(bx - br * 0.3, by - br * 0.3, br * 0.32, 0, TAU);
        ctx.fill();
      }
      ctx.restore();

      // Delicate starlight glints inside the character footprint (brighter for celestial/legendary/shiny, subtle scale shimmer for all)
      const glintCount = (species.zone === 7 || species.rarity === 'legendary' || fish?.isShiny) ? 4 : 2;
      const tint = (species.zone === 7 || species.rarity === 'legendary' || fish?.isShiny) ? (cfg?.auraTint || '#e0f2fe') : '#fffdf5';
      ctx.fillStyle = tint;
      for (let i = 0; i < glintCount; i++) {
        const sx = -32 + i * 20 + Math.sin(t * 1.3 + i * 2.1) * 4;
        const sy = -8 + (i % 2 ? 15 : -7) + Math.cos(t * 1.5 + i) * 3;
        const twinkle = 0.5 + 0.5 * Math.sin(t * 3.1 + i * 1.9);
        const sr = 0.95 + 0.7 * twinkle;
        ctx.globalAlpha = (glintCount > 2 ? 0.32 : 0.18) + 0.44 * twinkle;
        ctx.beginPath();
        ctx.moveTo(sx, sy - sr * 2.2);
        ctx.lineTo(sx + sr * 0.55, sy - sr * 0.55);
        ctx.lineTo(sx + sr * 2.2, sy);
        ctx.lineTo(sx + sr * 0.55, sy + sr * 0.55);
        ctx.lineTo(sx, sy + sr * 2.2);
        ctx.lineTo(sx - sr * 0.55, sy + sr * 0.55);
        ctx.lineTo(sx - sr * 2.2, sy);
        ctx.lineTo(sx - sr * 0.55, sy - sr * 0.55);
        ctx.closePath();
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }
    return true;
  } finally {
    ctx.restore();
  }
}
