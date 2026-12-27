LAB.define({
  id: 'float', num: 72,
  category: 'computing',
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M4 8h16M4 16h16"/><circle cx="9" cy="8" r="2"/><circle cx="15" cy="16" r="2"/></svg>',
  title: { ar: 'ليه 0.1 + 0.2 مش 0.3', en: 'Why 0.1 + 0.2 is not 0.3' },
  subtitle: { ar: 'خطأ الفاصلة العائمة', en: 'Floating point error' },
  card: { ar: 'الأرقام العشرية مش كلها بتتخزن بدقة في الثنائي، فالجمع بيجمع الأخطاء الصغيرة — والخطأ بيكبر مع كل عملية.', en: 'Most decimal fractions have no exact binary form, so each addition carries a tiny error, and the error grows with every step.' },
  fact: {
    ar: 'العدد 0.1 في الثنائي كسر دوري لا ينتهي (0.0001100110011...)، فالمتغير بيخزّن أقرب رقم ممكن. في double (64 بت) 0.1 + 0.2 = 0.30000000000000004 لأن الخطأ في آخر بتة. جمع 0.1 عشرة مرات بيدي 0.9999999999999999 مش 1. الفرق بيتراكم خطيًا تقريبًا مع عدد العمليات، وأحيانًا بيكبر أكتر لما الأرقام تختلف في المقدار كثير (طرح رقمين متقاربين بيدمّر الدقة). الحل العملي: للحسابات المالية استخدم أعداد صحيحة (قروش بدل جنيهات) أو مكتبة عشرية، ومتقارنش float بـ ==.',
    en: 'The decimal 0.1 is a repeating fraction in binary (0.0001100110011...), so a variable stores the nearest representable value. In a 64-bit double, 0.1 + 0.2 gives 0.30000000000000004 because of the last-bit error. Adding 0.1 ten times gives 0.9999999999999999, not 1. The error grows roughly linearly with the number of operations and can blow up when magnitudes differ, since subtracting two nearly equal numbers destroys precision. The practical fix: use integers for money (piastres instead of pounds) or a decimal library, and never compare floats with ==.'
  },
  tryThis: {
    ar: '<b>جرّب:</b> بدّل بين float64 وfloat32 وشوف الخطأ بيتضاعف ملايين المرات — نفس الكود، دقة أقل.',
    en: '<b>Try this:</b> switch between float64 and float32 and watch the error multiply; the same code with less precision.'
  },
  schematic: false,
  source: { label: 'IEEE 754 double precision — 0.1 + 0.2 = 0.30000000000000004', url: 'https://en.wikipedia.org/wiki/Floating-point_arithmetic' },

  init: function (api) {
    var st = api.stage({ ratio: 0.46 });
    var steps = 100, single = false;

    var mSum = api.metric({ label: { ar: 'الناتج', en: 'Result' } });
    var mErr = api.metric({ label: { ar: 'الخطأ', en: 'Error' } });
    var mOne = api.metric({ label: { ar: '0.1 + 0.2', en: '0.1 + 0.2' } });

    // عدد مرات جمع 0.1
    api.ui.slider(api.panel, {
      label: { ar: 'عدد مرات جمع 0.1', en: 'Times we add 0.1' }, min: 1, max: 1000, step: 1, value: steps,
      format: function (v) { return String(v); }, oninput: function (v) { steps = v; draw(); }
    });
    api.ui.toggle(api.panel, {
      label: { ar: 'الدقة', en: 'Precision' }, value: false,
      onLabel: { ar: 'float32', en: 'float32' }, offLabel: { ar: 'float64', en: 'float64' },
      onchange: function (v) { single = v; draw(); }
    });

    // جمع 0.1 بعدد خطوات، مع تقريب كل خطوة لدقة float32 لو مختار
    function accumulate(n) {
      var s = 0;
      for (var i = 0; i < n; i++) {
        s = s + 0.1;
        if (single) s = Math.fround(s);
      }
      return s;
    }

    function draw() {
      var ctx = st.ctx, w = st.w, h = st.h;
      ctx.clearRect(0, 0, w, h);
      var bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, '#050a14'); bg.addColorStop(1, '#03060c');
      ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);

      // منحنى الخطأ: |المجموع − العدد الصحيح| على محور خطي.
      // المحور الرأسي متطبع بأكبر خطأ في المدى الحالي، لأن الخطأ في
      // float32 (≈10⁻⁵) أكبر بمليارات المرات من float64 (≈10⁻¹⁶).
      var gx0 = w * 0.14, gx1 = w * 0.95, gy0 = h * 0.80, gyT = h * 0.22;
      var pts = [], maxErr = 0;
      var stride = Math.max(1, Math.floor(steps / 240));
      for (var n = 1; n <= steps; n += stride) {
        var e = Math.abs(accumulate(n) - n / 10);
        if (e > maxErr) maxErr = e;
        pts.push([n, e]);
      }
      // نضمن إن آخر نقطة هي عدد العمليات المختار بالظبط
      var eLast = Math.abs(accumulate(steps) - steps / 10);
      if (eLast > maxErr) maxErr = eLast;
      if (!pts.length || pts[pts.length - 1][0] !== steps) pts.push([steps, eLast]);
      if (maxErr <= 0) maxErr = 1e-17;
      function X(n) { return gx0 + (n / steps) * (gx1 - gx0); }
      function Y(e) { return gy0 - (e / maxErr) * (gy0 - gyT); }

      // المحاور: خط سفلي (صفر) وخط رأسي (الخطأ)
      ctx.strokeStyle = 'rgba(120,160,200,0.3)';
      ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(gx0, gy0); ctx.lineTo(gx1, gy0); ctx.moveTo(gx0, gy0); ctx.lineTo(gx0, gyT); ctx.stroke();

      // مساحة ملوّنة تحت المنحنى + المنحنى نفسه
      ctx.beginPath(); ctx.moveTo(X(pts[0][0]), gy0);
      for (var i = 0; i < pts.length; i++) ctx.lineTo(X(pts[i][0]), Y(pts[i][1]));
      ctx.lineTo(X(pts[pts.length - 1][0]), gy0); ctx.closePath();
      var area = ctx.createLinearGradient(0, gyT, 0, gy0);
      area.addColorStop(0, 'rgba(239,100,114,0.30)'); area.addColorStop(1, 'rgba(239,100,114,0.02)');
      ctx.fillStyle = area; ctx.fill();

      ctx.beginPath();
      for (var j = 0; j < pts.length; j++) {
        var px = X(pts[j][0]), py = Y(pts[j][1]);
        if (j === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.strokeStyle = '#ef6472'; ctx.lineWidth = 2.2; ctx.lineJoin = 'round'; ctx.stroke();

      // نقط على كل قياس، عشان النقط اللي خطأها صفر تبان على المحور
      // بدل ما الخط ينزل لها ويطلع تاني في شكل مضلّل.
      if (pts.length <= 220) {
        ctx.fillStyle = '#ef6472';
        for (var k = 0; k < pts.length; k++) {
          ctx.beginPath(); ctx.arc(X(pts[k][0]), Y(pts[k][1]), 1.8, 0, Math.PI * 2); ctx.fill();
        }
      }

      ctx.font = '600 10.5px "Noto Kufi Arabic",system-ui,sans-serif';
      ctx.textAlign = 'left';
      ctx.fillStyle = 'rgba(160,185,215,0.75)';
      ctx.fillText(api.t('الخطأ المطلق', 'absolute error'), gx0 + 6, gyT - 4);
      ctx.textAlign = 'right';
      ctx.fillStyle = 'rgba(239,100,114,0.9)';
      ctx.fillText(maxErr.toExponential(1), gx1, gyT - 4);
      ctx.fillStyle = 'rgba(160,185,215,0.6)';
      ctx.fillText('0', gx0 - 8, gy0 + 4);
      ctx.textAlign = 'left';
      ctx.fillStyle = 'rgba(160,185,215,0.75)';
      ctx.fillText(api.t('عدد العمليات: 1 ← ' + steps, 'operations: 1 to ' + steps), gx0 + 6, gy0 + 18);
      ctx.fillStyle = 'rgba(160,185,215,0.55)';
      ctx.fillText(api.t('النقط اللي بتنزل للصفر = مجموع طابق العدد الصحيح بالظبط',
                         'points that touch zero: that sum matched the exact value'), gx0 + 6, gy0 + 34);

      var sum = accumulate(steps);
      var exact = steps / 10;
      mSum.set(sum.toPrecision(17).replace(/(\.\d*?)0+$/, '$1').replace(/\.$/, ''));
      mErr.set(Math.abs(sum - exact).toExponential(2));
      mOne.set(String(0.1 + 0.2));
    }

    api.setTakeaway(api.t(
      '<b>الخلاصة:</b> 0.1 مالوش تمثيل ثنائي دقيق، فالخطأ بيدخل من أول عملية وبيكبر مع كل جمع. للفلوس استخدم أعداد صحيحة أو حساب عشري.',
      '<b>Takeaway:</b> 0.1 has no exact binary form, so the error enters on the first operation and grows with each addition. For money, use integers or decimal arithmetic.'));

    api.anim(function () { draw(); });
    draw();
  }
});
