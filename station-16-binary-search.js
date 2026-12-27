LAB.define({
  id: 'binary-search', num: 16,
  category: 'computing',
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><rect x="3" y="9" width="18" height="6" rx="1.5"/><path d="M9 6v12M15 6v12" opacity=".45"/><circle cx="12" cy="12" r="1.6"/></svg>',
  title: { ar: 'البحث الثنائي: 30 خطوة بدل مليار', en: 'Binary search: thirty steps instead of a billion' },
  subtitle: { ar: 'الخوارزميات', en: 'Algorithms' },
  card: { ar: 'في مليار عنصر مرتّب، البحث الخطي بيفحص 500 مليون في المتوسط، والثنائي 30 مرة بس.', en: 'In a billion sorted items, a linear scan checks 500 million on average; binary search checks 30.' },
  fact: {
    ar: 'البحث الثنائي بيقسّم المدى لنصفين كل خطوة: لو الهدف أصغر من العنصر الأوسط نروح للنصف الشمال، وإلا للجنوب. عدد الخطوات = log₂(n) تقريبًا، لأن كل خطوة بتقلّل الاحتمالات للنصف. في مليون عنصر: 20 خطوة، وفي مليار: 30 خطوة. الشرط الوحيد إن البيانات مرتّبة — من غير الترتيب الخوارزمية مش شغالة خالص.',
    en: 'Binary search halves the range at every step: if the target is smaller than the middle element it goes left, otherwise right. The number of steps is about log₂(n), because each step halves the possibilities. A million items take 20 steps, a billion take 30. The one requirement is sorted data; without the order the method does not work at all.'
  },
  tryThis: {
    ar: '<b>جرّب:</b> كبّر حجم المصفوفة لـ مليار وشوف عدد الخطوات بيكبر ببطء شديد — 30 خطوة بس.',
    en: '<b>Try this:</b> grow the array to a billion and watch the step count crawl upward: 30 steps.'
  },
  schematic: true,
  source: { label: 'Binary search algorithm — O(log n) comparisons on sorted data', url: 'https://en.wikipedia.org/wiki/Binary_search_algorithm' },

  init: function (api) {
    var st = api.stage({ ratio: 0.5 });
    var n = 1024, target = 700, step = 0, lo = 0, hi = 0, done = false, t = 0;

    var mSteps = api.metric({ label: { ar: 'خطوات البحث الثنائي', en: 'Binary steps' } });
    var mLinear = api.metric({ label: { ar: 'البحث الخطي (متوسط)', en: 'Linear (average)' } });
    var mGain = api.metric({ label: { ar: 'الفرق', en: 'Speed-up' }, unit: '×' });

    api.ui.slider(api.panel, {
      label: { ar: 'حجم المصفوفة', en: 'Array size' }, min: 1, max: 9, step: 1, value: 3,
      format: function (v) { return api.fmt(Math.pow(10, v)); },
      oninput: function (v) { n = Math.pow(10, v); target = Math.round(n * 0.7); reset(); }
    });
    api.ui.slider(api.panel, {
      label: { ar: 'موضع الهدف', en: 'Target position' }, min: 0, max: 100, step: 1, value: 70,
      format: function (v) { return v + '%'; },
      oninput: function (v) { target = Math.round(n * v / 100); reset(); }
    });
    api.ui.button(api.panel, { label: { ar: 'خطوة', en: 'One step' }, onclick: function () { advance(); } });
    api.ui.button(api.panel, { label: { ar: 'من الأول', en: 'Reset' }, onclick: reset });

    function reset() { lo = 0; hi = n - 1; step = 0; done = false; draw(); }

    function advance() {
      if (done) return;
      if (lo > hi) { done = true; draw(); return; }
      var mid = Math.floor((lo + hi) / 2);
      step++;
      if (mid === target) { done = true; }
      else if (mid < target) lo = mid + 1;
      else hi = mid - 1;
      draw();
    }

    function draw() {
      var ctx = st.ctx, w = st.w, h = st.h;
      ctx.clearRect(0, 0, w, h);
      var bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, '#050a14'); bg.addColorStop(1, '#03060c');
      ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);

      // تمثيل مرئي لـ 40 خانة تمثّل المصفوفة (تمثيل نسبي لحجمها الحقيقي)
      var cells = 40;
      var gx = w * 0.08, gy = h * 0.30, gw = w * 0.84, gh = h * 0.20;
      var cw = gw / cells;
      var loFrac = lo / n, hiFrac = (hi + 1) / n;
      for (var i = 0; i < cells; i++) {
        var f0 = i / cells, f1 = (i + 1) / cells;
        var inside = f1 > loFrac && f0 < hiFrac && !done;
        var isTarget = Math.abs((i + 0.5) / cells - (target + 0.5) / n) < 0.5 / cells;
        ctx.fillStyle = done && isTarget ? '#5bd97a' : (inside ? 'rgba(55,214,194,0.55)' : 'rgba(255,255,255,0.06)');
        ctx.fillRect(gx + i * cw + 1, gy, cw - 2, gh);
      }
      ctx.strokeStyle = 'rgba(120,160,200,0.35)';
      ctx.strokeRect(gx, gy, gw, gh);

      ctx.font = '600 11.5px "Noto Kufi Arabic",system-ui,sans-serif';
      ctx.fillStyle = 'rgba(150,175,205,0.9)';
      ctx.textAlign = 'left';
      ctx.fillText(api.t('المدى الحالي للبحث (بالأخضر) — كل خطوة بينصّف', 'current search range (green) — each step halves it'), gx, gy - 12);

      // comparison
      var binSteps = Math.ceil(Math.log2(n)) + 1;
      var linAvg = n / 2;
      ctx.font = '700 15px "Noto Kufi Arabic",system-ui,sans-serif';
      ctx.fillStyle = '#37d6c2';
      ctx.fillText(api.t('ثنائي: ' + binSteps + ' خطوة', 'binary: ' + binSteps + ' steps'), gx, h * 0.72);
      ctx.fillStyle = '#f7b23f';
      ctx.fillText(api.t('خطي: ' + api.fmt(Math.round(linAvg)) + ' خطوة', 'linear: ' + api.fmt(Math.round(linAvg)) + ' steps'), gx, h * 0.80);

      ctx.font = '500 11px "Noto Kufi Arabic",system-ui,sans-serif';
      ctx.fillStyle = 'rgba(150,175,205,0.85)';
      ctx.fillText(api.t('الخطوات الحالية: ' + step + (done ? ' — وصلنا' : ''), 'steps so far: ' + step + (done ? ' — found' : '')), gx, h * 0.88);

      mSteps.set(String(binSteps));
      mLinear.set(api.fmt(Math.round(linAvg)));
      mGain.set(api.fmt(Math.round(linAvg / binSteps)));
    }

    api.setTakeaway(api.t(
      '<b>الخلاصة:</b> التنصيف بيخلّي الزمن لوغاريتمي: مضاعفة البيانات تزوّد خطوة واحدة. الترتيب هو اللي بيدفع التمن ده.',
      '<b>Takeaway:</b> Halving makes the cost logarithmic: doubling the data adds one step. Sorting is the price you pay for it.'));

    reset();
    api.anim(function (dt) { t += dt; draw(); });
    draw();
  }
});
