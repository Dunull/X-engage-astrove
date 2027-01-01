// Pure heat-rate calculations shared by the extension and Node's built-in tests.
(() => {
  const HOUR_MS = 3600000;
  const MINUTE_MS = 60000;
  // 短于一分钟的观测不外推：X 浏览量常批量/延迟更新，几秒内的跳变
  // 直接乘到一小时会得到离谱的数值。五分钟内再用分母下限做阻尼，
  // 观测越久估算越接近真实增速。
  const MIN_SAMPLED_MS = MINUTE_MS;
  const EXTRAPOLATION_FLOOR_MS = 5 * MINUTE_MS;
  // 一小时窗口起点附近允许插值的最大样本间隔；基线样本太旧时
  // 不能把一小时以前的增长也算进最近一小时。
  const BASELINE_GAP_MS = 10 * MINUTE_MS;

  function calculateAverageHourlyViews({ views, createdAt, now = Date.now() } = {}) {
    const currentViews = Number(views);
    const created = new Date(createdAt || '').getTime();
    if (!Number.isFinite(currentViews) || currentViews < 0
      || !Number.isFinite(created) || created > now) return null;
    return currentViews / (Math.max(now - created, MINUTE_MS) / HOUR_MS);
  }

  function cleanSamples(samples, now) {
    const byAt = new Map();
    for (const sample of samples) {
      const at = Number(sample?.at);
      const views = Number(sample?.views);
      if (!Number.isFinite(at) || !Number.isFinite(views) || views < 0) continue;
      // 未来时间戳（时钟跳变/脏数据）会让观测时长失真，直接丢弃。
      if (at > now + 1000) continue;
      byAt.set(at, Math.max(Number(byAt.get(at)) || 0, views));
    }
    const sorted = Array.from(byAt.entries())
      .map(([at, views]) => ({ at, views }))
      .sort((a, b) => a.at - b.at);
    // 累计浏览量单调不减：低于此前最大值的样本多半是缩写解析或
    // 缓存旧值，保留会拉低基线、虚增增速。
    const monotonic = [];
    let maxViews = -1;
    for (const sample of sorted) {
      if (sample.views < maxViews) continue;
      maxViews = sample.views;
      monotonic.push(sample);
    }
    return monotonic;
  }

  function calculateHourlyViews({ views, samples, now = Date.now() } = {}) {
    const currentViews = Number(views);
    if (!Number.isFinite(currentViews) || currentViews < 0 || !Array.isArray(samples)) return null;

    const cutoff = now - HOUR_MS;
    const valid = cleanSamples(samples, now);
    if (!valid.length) return null;

    let before = null; // 窗口起点之前（含）最近的样本
    let after = null; // 窗口起点之后第一个样本
    for (const sample of valid) {
      if (sample.at <= cutoff) before = sample;
      else { after = sample; break; }
    }

    let sampledStart;
    let baseline;
    if (before && cutoff - before.at <= BASELINE_GAP_MS) {
      // 基线就在窗口起点附近，可在一小时整点插值。
      sampledStart = cutoff;
      baseline = before.views;
      if (after && after.at - before.at <= BASELINE_GAP_MS && after.at > before.at) {
        const ratio = (cutoff - before.at) / (after.at - before.at);
        baseline += (after.views - before.views) * Math.max(0, Math.min(1, ratio));
      }
    } else if (after) {
      // 没有窗口起点附近的基线（采样中断/刚恢复）：从窗口内最早
      // 样本起算并标记为估算，不能拿一小时前的旧基线凑满一小时。
      sampledStart = after.at;
      baseline = after.views;
    } else {
      return null; // 只有一小时前的旧样本，无法估算最近一小时
    }

    const sampledDuration = now - sampledStart;
    if (sampledDuration < MIN_SAMPLED_MS) return null;

    const increase = Math.max(0, currentViews - baseline);
    const estimated = sampledDuration < HOUR_MS;
    const effectiveDuration = estimated
      ? Math.max(sampledDuration, EXTRAPOLATION_FLOOR_MS)
      : sampledDuration;
    const velocity = increase / effectiveDuration * HOUR_MS;
    if (!Number.isFinite(velocity)) return null;
    return { velocity, estimated, sampledDuration };
  }

  const api = Object.freeze({ calculateAverageHourlyViews, calculateHourlyViews });
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else globalThis.__xeeHeatMath = api;
})();
