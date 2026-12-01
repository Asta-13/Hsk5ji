# HSK5ji browser performance profiling

This is a read-only manual measurement workflow. It does not modify app code, user data, service-worker caches, or production behavior.

## Run a comparable cold/warm test

1. Open the live site in Chrome or Safari DevTools.
2. For a cold run, clear the site's cache using the browser's DevTools controls, then reload with the Network panel open and cache disabled. Do not clear site storage unless you intentionally want to test a first-time user; clearing storage can remove local learning progress.
3. Wait until the loading overlay disappears and the app is interactive.
4. Paste the contents of `tools/performance-audit.js` into the DevTools Console.
5. Save the summary and top-resource table. Use the console command shown by the script to copy the JSON report.
6. For a warm run, reload normally with cache enabled, wait for the app to become interactive, and repeat the measurement.
7. Repeat on the same device, browser version, network, and viewport. Record whether the service worker controlled the page.

## What the report means

- `navigation.domContentLoadedMs`: time until DOMContentLoaded.
- `navigation.loadEventMs`: load event completion; not necessarily the moment the app is usable.
- `paint.first-contentful-paint`: first meaningful browser paint.
- `resources.count`: resource entries visible to the Performance API.
- `resources.transferKB`: reported transferred bytes. It can undercount cross-origin resources without Timing-Allow-Origin and may be zero for cache hits.
- `resources.decodedBodyKB`: decoded resource body sizes where exposed.
- `largestResources`: largest visible resource transfers and their duration.

Use DevTools Network as the cross-check for total transferred bytes, request timing, cache status, and failures. Record the time when the loading overlay disappears separately; this script deliberately does not guess app readiness from a browser lifecycle event.

## Test record

| Run | Device / browser | Cache | Network | Overlay gone (s) | Requests | Transfer (KB) | Notes |
|---|---|---|---|---:|---:|---:|---|
| Cold | | Disabled / cleared | | | | | |
| Warm | | Enabled | | | | | |

## Guardrails

- Do not treat a warm-cache result as a cold-start result.
- Do not compare different networks or device classes as if they were controlled tests.
- Do not change the service-worker strategy or CORE dataset loading based on a single run.
- The helper reports only resources exposed to the browser Performance API; DevTools Network remains the source of truth for complete network diagnostics.
- No production JavaScript is modified by this profiling helper. It is a standalone script intended for manual DevTools use.
