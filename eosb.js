/*!
 * eosb.js: end of service award (مكافأة نهاية الخدمة) under the Saudi Labor Law,
 * Articles 84, 85 and 87. Informational, not legal advice.
 * MIT License, https://github.com/amenalseady11/saudi-eosb-calculator
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.Eosb = factory();
}(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  /**
   * Reasons the contract ended and how much of the Article 84 award they give.
   *   full:      the whole award (Article 84).
   *   resign:    the Article 85 share for resignation, by years of service.
   *   none:      no award (Article 80 dismissal).
   */
  const REASONS = {
    contract_end: { rule: 'full', article: '84' },        // fixed-term contract ended
    employer_termination: { rule: 'full', article: '84' }, // employer ended the contract (not Article 80)
    resignation: { rule: 'resign', article: '85' },        // employee resigned
    resignation_art81: { rule: 'full', article: '81' },    // employee left for an Article 81 reason (employer breach)
    force_majeure: { rule: 'full', article: '87' },        // left for a reason beyond the worker's control
    marriage_birth: { rule: 'full', article: '87' },       // woman ending within 6 months of marriage or 3 months of giving birth
    dismissal_art80: { rule: 'none', article: '80' }       // dismissed under Article 80
  };

  const DAY = 86400000;

  function parseDate(v) {
    if (v instanceof Date) return Date.UTC(v.getFullYear(), v.getMonth(), v.getDate());
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(v || ''));
    if (!m) throw new Error('INVALID_DATE');
    const t = Date.UTC(+m[1], +m[2] - 1, +m[3]);
    const d = new Date(t);
    if (d.getUTCMonth() !== +m[2] - 1) throw new Error('INVALID_DATE');
    return t;
  }

  /** Add whole months to a UTC day, clamping to the month's last day (Jan 31 + 1 month = Feb 28/29). */
  function addMonths(t, n) {
    const d = new Date(t);
    const y = d.getUTCFullYear(), m = d.getUTCMonth() + n, day = d.getUTCDate();
    const last = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
    return Date.UTC(y, m, Math.min(day, last));
  }

  /** Calendar difference between two UTC days (end exclusive) as years, months, days. */
  function diffYMD(start, endExclusive) {
    const a = new Date(start), b = new Date(endExclusive);
    let months = (b.getUTCFullYear() - a.getUTCFullYear()) * 12 + (b.getUTCMonth() - a.getUTCMonth());
    while (months > 0 && addMonths(start, months) > endExclusive) months--;
    const days = Math.round((endExclusive - addMonths(start, months)) / DAY);
    return { years: Math.floor(months / 12), months: months % 12, days };
  }

  const round2 = n => Math.round((n + Number.EPSILON) * 100) / 100;

  /** Share of the full award for a resignation (Article 85). */
  function resignationShare(years) {
    if (years < 2) return 0;
    if (years <= 5) return 1 / 3;
    if (years < 10) return 2 / 3;
    return 1;
  }

  /**
   * @param {object} input
   *   startDate, endDate: 'YYYY-MM-DD' (endDate = last working day, counted as served)
   *   wage: last monthly wage used for the award (basic + fixed allowances), or
   *   wageParts: { basic, housing, transport, other } summed into the wage
   *   reason: a key of REASONS (default 'contract_end')
   *   excludedDays: days not counted as service, such as long unpaid leave (default 0)
   */
  function calculate(input) {
    const i = input || {};
    const start = parseDate(i.startDate);
    const end = parseDate(i.endDate);
    const excluded = Math.max(0, Math.floor(Number(i.excludedDays) || 0));
    if (end < start) throw new Error('END_BEFORE_START');
    const reason = i.reason || 'contract_end';
    if (!REASONS[reason]) throw new Error('UNKNOWN_REASON');

    let wage = Number(i.wage);
    if (i.wageParts) {
      const p = i.wageParts;
      wage = ['basic', 'housing', 'transport', 'other'].reduce((s, k) => s + (Number(p[k]) || 0), 0);
    }
    if (!(wage > 0)) throw new Error('INVALID_WAGE');

    // Service runs from the first day through the last working day, minus excluded days.
    const endExclusive = end + DAY - excluded * DAY;
    if (endExclusive <= start) throw new Error('NO_SERVICE');
    const ymd = diffYMD(start, endExclusive);
    const serviceDays = Math.round((endExclusive - start) / DAY);
    const years = ymd.years + ymd.months / 12 + ymd.days / 365;

    const firstYears = Math.min(years, 5);
    const laterYears = Math.max(years - 5, 0);
    const firstPart = round2(firstYears * wage / 2);
    const laterPart = round2(laterYears * wage);
    const fullAward = round2(firstPart + laterPart);

    const r = REASONS[reason];
    const share = r.rule === 'full' ? 1 : r.rule === 'none' ? 0 : resignationShare(years);
    const award = round2(fullAward * share);

    return {
      wage,
      service: Object.assign({ totalDays: serviceDays, yearsDecimal: Math.round(years * 10000) / 10000 }, ymd),
      firstPart, laterPart, fullAward,
      reason, article: r.article, share, award
    };
  }

  /** The award for every reason, for a side-by-side comparison. */
  function compareReasons(input) {
    const out = {};
    for (const reason of Object.keys(REASONS)) out[reason] = calculate(Object.assign({}, input, { reason })).award;
    return out;
  }

  return { calculate, compareReasons, resignationShare, REASONS };
}));
