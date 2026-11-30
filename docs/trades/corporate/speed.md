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

## 29 Nov 2026 — Keswold, home page below the fold reworked

The shop floor added at full width (2000×856 WebP, 111 KB, lazy); offices with local time left off the single-site demo;
notes, certificates and contacts set without tables. Whole demo: JS 17.6 KB (6.9 KB gz), CSS 34.8 KB (8.2 KB gz), fonts
unchanged. Home HTML 8 KB gz; home images 280.5 KB, still 53.4 KB on the first screen. `npm run budget`: passes.
Lighthouse mobile, demo home, fresh server: 98, 100; accessibility 100; LCP 1.2–2.0 s; TBT 10–140 ms; layout shift 0.
Phone layout-shift test and axe: pass on the demo and the client fixture.

## 29 Nov 2026 — Keswold, audit fixes

Careers no longer moves when the vacancies arrive: the section is at least a screen tall, so the footer sits below the
fold. Layout shift on careers with the sheet answering after 0.7 s, CPU slowed 4×, three runs each: demo 0.000–0.003 at
1280 and 0.000 at 1440; client 0.000 at both (was 0.048–0.206). Whole demo: JS 17.9 KB (7 KB gz), CSS 34.9 KB (8.3 KB
gz); `npm run budget` passes.

## 30 Nov 2026 — industry pages and the offices map

Four industry pages on the demo (Signature, `aerospace.html` and so on): each reuses its tile's photograph as the
first-screen image (720×900 WebP, 50–75 KB) and adds no script. The offices map (client only, two or more sites) is an
inline SVG path of 7.6 KB drawn once from Natural Earth: no tiles, no requests. `npm run budget`: passes.
