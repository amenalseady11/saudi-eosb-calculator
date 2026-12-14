<div align="center">

# 💼 حاسبة مكافأة نهاية الخدمة | Saudi EOSB Calculator

**احسب مكافأة نهاية الخدمة حسب نظام العمل السعودي، مع شرح كل خطوة في الحساب.**

**Calculate the end of service award under the Saudi Labor Law, with every step of the maths shown.**

### [🚀 جرّبها الآن | Try it live](https://amenalseady11.github.io/saudi-eosb-calculator/)

![License: MIT](https://img.shields.io/badge/license-MIT-green) ![No dependencies](https://img.shields.io/badge/dependencies-none-blue) ![Tests](https://img.shields.io/badge/tests-node%20--test-0b6e4f)

</div>

---

## ✨ المزايا

- **حسب المادة 84:** نصف أجر شهر عن كل سنة من السنوات الخمس الأولى، وأجر شهر عن كل سنة بعدها، وكسور السنة بنسبتها.
- **الاستقالة (المادة 85):** لا شيء قبل سنتين، الثلث من 2 إلى 5 سنوات، الثلثان من 5 إلى 10، وكاملة بعد 10 سنوات.
- **حالات الاستحقاق الكامل:** انتهاء العقد، إنهاء صاحب العمل، ترك العمل لسبب في المادة 81، القوة القاهرة، والعاملة خلال 6 أشهر من الزواج أو 3 أشهر من الوضع (المادة 87).
- **الأجر شامل البدلات:** الأساسي والسكن والنقل وأي بدلات ثابتة.
- **مقارنة فورية** للمكافأة حسب كل سبب لانتهاء العلاقة، والمبلغ بالحروف.
- **استبعاد أيام** لا تُحسب من الخدمة، مثل إجازة بدون أجر طويلة.
- يحفظ بياناتك في متصفحك فقط، وبالعربي والإنجليزي.

## ✨ Features

- **Article 84:** half a month's wage for each of the first five years, a full month for each later year, part-years pro rata.
- **Article 85 resignation shares:** nothing under 2 years, one third for 2–5 years, two thirds for more than 5 and under 10, the full award from 10 years.
- **Full award cases:** fixed-term contract ended, employer termination, leaving for an Article 81 reason, force majeure and the Article 87 marriage/childbirth case. Article 80 dismissal gives none.
- Wage built from basic salary plus housing, transport and other fixed allowances.
- Side-by-side table of the award for every reason, and the amount in Arabic or English words.
- Optional excluded days (for example long unpaid leave).

> **Not legal advice.** This is an estimate based on Articles 84, 85 and 87, which the HRSD summary of the February 2025 Labor Law amendments lists as unchanged. A contract or company policy can give more, the parties can agree to leave variable pay such as commission out of the base (Article 86), and some cases have special rules. Check your case with HRSD or a lawyer.

## 🧮 How the maths works

1. **Service** runs from the start date through the last working day, minus excluded days, as calendar years, months and days. Years as a decimal = `years + months / 12 + days / 365`.
2. **Full award** = `min(years, 5) × wage / 2 + max(years − 5, 0) × wage`.
3. **Award** = full award × share (1, 2/3, 1/3 or 0 depending on the reason and years).

Example: 7 years on a wage of 8,000 → 5 × 4,000 + 2 × 8,000 = **36,000**. If the employee resigned: two thirds = **24,000**.

## 🧑‍💻 Use the library

```js
const Eosb = require('./eosb.js');   // or <script src="eosb.js"></script> → window.Eosb

Eosb.calculate({
  startDate: '2018-06-01',
  endDate: '2025-05-31',            // last working day
  wageParts: { basic: 6000, housing: 1500, transport: 500 },
  reason: 'resignation'             // see Eosb.REASONS
});
// { wage: 8000, service: { years: 7, months: 0, days: 0, ... }, fullAward: 36000, share: 0.666…, award: 24000, article: '85' }

Eosb.compareReasons({ startDate: '2018-06-01', endDate: '2025-05-31', wage: 8000 });
// { contract_end: 36000, resignation: 24000, dismissal_art80: 0, ... }
```

Reasons: `contract_end`, `employer_termination`, `resignation`, `resignation_art81`, `force_majeure`, `marriage_birth`, `dismissal_art80`.

## ✅ Tests

```bash
node --test
```

Covers both parts of Article 84, every Article 85 boundary, the full-award cases, wage parts, excluded days, leap years and month ends, and input errors.

## 🛠️ Run locally

```bash
git clone https://github.com/amenalseady11/saudi-eosb-calculator.git
cd saudi-eosb-calculator
python3 -m http.server 8000   # open http://localhost:8000
```

Amounts in words come from [tafqeet-js](https://github.com/amenalseady11/tafqeet-js). Dates in Hijri? Use the [Hijri date converter](https://amenalseady11.github.io/hijri-date-converter/).

## 📄 License

[MIT](LICENSE). إذا أفادتك الأداة، ⭐ النجمة تساعد غيرك يلقاها.
