# itch.io HTML build

This package is separate from the Firebase website. `npm run build` and `firebase deploy` are unchanged. The itch files are written to `dist-itch/` and `Starlight-Fishing-itch.zip`, never to `dist/`.

## Limits

Checked against [itch.io HTML5 uploads](https://itch.io/docs/creators/html5) on 2026-12-02:

- 1,000 files after extraction
- 500 MB extracted
- 200 MB for any one file
- 240 characters per path
- `index.html` at the ZIP root
- relative asset paths only
- ZIP only; `.rar`, `.7z`, and `.tar.gz` are rejected

`npm run package:itch` measures the archive and stops if any limit is exceeded. The current package is 89 files and 284 MB extracted, under every default. itch.io can raise a limit on request, but this game is built to fit the defaults.

## Build

```sh
npm run package:itch
```

`npm run build:itch` only prepares `dist-itch/`. The packaging command runs that build and writes `Starlight-Fishing-itch.zip` in the project root.

The ZIP excludes the service worker, website guides, `robots.txt`, `sitemap.xml`, source maps, credentials, `node_modules`, and documentation. Music, opening video, fonts, sprites, and game code stay in.

## Upload

1. Create the page at `https://itch.io/game/new` if it does not exist. Kind of project: **HTML**. Leave it Draft until the page is finished.
2. Upload `Starlight-Fishing-itch.zip`. Do not upload the files one by one.
3. On Edit game, tick **This file will be played in the browser**.
4. Embed options: enable **Mobile friendly** and the **Fullscreen button**. Click to play should stay on so audio can start after a gesture. A 960×600 embed is enough; the game fills the frame.
5. Set the AI disclosure and classification, then save.
6. Open the page logged out and play a guest cast on desktop and a phone.

## Update

Build a new ZIP and upload it to the same HTML slot. Delete the previous ZIP after itch finishes processing the new one. Keep the same page address.

If you use butler instead of the website uploader, push the folder, not the ZIP:

```sh
butler push dist-itch <user>/<game>:html --userversion 1.0.0
```

A folder that contains only a ZIP is unpacked by butler. Pushing `dist-itch` avoids a zip inside a zip.

## What works in the embed

Guest play, local progression, the aquarium on this device, keyboard, touch, audio, and fullscreen all use the itch copy. The game is served from a nested `html-classic.itch.zone` directory inside an iframe, so every asset path is relative. If the browser blocks storage in the iframe, progress stays in memory and a note points to the official site.

Service workers are disabled in this build. `/sw.js` is not uploaded. Offline install stays on the website.

## What stays on the website

Checked on 2026-12-02:

- Firebase `getProjectConfig` lists only `starlight-fishing.firebaseapp.com` and `starlight-fishing.web.app`. `itch.io` and `itch.zone` are not authorized domains.
- Identity Toolkit still answers an email/password probe that claims to come from `html-classic.itch.zone`. It returns `INVALID_LOGIN_CREDENTIALS` and does not issue a token. The web API key is not locked to the official domain, so a wrong password is not proof that a real sign-in would be rejected.
- Purchases cannot finish in the embed. Checkout returns to the official site, and that site sends `X-Frame-Options: SAMEORIGIN` and `frame-ancestors 'self'`. The iframe would go blank after payment.
- An invalid Stripe Checkout URL did not itself send `frame-ancestors`. Do not treat that as permission to pay inside the frame.

Sign-in, cloud saves, Fleet Radio, leaderboard writes, aquarium visits, and gem purchases therefore stay on https://starlightfishing.com/. The embed does not change a gem balance or a cloud save.

The corner link and the welcome note both open the official site in a new tab.
