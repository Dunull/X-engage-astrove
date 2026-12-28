const test = require('node:test');
const assert = require('node:assert/strict');
const { calculateHourlyViews } = require('../lib/heat-math.js');

const HOUR = 60 * 60 * 1000;
const now = 2_000_000_000_000;

test('projects a new post current views to a one-hour rate', () => {
  const result = calculateHourlyViews({
    views: 300,
    createdAt: now - 30 * 60 * 1000,
    samples: [],
    now,
  });
  assert.deepEqual(result, { velocity: 600, estimated: true });
});

test('uses interpolated cumulative views at the one-hour cutoff', () => {
  const cutoff = now - HOUR;
  const result = calculateHourlyViews({
    views: 2200,
    createdAt: now - 2 * HOUR,
    samples: [
      { at: cutoff - 60_000, views: 1000 },
      { at: cutoff + 60_000, views: 1200 },
      { at: now, views: 2200 },
    ],
    now,
  });
  assert.deepEqual(result, { velocity: 1100, estimated: false });
});

test('does not show a stale lifetime average when old-post history is missing', () => {
  assert.equal(calculateHourlyViews({
    views: 900_000,
    createdAt: now - 30 * 24 * HOUR,
    samples: [{ at: now - 10 * 60_000, views: 900_000 }],
    now,
  }), null);
});

test('rejects invalid or future creation timestamps', () => {
  assert.equal(calculateHourlyViews({ views: 5, createdAt: 'bad', samples: [], now }), null);
  assert.equal(calculateHourlyViews({ views: 5, createdAt: now + 1000, samples: [], now }), null);
});
