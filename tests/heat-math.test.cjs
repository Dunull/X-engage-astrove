const test = require('node:test');
const assert = require('node:assert/strict');
const { calculateAverageHourlyViews, calculateHourlyViews } = require('../lib/heat-math.js');

const HOUR = 60 * 60 * 1000;
const MINUTE = 60 * 1000;
const now = 2_000_000_000_000;

test('computes lifetime average hourly views independently of the recent estimate', () => {
  assert.equal(calculateAverageHourlyViews({
    views: 1200,
    createdAt: now - 2 * HOUR,
    now,
  }), 600);
});

test('does not extrapolate from less than one minute of sampling', () => {
  // X 浏览量批量更新时，10 秒跳变外推到一小时会放大 360 倍。
  assert.equal(calculateHourlyViews({
    views: 6000,
    samples: [
      { at: now - 10_000, views: 1000 },
      { at: now, views: 6000 },
    ],
    now,
  }), null);
});

test('damps short-window extrapolation with a five-minute floor', () => {
  // 2 分钟涨 600：原始外推 18000/h，阻尼后按 5 分钟分母算为 7200/h。
  const result = calculateHourlyViews({
    views: 1600,
    samples: [
      { at: now - 2 * MINUTE, views: 1000 },
      { at: now, views: 1600 },
    ],
    now,
  });
  assert.deepEqual(result, { velocity: 7200, estimated: true, sampledDuration: 2 * MINUTE });
});

test('a longer observation window smooths the same view increase', () => {
  const result = calculateHourlyViews({
    views: 1010,
    samples: [
      { at: now - 30 * MINUTE, views: 1000 },
      { at: now, views: 1010 },
    ],
    now,
  });
  assert.deepEqual(result, { velocity: 20, estimated: true, sampledDuration: 30 * MINUTE });
});

test('uses interpolated cumulative views at the one-hour cutoff when history exists', () => {
  const cutoff = now - HOUR;
  const result = calculateHourlyViews({
    views: 2200,
    samples: [
      { at: cutoff - MINUTE, views: 1000 },
      { at: cutoff + MINUTE, views: 1200 },
      { at: now, views: 2200 },
    ],
    now,
  });
  assert.deepEqual(result, { velocity: 1100, estimated: false, sampledDuration: HOUR });
});

test('stale baseline before the window does not inflate the last hour', () => {
  // 基线在 3 小时前、窗口内最早样本在 10 分钟前：只能按 10 分钟估算，
  // 不能把 3 小时的增长算成最近一小时。
  const result = calculateHourlyViews({
    views: 11000,
    samples: [
      { at: now - 3 * HOUR, views: 1000 },
      { at: now - 10 * MINUTE, views: 10000 },
      { at: now, views: 11000 },
    ],
    now,
  });
  assert.deepEqual(result, { velocity: 6000, estimated: true, sampledDuration: 10 * MINUTE });
});

test('only stale samples outside the window yield no estimate', () => {
  assert.equal(calculateHourlyViews({
    views: 5000,
    samples: [{ at: now - 2 * HOUR, views: 1000 }],
    now,
  }), null);
});

test('keeps zero hidden until at least one minute confirms unchanged views', () => {
  const sample = { at: now - 10_000, views: 900_000 };
  assert.equal(calculateHourlyViews({ views: 900_000, samples: [sample], now }), null);
  assert.deepEqual(calculateHourlyViews({
    views: 900_000,
    samples: [{ at: now - MINUTE - 1, views: 900_000 }],
    now,
  }), { velocity: 0, estimated: true, sampledDuration: MINUTE + 1 });
});

test('drops future and non-monotonic dirty samples', () => {
  const result = calculateHourlyViews({
    views: 1300,
    samples: [
      { at: now - 30 * MINUTE, views: 1000 },
      { at: now - 20 * MINUTE, views: 500 }, // 缩写解析/缓存旧值
      { at: now + HOUR, views: 999999 }, // 未来时间戳
      { at: now, views: 1300 },
    ],
    now,
  });
  assert.deepEqual(result, { velocity: 600, estimated: true, sampledDuration: 30 * MINUTE });
});
