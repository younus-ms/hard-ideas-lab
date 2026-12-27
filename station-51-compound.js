LAB.define({
  id: 'compound', num: 51,
  category: 'maths',
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M3 20h18"/><path d="M3 20c4 0 5-3 7-8s4-9 11-9"/></svg>',
  title: { ar: 'الفايدة المركبة: النمو اللي بيسرّع نفسه', en: 'Compound interest: growth that speeds itself up' },
  subtitle: { ar: 'الفايدة المركبة', en: 'Compound interest' },
  card: { ar: 'كل سنة الفايدة بتتحوّل لرأس مال، فالسنة اللي بعدها بتكسب على مبلغ أكبر. النتيجة منحنى، مش خط.', en: 'Each year the interest becomes capital, so the next year earns on a bigger sum. The result is a curve, not a line.' },
  fact: {
    ar: 'المعادلة: A = P·(1 + r/n)^(n·t)، حيث P رأس المال، r المعدل السنوي، n عدد مرات التركيب في السنة، t عدد السنين. مع التركيب المستمر A = P·e^(r·t). زمن التضاعف = ln(2)/ln(1+r) ≈ 72/r (قاعدة 72: عند 7% المبلغ بيضاعف كل 10.3 سنة). الفايدة البسيطة على نفس المبلغ: P·(1 + r·t) — خط مستقيم. عند 7% لمدة 20 سنة: 10,000 جنيه بفايدة بسيطة = 24,000، وبفايدة مركبة سنويًا = 38,700. الفرق كله من التركيب.',
    en: 'The formula is A = P(1 + r/n)^(n·t), with P the principal, r the annual rate, n the compounds per year and t the years. Continuous compounding is A = P·e^(r·t). Doubling time is ln(2)/ln(1+r), about 72/r percent (the rule of 72: 10.3 years at 7%). Simple interest on the same sum is P(1 + r·t), a straight line. Over 20 years at 7%, 10,000 becomes 24,000 with simple interest and 38,700 compounded yearly. All of the difference is compounding.'
  },
  tryThis: {
    ar: '<b>جرّب:</b> خلّي المعدل 7% وزوّد السنين من 10 لـ 30 — لاحظ إن كل 10 سنين زيادة مش بتضيف نفس المبلغ.',
    en: '<b>Try this:</b> keep the rate at 7% and push the years from 10 to 30. Each extra decade adds far more than the last.'
  },
  schematic: false,
  source: { label: 'Compound interest — A = P(1 + r/n)^(nt); rule of 72', url: 'https://en.wikipedia.org/wiki/Compound_interest' },

  init: function (api) {
    var st = api.stage({ ratio: 0.5 });
    var P = 10000, r = 0.07, tMax = 20, perYear = 1;

    var mA = api.metric({ label: { ar: 'المبلغ النهائي', en: 'Final amount' }, unit: 'ج.م' });
    var mD = api.metric({ label: { ar: 'زمن التضاعف', en: 'Doubling time' }, unit: 'سنة' });
    var mE = api.metric({ label: { ar: 'المعدل الفعلي السنوي', en: 'Effective annual rate' }, unit: '%' });

    // الرأس مال: من 1,000 لـ 100,000 بخطوة 1,000
    api.ui.slider(api.panel, {
      label: { ar: 'رأس المال P', en: 'Principal P' }, min: 1000, max: 100000, step: 1000, value: P,
      format: function (v) { return v.toLocaleString('en-US') + ' ج.م'; }, oninput: function (v) { P = v; draw(); }
    });
    // المعدل السنوي: من 1% لـ 20%
    api.ui.slider(api.panel, {
      label: { ar: 'المعدل السنوي r', en: 'Annual rate r' }, min: 1, max: 20, step: 1, value: 7,
      format: function (v) { return v + '%'; }, oninput: function (v) { r = v / 100; draw(); }
    });
    // عدد السنين: من 1 لـ 40
    api.ui.slider(api.panel, {
      label: { ar: 'عدد السنين t', en: 'Years t' }, min: 1, max: 40, step: 1, value: tMax,
      format: function (v) { return v + ' سنة'; }, oninput: function (v) { tMax = v; draw(); }
    });
    // عدد مرات التركيب في السنة: n = 1 / 12 / 365 (أو مستمر لاحقًا في الرسم)
    api.ui.segmented(api.panel, {
      label: { ar: 'مرات التركيب في السنة', en: 'Compounds per year' },
      value: 1,
      options: [
        { value: 1, label: { ar: 'سنوي', en: 'Yearly' } },
        { value: 12, label: { ar: 'شهري', en: 'Monthly' } },
        { value: 365, label: { ar: 'يومي', en: 'Daily' } }
      ],
      onchange: function (v) { perYear = v; draw(); }
    });

    // المبلغ بعد t سنة: A = P(1 + r/n)^(n·t)
    function A(t) { return P * Math.pow(1 + r / perYear, perYear * t); }
    // التركيب المستمر: A = P·e^(r·t) — الحد الأعلى لما n تروح للمالانهاية
    function Ac(t) { return P * Math.exp(r * t); }
    // الفايدة البسيطة: A = P(1 + r·t)
    function As(t) { return P * (1 + r * t); }

    function draw() {
      var ctx = st.ctx, w = st.w, h = st.h;
      ctx.clearRect(0, 0, w, h);
      var bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, '#050a14'); bg.addColorStop(1, '#03060c');
      ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);

      var gx0 = w * 0.14, gx1 = w * 0.94, gy0 = h * 0.84, gyT = h * 0.14;
      var yMax = Ac(tMax) * 1.05;
      // تحويل (سنة، مبلغ) لإحداثيات الشاشة
      function X(t) { return gx0 + (t / tMax) * (gx1 - gx0); }
      function Y(v) { return gy0 - (v / yMax) * (gy0 - gyT); }

      // المحاور
      ctx.strokeStyle = 'rgba(120,160,200,0.3)';
      ctx.beginPath(); ctx.moveTo(gx0, gy0); ctx.lineTo(gx1, gy0); ctx.moveTo(gx0, gy0); ctx.lineTo(gx0, gyT); ctx.stroke();

      // الفايدة البسيطة: خط مستقيم
      ctx.beginPath(); ctx.moveTo(X(0), Y(As(0))); ctx.lineTo(X(tMax), Y(As(tMax)));
      ctx.strokeStyle = 'rgba(160,185,215,0.55)'; ctx.lineWidth = 1.4; ctx.stroke();

      // الفايدة المركبة بالتركيب المختار
      ctx.beginPath();
      for (var t = 0; t <= tMax + 0.001; t += Math.max(0.05, tMax / 400)) {
        var px = X(t), py = Y(A(t));
        if (t === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.strokeStyle = '#f7b23f'; ctx.lineWidth = 2.4; ctx.stroke();

      // التركيب المستمر (متقطع) للمقارنة
      ctx.setLineDash([5, 5]);
      ctx.beginPath();
      for (var t2 = 0; t2 <= tMax + 0.001; t2 += Math.max(0.05, tMax / 400)) {
        var qx = X(t2), qy = Y(Ac(t2));
        if (t2 === 0) ctx.moveTo(qx, qy); else ctx.lineTo(qx, qy);
      }
      ctx.strokeStyle = 'rgba(55,214,194,0.75)'; ctx.lineWidth = 1.6; ctx.stroke();
      ctx.setLineDash([]);

      // وسم نهاية المنحنى المركب
      ctx.fillStyle = '#f7b23f';
      ctx.beginPath(); ctx.arc(X(tMax), Y(A(tMax)), 3.5, 0, Math.PI * 2); ctx.fill();

      // المفتاح
      ctx.font = '600 10.5px "Noto Kufi Arabic",system-ui,sans-serif';
      ctx.textAlign = 'left';
      ctx.fillStyle = 'rgba(247,178,63,0.95)';
      ctx.fillText(api.t('مركبة', 'compound'), gx0 + 6, gyT + 2);
      ctx.fillStyle = 'rgba(55,214,194,0.9)';
      ctx.fillText(api.t('مستمرة', 'continuous'), gx0 + 6, gyT + 16);
      ctx.fillStyle = 'rgba(160,185,215,0.75)';
      ctx.fillText(api.t('بسيطة', 'simple'), gx0 + 6, gyT + 30);

      ctx.fillStyle = 'rgba(150,175,205,0.8)';
      ctx.fillText(api.t('الزمن (سنة)', 'time (years)'), gx1 - 84, gy0 + 24);

      mA.set(Math.round(A(tMax)).toLocaleString('en-US'));
      // زمن التضاعف بالتركيب السنوي: ln2 / ln(1+r)
      mD.set((Math.LN2 / Math.log(1 + r)).toFixed(1));
      // المعدل الفعلي السنوي: (1 + r/n)^n − 1
      mE.set(((Math.pow(1 + r / perYear, perYear) - 1) * 100).toFixed(2));
    }

    api.setTakeaway(api.t(
      '<b>الخلاصة:</b> الفايدة المركبة بتضاعف المبلغ بعدد ثابت من السنين مهما كان المبلغ، وقاعدة 72 بتقربلك الرقم: 72 ÷ المعدل = سنين التضاعف.',
      '<b>Takeaway:</b> Compound interest doubles a sum in a fixed number of years whatever the sum is, and the rule of 72 gets you there: 72 divided by the rate gives the doubling time.'));

    api.anim(function () { draw(); });
    draw();
  }
});
