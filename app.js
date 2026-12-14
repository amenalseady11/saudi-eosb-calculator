/* Saudi end of service award calculator: page logic. */
(function () {
  'use strict';
  const E = window.Eosb;
  const UI_KEY = 'eosb:ui', DATA_KEY = 'eosb:data';
  const T = {
    ar: {
      appName: 'حاسبة مكافأة نهاية الخدمة', heroTitle: 'كم مكافأة نهاية خدمتك؟', heroSub: 'حسب نظام العمل السعودي، مع شرح كل خطوة في الحساب.',
      start: 'تاريخ بداية العمل', end: 'آخر يوم عمل', reason: 'سبب انتهاء العلاقة', wageTitle: 'آخر أجر شهري',
      basic: 'الراتب الأساسي', housing: 'بدل السكن', transport: 'بدل النقل', other: 'بدلات ثابتة أخرى',
      moreTitle: 'خيارات إضافية', excluded: 'أيام لا تُحسب من الخدمة (مثل إجازة بدون أجر طويلة)',
      reasons: {
        contract_end: 'انتهاء مدة العقد', employer_termination: 'إنهاء العقد من صاحب العمل', resignation: 'استقالة',
        resignation_art81: 'ترك العمل لسبب في المادة 81 (إخلال صاحب العمل)', force_majeure: 'ترك العمل لقوة قاهرة (المادة 87)',
        marriage_birth: 'العاملة خلال 6 أشهر من الزواج أو 3 أشهر من الوضع (المادة 87)', dismissal_art80: 'الفصل وفق المادة 80'
      },
      award: 'المكافأة المستحقة', sar: 'ريال', service: 'مدة الخدمة', y: 'سنة', m: 'شهر', d: 'يوم', yearsDec: 'بالسنوات',
      wage: 'الأجر المعتمد', first: 'أول 5 سنوات (نصف شهر لكل سنة)', later: 'ما بعد 5 سنوات (شهر لكل سنة)', full: 'المكافأة الكاملة (المادة 84)',
      share: 'نسبة الاستحقاق', shareNote: { full: 'كاملة', none: 'لا مكافأة', third: 'الثلث', twoThirds: 'الثلثان' },
      compareTitle: 'المكافأة حسب سبب انتهاء العلاقة', colReason: 'السبب', colAward: 'المكافأة',
      errors: { INVALID_DATE: 'اختر تاريخ البداية وآخر يوم عمل.', END_BEFORE_START: 'آخر يوم عمل قبل تاريخ البداية.', INVALID_WAGE: 'اكتب الراتب الأساسي على الأقل.', NO_SERVICE: 'الأيام المستبعدة أكثر من مدة الخدمة.' },
      note: 'الحساب حسب المواد 84 و85 و87 من نظام العمل، على آخر أجر شهري شامل البدلات الثابتة، وكسور السنة بنسبتها. للتقدير فقط وليس استشارة قانونية؛ قد يتفق الطرفان على شروط أفضل للعامل، وبعض الحالات لها أحكام خاصة. تاريخك بالهجري؟ حوّله بمحوّل التاريخ الهجري (الرابط أسفل الصفحة).',
      hijriLink: 'محوّل التاريخ الهجري',
      footer: 'أداة مجانية ومفتوحة المصدر'
    },
    en: {
      appName: 'End of Service Calculator', heroTitle: 'How much is your end of service award?', heroSub: 'Under the Saudi Labor Law, with every step of the maths shown.',
      start: 'Start date', end: 'Last working day', reason: 'Why the employment ended', wageTitle: 'Last monthly wage',
      basic: 'Basic salary', housing: 'Housing allowance', transport: 'Transport allowance', other: 'Other fixed allowances',
      moreTitle: 'More options', excluded: 'Days not counted as service (such as long unpaid leave)',
      reasons: {
        contract_end: 'Fixed-term contract ended', employer_termination: 'Employer ended the contract', resignation: 'Resignation',
        resignation_art81: 'Left for an Article 81 reason (employer breach)', force_majeure: 'Left due to force majeure (Article 87)',
        marriage_birth: 'Woman leaving within 6 months of marriage or 3 months of giving birth (Article 87)', dismissal_art80: 'Dismissed under Article 80'
      },
      award: 'Award due', sar: 'SAR', service: 'Length of service', y: 'years', m: 'months', d: 'days', yearsDec: 'in years',
      wage: 'Wage used', first: 'First 5 years (half a month per year)', later: 'After 5 years (one month per year)', full: 'Full award (Article 84)',
      share: 'Share due', shareNote: { full: 'full', none: 'none', third: 'one third', twoThirds: 'two thirds' },
      compareTitle: 'Award by reason', colReason: 'Reason', colAward: 'Award',
      errors: { INVALID_DATE: 'Choose the start date and last working day.', END_BEFORE_START: 'The last working day is before the start date.', INVALID_WAGE: 'Enter at least the basic salary.', NO_SERVICE: 'Excluded days are longer than the service.' },
      note: 'Based on Articles 84, 85 and 87 of the Labor Law, on the last monthly wage including fixed allowances, with part-years pro rata. An estimate, not legal advice; a contract can give the worker more, and some cases have special rules. Dates in Hijri? Convert them with the Hijri converter linked below.',
      hijriLink: 'Hijri date converter',
      footer: 'Free and open source'
    }
  };

  let lang = localStorage.getItem(UI_KEY) || ((navigator.language || 'ar').slice(0, 2) === 'en' ? 'en' : 'ar');
  if (!T[lang]) lang = 'ar';
  const t = k => T[lang][k];
  const $ = s => document.querySelector(s);
  const fmt = n => Number(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const FIELDS = ['start', 'end', 'reason', 'basic', 'housing', 'transport', 'other', 'excluded'];

  function input() {
    return {
      startDate: $('#start').value, endDate: $('#end').value, reason: $('#reason').value,
      wageParts: { basic: $('#basic').value, housing: $('#housing').value, transport: $('#transport').value, other: $('#other').value },
      excludedDays: $('#excluded').value
    };
  }

  function shareText(s) {
    const n = t('shareNote');
    return s === 1 ? n.full : s === 0 ? n.none : Math.abs(s - 1 / 3) < 1e-9 ? n.third : n.twoThirds;
  }

  function render() {
    const data = {}; FIELDS.forEach(f => { data[f] = $('#' + f).value; });
    localStorage.setItem(DATA_KEY, JSON.stringify(data));
    let r;
    try { r = E.calculate(input()); } catch (e) {
      $('#result').innerHTML = `<p class="warn">${(t('errors')[e.message] || e.message)}</p>`;
      $('#compareCard').hidden = true;
      return;
    }
    const s = r.service;
    const words = window.Tafqeet ? (lang === 'ar' ? window.Tafqeet.tafqeet(r.award) : window.Tafqeet.tafqeetEn(r.award)) : '';
    $('#result').innerHTML = `
      <div class="res-label">${t('award')}</div>
      <div class="big">${fmt(r.award)} <small>${t('sar')}</small></div>
      <div class="words">${words}</div>
      <ul class="steps">
        <li><span>${t('service')}</span><span>${s.years} ${t('y')} · ${s.months} ${t('m')} · ${s.days} ${t('d')} (${s.yearsDecimal} ${t('yearsDec')})</span></li>
        <li><span>${t('wage')}</span><span>${fmt(r.wage)}</span></li>
        <li><span>${t('first')}</span><span>${fmt(r.firstPart)}</span></li>
        <li><span>${t('later')}</span><span>${fmt(r.laterPart)}</span></li>
        <li><span>${t('full')}</span><span>${fmt(r.fullAward)}</span></li>
        <li><span>${t('share')}</span><span>${shareText(r.share)}</span></li>
      </ul>`;
    const all = E.compareReasons(input());
    $('#compareCard').hidden = false;
    $('#compare').innerHTML = `<thead><tr><th>${t('colReason')}</th><th class="num">${t('colAward')}</th></tr></thead><tbody>` +
      Object.keys(all).map(k => `<tr class="${k === r.reason ? 'current' : ''}"><td>${t('reasons')[k]}</td><td class="num">${fmt(all[k])}</td></tr>`).join('') + '</tbody>';
  }

  function applyLang() {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    document.querySelectorAll('[data-i18n]').forEach(n => { n.textContent = t(n.dataset.i18n); });
    $('#uiLangBtn').textContent = lang === 'ar' ? 'English' : 'العربية';
    const v = $('#reason').value || 'contract_end';
    $('#reason').innerHTML = Object.keys(E.REASONS).map(k => `<option value="${k}">${t('reasons')[k]}</option>`).join('');
    $('#reason').value = v;
    render();
  }

  const saved = JSON.parse(localStorage.getItem(DATA_KEY) || 'null');
  const today = new Date();
  const iso = d => d.toISOString().slice(0, 10);
  if (saved) {
    applyLang();
    FIELDS.forEach(f => { if (saved[f] != null) $('#' + f).value = saved[f]; });
  } else {
    $('#start').value = iso(new Date(Date.UTC(today.getFullYear() - 7, today.getMonth(), 1)));
    $('#end').value = iso(today);
    $('#basic').value = 8000; $('#housing').value = 2000; $('#transport').value = 500;
  }
  $('#uiLangBtn').addEventListener('click', () => { lang = lang === 'ar' ? 'en' : 'ar'; localStorage.setItem(UI_KEY, lang); applyLang(); });
  document.querySelector('main').addEventListener('input', e => { if (e.target.closest('input,select')) render(); });
  applyLang();
})();
