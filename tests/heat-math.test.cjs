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

test('estimates one-hour views immediately from observed growth without a one-minute wait', () => {
  const result = calculateHourlyViews({
    views: 1010,
    samples: [
      { at: now - 10_000, views: 1000 },
      { at: now, views: 1010 },
    ],
    now,
  });
  assert.deepEqual(result, { velocity: 3600, estimated: true, sampledDuration: 10_000 });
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

test('keeps zero hidden until at least one minute confirms unchanged views', () => {
  const sample = { at: now - 10_000, views: 900_000 };
  assert.equal(calculateHourlyViews({ views: 900_000, samples: [sample], now }), null);
  assert.deepEqual(calculateHourlyViews({
    views: 900_000,
    samples: [{ at: now - MINUTE - 1, views: 900_000 }],
    now,
  }), { velocity: 0, estimated: true, sampledDuration: MINUTE + 1 });
});
