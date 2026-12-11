# SOBUJ BD TRACKER

Adobe Stock keyword research and portfolio tracker, built as an installable PWA.
Scans run on the user's own [Apify](https://apify.com) account (actor `kawsar/adobe-stock-scraper`).

## Features
- Keyword research and contributor portfolio tracking, with cost estimate and cancellable scans
- Scan history (reopen for free), compare scans, portfolio growth between scans
- Rising assets, AI vs regular content, title analysis, keyword opportunities
- Keyword Builder (49 keywords, top-10 ordering, Adobe upload CSV)
- Seasonal upload calendar, watchlist, collections and notes
- Gemini AI prompt ideas, Google Drive backup, CSV / Excel / PDF export
- English / বাংলা, dark / light theme, works offline

## Files
| File | Purpose |
|---|---|
| `index.html` | App shell |
| `app.js` | App logic |
| `app.css` | Styles |
| `sw.js` | Service worker (offline). Bump `VERSION` on every release |
| `manifest.json`, `icons/` | PWA install data |

## Selling
Set `LICENSE_REQUIRED = true` in `app.js` to require a license key. License keys are
created with the private generator, which is **not** in this repository.
