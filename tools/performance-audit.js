/* HSK5ji one-shot browser performance audit.
 * Run after the app has settled: paste into DevTools Console.
 * Read-only: does not change app state, storage, cache, or network behavior.
 */
(() => {
  const round = (value) => Math.round((Number(value) || 0) * 10) / 10;
  const resources = performance.getEntriesByType("resource");
  const nav = performance.getEntriesByType("navigation")[0];
  const paints = performance.getEntriesByType("paint");
  const resourceRows = resources
    .map((entry) => ({
      name: entry.name.replace(location.origin, ""),
      type: entry.initiatorType,
      ms: round(entry.duration),
      transferKB: round(entry.transferSize / 1024),
      bodyKB: round(entry.decodedBodySize / 1024),
      cached: entry.transferSize === 0 && entry.decodedBodySize > 0
    }))
    .sort((a, b) => b.transferKB - a.transferKB || b.ms - a.ms);
  const totalTransfer = resources.reduce((sum, entry) => sum + entry.transferSize, 0);
  const totalBody = resources.reduce((sum, entry) => sum + entry.decodedBodySize, 0);
  const result = {
    capturedAt: new Date().toISOString(),
    url: location.href,
    userAgent: navigator.userAgent,
    online: navigator.onLine,
    serviceWorker: !!(navigator.serviceWorker && navigator.serviceWorker.controller),
    navigation: nav ? {
      type: nav.type,
      domContentLoadedMs: round(nav.domContentLoadedEventEnd),
      loadEventMs: round(nav.loadEventEnd),
      responseMs: round(nav.responseEnd - nav.requestStart),
      transferKB: round(nav.transferSize / 1024)
    } : null,
    paint: Object.fromEntries(paints.map((entry) => [entry.name, round(entry.startTime)])),
    resources: {
      count: resources.length,
      transferKB: round(totalTransfer / 1024),
      decodedBodyKB: round(totalBody / 1024),
      note: "transferSize can be zero for cached or cross-origin resources without timing permission"
    },
    largestResources: resourceRows.slice(0, 20)
  };
  window.__hskPerfAudit = result;
  console.group("HSK5ji performance audit");
  console.log("Summary", result);
  console.table(resourceRows.slice(0, 20));
  console.log("Copy report: copy(JSON.stringify(window.__hskPerfAudit, null, 2))");
  console.groupEnd();
  return result;
})();
