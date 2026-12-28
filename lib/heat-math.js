// Pure heat-rate calculations shared by the extension and Node's built-in tests.
(() => {
  function calculateAverageHourlyViews({ views, createdAt, now = Date.now() } = {}) {
    const currentViews = Number(views);
    const created = new Date(createdAt || '').getTime();
    if (!Number.isFinite(currentViews) || currentViews < 0
      || !Number.isFinite(created) || created > now) return null;
    return currentViews / (Math.max(now - created, 60000) / 3600000);
  }

  function calculateHourlyViews({ views, samples, now = Date.now() } = {}) {
    const currentViews = Number(views);
    if (!Number.isFinite(currentViews) || currentViews < 0 || !Array.isArray(samples)) return null;

    const hourMs = 3600000;
    const minuteMs = 60000;
    const cutoff = now - hourMs;
    const valid = samples.map((sample) => ({
      at: Number(sample?.at),
      views: Number(sample?.views),
    })).filter((sample) => Number.isFinite(sample.at)
      && Number.isFinite(sample.views) && sample.views >= 0)
      .sort((a, b) => a.at - b.at);
    if (!valid.length) return null;

    const sampledStart = Math.max(cutoff, valid[0].at);
    const sampledDuration = now - sampledStart;
    if (sampledDuration <= 0) return null;

    let before = null;
    let after = null;
    for (const sample of valid) {
      if (sample.at <= sampledStart) before = sample;
      else { after = sample; break; }
    }
    if (!before) return null;

    let baseline = before.views;
    if (after && after.at - before.at <= 10 * minuteMs && after.at > before.at) {
      const ratio = (sampledStart - before.at) / (after.at - before.at);
      baseline += (after.views - before.views) * Math.max(0, Math.min(1, ratio));
    }

    const increase = Math.max(0, currentViews - baseline);
    // Show zero only after a full minute confirms that the count stayed flat;
    // positive growth can still produce an estimate immediately.
    if (increase === 0 && sampledDuration < minuteMs) return null;
    const velocity = increase / sampledDuration * hourMs;
    if (!Number.isFinite(velocity)) return null;
    return { velocity, estimated: sampledDuration < hourMs, sampledDuration };
  }

  const api = Object.freeze({ calculateAverageHourlyViews, calculateHourlyViews });
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else globalThis.__xeeHeatMath = api;
})();
