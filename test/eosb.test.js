// Run with: node --test
const test = require('node:test');
const assert = require('node:assert');
const E = require('../eosb.js');

const calc = o => E.calculate(Object.assign({ startDate: '2020-01-01', endDate: '2024-12-31', wage: 10000 }, o));

test('Article 84: half a month per year for the first 5 years', () => {
  const r = calc({});
  assert.deepStrictEqual([r.service.years, r.service.months, r.service.days], [5, 0, 0]);
  assert.strictEqual(r.firstPart, 25000);
  assert.strictEqual(r.laterPart, 0);
  assert.strictEqual(r.award, 25000);
});

test('Article 84: a full month per year after 5 years, part-years pro rata', () => {
  const r = E.calculate({ startDate: '2014-03-15', endDate: '2026-12-14', wage: 12000 });
  assert.deepStrictEqual([r.service.years, r.service.months, r.service.days], [12, 9, 0]);
  assert.strictEqual(r.firstPart, 30000);     // 5 × 6,000
  assert.strictEqual(r.laterPart, 93000);     // 7.75 × 12,000
  assert.strictEqual(r.award, 123000);
});

test('Article 85: resignation shares by years of service', () => {
  assert.strictEqual(E.calculate({ startDate: '2023-01-01', endDate: '2024-06-30', wage: 9000, reason: 'resignation' }).award, 0);
  const three = E.calculate({ startDate: '2021-01-01', endDate: '2023-12-31', wage: 9000, reason: 'resignation' });
  assert.strictEqual(three.fullAward, 13500);
  assert.strictEqual(three.award, 4500);      // one third
  const five = calc({ reason: 'resignation' });
  assert.strictEqual(five.award, 8333.33);   // exactly 5 years is still one third
  const seven = E.calculate({ startDate: '2018-06-01', endDate: '2025-05-31', wage: 8000, reason: 'resignation' });
  assert.strictEqual(seven.fullAward, 36000);
  assert.strictEqual(seven.award, 24000);     // two thirds
  const ten = E.calculate({ startDate: '2015-01-01', endDate: '2024-12-31', wage: 8000, reason: 'resignation' });
  assert.strictEqual(ten.share, 1);
  assert.strictEqual(ten.award, 60000);
});

test('resignationShare boundaries', () => {
  assert.strictEqual(E.resignationShare(1.99), 0);
  assert.strictEqual(E.resignationShare(2), 1 / 3);
  assert.strictEqual(E.resignationShare(5), 1 / 3);
  assert.strictEqual(E.resignationShare(5.01), 2 / 3);
  assert.strictEqual(E.resignationShare(9.99), 2 / 3);
  assert.strictEqual(E.resignationShare(10), 1);
});

test('Article 87 and 81 give the full award even on resignation; Article 80 gives none', () => {
  const base = { startDate: '2021-01-01', endDate: '2023-12-31', wage: 9000 };
  const all = E.compareReasons(base);
  assert.strictEqual(all.force_majeure, 13500);
  assert.strictEqual(all.marriage_birth, 13500);
  assert.strictEqual(all.resignation_art81, 13500);
  assert.strictEqual(all.resignation, 4500);
  assert.strictEqual(all.dismissal_art80, 0);
});

test('wage parts are summed', () => {
  const r = calc({ wage: undefined, wageParts: { basic: 6000, housing: 1500, transport: 500, other: '' } });
  assert.strictEqual(r.wage, 8000);
  assert.strictEqual(r.award, 20000);
});

test('excluded days shorten the service', () => {
  const r = calc({ excludedDays: 31 });
  assert.deepStrictEqual([r.service.years, r.service.months, r.service.days], [4, 11, 0]);
  assert.strictEqual(r.service.totalDays, 1827 - 31);
});

test('month-end and leap-year dates', () => {
  const r = E.calculate({ startDate: '2020-02-29', endDate: '2021-02-27', wage: 1000 });
  assert.deepStrictEqual([r.service.years, r.service.months, r.service.days], [1, 0, 0]);
});

test('errors', () => {
  assert.throws(() => calc({ startDate: '2024-02-30' }), /INVALID_DATE/);
  assert.throws(() => calc({ endDate: '2019-01-01' }), /END_BEFORE_START/);
  assert.throws(() => calc({ wage: 0 }), /INVALID_WAGE/);
  assert.throws(() => calc({ reason: 'x' }), /UNKNOWN_REASON/);
});
