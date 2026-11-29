# Corporate and B2B firms: speed

## 29 Nov 2026 — Keswold (corp kit, Title block look)

Whole demo (Signature, 10 pages): JS 17.9 KB (6.9 KB gz), CSS 33.5 KB (8 KB gz), fonts 33.6 KB (B612 400 and 700, latin
woff2, the only family). Home HTML 8.2 KB gz; home images 171.8 KB, 53.4 KB on the first screen (the hero, 1600×900
WebP); the industry views, the first-article photograph and everything below are lazy. Case studies 96.4 KB, lazy.
`npm run budget`: passes. Fallback font size-matched from the font files against Liberation Sans by average width of
running text and hhea metrics: B612 400 110.4% (ascent 87.4%, descent 22.6%), 700 102.5% (ascent 94.1%, descent 24.4%).
One cast-free grade on every photograph (grey-world balance, saturation 0.55, brightness and contrast matched to the
hero, shadows toward graphite, highlights toward drawing film).

Lighthouse 12 mobile, demo home, three runs from a fresh local server (the first cold): performance 100, 99, 99;
accessibility 100; FCP 1.0–1.2 s; LCP 1.5–2.0 s (the hero); TBT 40–90 ms; layout shift 0. Phone layout-shift test
(360/390/412 px, open and closed): passes on the demo and the client fixture. axe: no serious or critical issues on any
corp page (demo and fixture, open and closed).
