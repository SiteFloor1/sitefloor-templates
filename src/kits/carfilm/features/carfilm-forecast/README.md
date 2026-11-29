# Shoot-day cloud forecast (CVID-11)

| | |
|---|---|
| Feature id | `carfilm-forecast` |
| Plan | signature |
| Config | `forecast` { source: "met-norway" }; `lat` and `lon` on each road |

Under the planner, for a date up to nine days ahead: the cloud cover forecast for the middle of that evening's golden
hour, in words and per cent, then the credit the licence asks for: "MET Norway (CC BY 4.0), updated 08:00." (both
linked). From MET Norway's forecast through the shared weather function (`docs/platform/weather.md`): the visitor's
browser only calls the site's own `/weather`. The kit lists the roads in `kit.js` → `weather`. A demo reads the copy
its daily rebuild fetched, and says "fetched 04:23 today" instead.

## When something is missing or fails
No reply in 6 s, an error, a forecast over 36 hours old, or nothing within 90 minutes of golden hour: no line at all.
The page never says the weather will be good; it calls it a forecast.
