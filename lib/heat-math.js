// Pure heat-rate calculation shared by the extension and Node's built-in tests.
(() => {
  function calculateHourlyViews({ views, createdAt, samples, now = Date.now() } = {}) {
    const currentViews = Number(views);
    const created = new Date(createdAt || '').getTime();
    if (!Number.isFinite(currentViews) || currentViews < 0
      || !Number.isFinite(created) || created > now || !Array.isArray(samples)) return null;

    const hourMs = 3600000;
    const ageMs = now - created;
    if (ageMs < hourMs) {
      return {
        velocity: currentViews / (Math.max(ageMs, 60000) / hourMs),
        estimated: true,
      };
    }

    const cutoff = now - hourMs;
    let before = null;
    let after = null;
    for (const sample of samples) {
      const at = Number(sample?.at);
      const sampleViews = Number(sample?.views);
      if (!Number.isFinite(at) || !Number.isFinite(sampleViews) || sampleViews < 0) continue;
      if (at <= cutoff) before = { at, views: sampleViews };
      else { after = { at, views: sampleViews }; break; }
    }
    if (!before) return null;

    let baseline = before.views;
    if (after && after.at - before.at <= 10 * 60000 && after.at > before.at) {
      const ratio = (cutoff - before.at) / (after.at - before.at);
      baseline += (after.views - before.views) * Math.max(0, Math.min(1, ratio));
    } else if (cutoff - before.at > 5 * 60000) {
      return null;
    }
    const velocity = Math.max(0, currentViews - baseline);
    return Number.isFinite(velocity) ? { velocity, estimated: false } : null;
  }

  const api = Object.freeze({ calculateHourlyViews });
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else globalThis.__xeeHeatMath = api;
})();
