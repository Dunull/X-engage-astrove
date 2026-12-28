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

test('estimates one-hour views from at least one minute of observed growth', () => {
  const result = calculateHourlyViews({
    views: 1020,
    samples: [{ at: now - MINUTE, views: 1000 }],
    now,
  });
  assert.deepEqual(result, { velocity: 1200, estimated: true, sampledDuration: MINUTE });
});

test('waits until the minimum one-minute sample is available', () => {
  assert.equal(calculateHourlyViews({
    views: 1020,
    samples: [{ at: now - MINUTE + 1, views: 1000 }],
    now,
  }), null);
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

test('does not estimate from less than one minute of history for an old post', () => {
  assert.equal(calculateHourlyViews({
    views: 900_000,
    samples: [{ at: now - 10_000, views: 900_000 }],
    now,
  }), null);
});
