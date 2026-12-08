import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from '@playwright/test';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');
const publicDir = path.join(rootDir, 'public');
const logoPath = path.join(publicDir, 'starlight-wave-emblem.png');

function buildIco(images) {
  // images: Array<{ width, height, buffer }>
  const headerSize = 6;
  const dirEntrySize = 16;
  const numImages = images.length;
  let currentOffset = headerSize + dirEntrySize * numImages;

  const header = Buffer.alloc(headerSize);
  header.writeUInt16LE(0, 0); // Reserved
  header.writeUInt16LE(1, 2); // ICO type
  header.writeUInt16LE(numImages, 4); // Number of images

  const entries = [];
  const bodies = [];

  for (const img of images) {
    const entry = Buffer.alloc(dirEntrySize);
    entry.writeUInt8(img.width >= 256 ? 0 : img.width, 0);
    entry.writeUInt8(img.height >= 256 ? 0 : img.height, 1);
    entry.writeUInt8(0, 2); // Color palette
    entry.writeUInt8(0, 3); // Reserved
    entry.writeUInt16LE(1, 4); // Color planes
    entry.writeUInt16LE(32, 6); // Bits per pixel
    entry.writeUInt32LE(img.buffer.length, 8); // Image size in bytes
    entry.writeUInt32LE(currentOffset, 12); // Offset of image data
    entries.push(entry);
    bodies.push(img.buffer);
    currentOffset += img.buffer.length;
  }

  return Buffer.concat([header, ...entries, ...bodies]);
}

async function generate() {
  console.log('[Favicon Generator] Reading master logo:', logoPath);
  const logoData = fs.readFileSync(logoPath);
  const base64Src = `data:image/png;base64,${logoData.toString('base64')}`;

  // Prefer Playwright's bundled Chromium; also support the project's Windows setup.
  const browser = await chromium.launch({ headless: true }).catch(() =>
    chromium.launch({ channel: 'msedge', headless: true }));
  const sizes = [16, 32, 48, 96, 144, 180, 192, 256, 512];
  const rendered = {};
  try {
    const page = await browser.newPage();
    for (const sz of sizes) {
      const dataUrl = await page.evaluate(async ({ src, size }) => {
        return new Promise((resolve, reject) => {
          const img = new Image();
          img.onload = () => {
            if (img.naturalWidth !== img.naturalHeight) {
              reject(new Error('The master logo must be square.'));
              return;
            }
            const canvas = document.createElement('canvas');
            canvas.width = size;
            canvas.height = size;
            const ctx = canvas.getContext('2d');
            ctx.imageSmoothingEnabled = true;
            ctx.imageSmoothingQuality = 'high';
            // Trim only the dark outer border for tiny icons. Preserve the
            // supplied wave, star, and fishing hook without changing the artwork.
            const inset = size <= 96 ? Math.round(img.naturalWidth * 0.04) : 0;
            const sourceSize = img.naturalWidth - inset * 2;
            ctx.drawImage(img, inset, inset, sourceSize, sourceSize, 0, 0, size, size);
            resolve(canvas.toDataURL('image/png'));
          };
          img.onerror = () => reject(new Error('Unable to decode the master logo.'));
          img.src = src;
        });
      }, { src: base64Src, size: sz });

      const rawBase64 = dataUrl.replace(/^data:image\/png;base64,/, '');
      rendered[sz] = Buffer.from(rawBase64, 'base64');
      console.log(`[Favicon Generator] Generated ${sz}x${sz} (${rendered[sz].length} bytes)`);
    }
  } finally {
    await browser.close();
  }

  // Write PNG files
  for (const size of [16, 32, 48, 96, 144, 192, 512]) {
    fs.writeFileSync(path.join(publicDir, `favicon-${size}x${size}.png`), rendered[size]);
    fs.writeFileSync(path.join(publicDir, `starlight-wave-icon-${size}x${size}.png`), rendered[size]);
  }
  // Keep earlier URLs working for cached pages and browser fallback. The new
  // emblem uses stable wave URLs so existing cached icons cannot override it.
  for (const size of [48, 96]) {
    fs.writeFileSync(path.join(publicDir, `starlight-favicon-${size}x${size}.png`), rendered[size]);
  }
  fs.writeFileSync(path.join(publicDir, 'apple-touch-icon.png'), rendered[180]);
  fs.writeFileSync(path.join(publicDir, 'starlight-wave-apple-touch-icon.png'), rendered[180]);

  // Include a large frame for search surfaces as well as browser tab sizes.
  const icoBuffer = buildIco([16, 32, 48, 96, 256].map(size => ({
    width: size, height: size, buffer: rendered[size],
  })));
  fs.writeFileSync(path.join(publicDir, 'favicon.ico'), icoBuffer);
  fs.writeFileSync(path.join(publicDir, 'starlight-favicon.ico'), icoBuffer);
  fs.writeFileSync(path.join(publicDir, 'starlight-wave-icon.ico'), icoBuffer);
  console.log(`[Favicon Generator] Wrote favicon.ico (${icoBuffer.length} bytes)`);

  // Create site.webmanifest
  const manifest = {
    // Icon regeneration must preserve the installed app's identity and settings.
    ...JSON.parse(fs.readFileSync(path.join(publicDir, 'site.webmanifest'), 'utf8')),
    icons: [
      {
        src: '/starlight-wave-icon-48x48.png',
        sizes: '48x48',
        type: 'image/png',
      },
      {
        src: '/starlight-wave-icon-96x96.png',
        sizes: '96x96',
        type: 'image/png',
      },
      {
        src: '/starlight-wave-icon-144x144.png',
        sizes: '144x144',
        type: 'image/png',
      },
      {
        src: '/starlight-wave-icon-192x192.png',
        sizes: '192x192',
        type: 'image/png',
        purpose: 'any',
      },
      {
        src: '/starlight-wave-icon-512x512.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'any',
      },
    ],
  };

  fs.writeFileSync(path.join(publicDir, 'site.webmanifest'), JSON.stringify(manifest, null, 2) + '\n');
  console.log('[Favicon Generator] Wrote site.webmanifest');
  console.log('[Favicon Generator] Done!');
}

generate().catch(err => {
  console.error('[Favicon Generator] Error:', err);
  process.exit(1);
});
