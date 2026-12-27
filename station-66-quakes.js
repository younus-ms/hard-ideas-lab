LAB.define({
  id: 'quakes', num: 66,
  category: 'earth',
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M2 14h4l2-6 3 12 3-9 2 3h6"/></svg>',
  title: { ar: 'الزلازل: الطاقة المتراكمة بتطلع فجأة', en: 'Earthquakes: stored energy lets go at once' },
  subtitle: { ar: 'الصفائح والزلازل', en: 'Plate tectonics and earthquakes' },
  card: { ar: 'الصفيحتان بتتحركا سنتيمترات كل سنة، والصخر بيخزّن الإزاحة. لما يبقى الإجهاد أكبر من قدرة الصخر، بيفلت في ثواني.', en: 'Two plates slide a few centimetres a year and the rock stores the slip. When stress beats strength it lets go in seconds.' },
  fact: {
    ar: 'العزم الزلزالي M₀ = μ · A · D، حيث μ معامل القص للصخر ≈ 30 جيجاباسكال، A مساحة الصدع، D الإزاحة المتراكمة. العزم بيتحوّل لمقياس العزم Mw = (2/3)·(log₁₀M₀ − 9.1). مثال: صدع 100 كم × 15 كم وإزاحة 3 متر ← M₀ = 3×10¹⁰ × 1.5×10⁹ × 3 = 1.35×10²⁰ نيوتن·متر ← Mw ≈ 7.3. سرعة صفيحة سان أندرياس حوالي 34 مم/سنة، فـ 3 متر إزاحة = 88 سنة تراكم. كل درجة في Mw = ×31.6 في الطاقة؛ زلزال 7 بيطلع طاقة أكبر من قنبلة هيروشيما بحوالي 30 مرة.',
    en: 'Seismic moment is M₀ = μ·A·D with μ the rock\u2019s shear modulus (about 30 GPa), A the fault area and D the accumulated slip. Moment becomes magnitude as Mw = (2/3)(log₁₀M₀ − 9.1). Example: a 100 km by 15 km fault with 3 m of slip gives M₀ = 3×10¹⁰ × 1.5×10⁹ × 3 = 1.35×10²⁰ N·m, so Mw ≈ 7.3. The San Andreas moves about 34 mm a year, so 3 m of slip is 88 years of accumulation. Each magnitude step is ×31.6 in energy; a 7 releases roughly 30 times the energy of the Hiroshima bomb.'
  },
  tryThis: {
    ar: '<b>جرّب:</b> زوّد السنين لحد ما الإزاحة تبقى 3 متر — شوف القوة بتطلع 7.3، وبعدها ضاعف السنين وشوف الطاقة بتتضاعف قد إيه.',
    en: '<b>Try this:</b> raise the years until slip reaches 3 m and read magnitude 7.3, then double the years and see how far the energy climbs.'
  },
  schematic: true,
  source: { label: 'Seismic moment — M₀ = μAD, Mw = ⅔(log₁₀M₀ − 9.1)', url: 'https://en.wikipedia.org/wiki/Seismic_moment' },

  init: function (api) {
    var st = api.stage({ ratio: 0.46 });
    var speed = 34, years = 88; // مم/سنة، سنين
    var MU = 3e10;        // معامل القص (باسكال)
    var AREA = 1.5e9;     // مساحة الصدع 100 كم × 15 كم بالمتر المربع

    var mSlip = api.metric({ label: { ar: 'الإزاحة المتراكمة', en: 'Accumulated slip' }, unit: 'متر' });
    var mMw = api.metric({ label: { ar: 'القوة المتوقعة Mw', en: 'Expected magnitude Mw' } });
    var mE = api.metric({ label: { ar: 'الطاقة', en: 'Energy' }, unit: 'جول' });

    api.ui.slider(api.panel, {
      label: { ar: 'سرعة الصفيحة', en: 'Plate speed' }, min: 5, max: 100, step: 1, value: speed,
      format: function (v) { return v + ' مم/سنة'; }, oninput: function (v) { speed = v; draw(); }
    });
    api.ui.slider(api.panel, {
      label: { ar: 'سنين التراكم', en: 'Years of build-up' }, min: 5, max: 400, step: 1, value: years,
      format: function (v) { return v + ' سنة'; }, oninput: function (v) { years = v; draw(); }
    });

    // الإزاحة بالمتر = السرعة (مم/سنة) × السنين ÷ 1000
    function slip() { return speed * years / 1000; }
    // العزم الزلزالي M₀ = μ·A·D
    function moment() { return MU * AREA * slip(); }
    // القوة من العزم: Mw = (2/3)(log10 M0 − 9.1)
    function mw() { return (2 / 3) * (Math.log10(moment()) - 9.1); }
    // طاقة تقريبية بالمقياس القديم (Gutenberg–Richter): log10 E = 1.5Mw + 4.8
    function energy() { return Math.pow(10, 1.5 * mw() + 4.8); }

    function draw() {
      var ctx = st.ctx, w = st.w, h = st.h;
      ctx.clearRect(0, 0, w, h);
      var bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, '#050a14'); bg.addColorStop(1, '#03060c');
      ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);

      // مقطع الصفيحتين: كتلتان بتتحركا في اتجاهين متعاكسين
      var midY = h * 0.44, thick = h * 0.18;
      ctx.fillStyle = 'rgba(120,150,185,0.20)';
      ctx.fillRect(w * 0.06, midY - thick, w * 0.88, thick);
      ctx.fillStyle = 'rgba(120,150,185,0.12)';
      ctx.fillRect(w * 0.06, midY, w * 0.88, thick);

      // خط الصدع
      ctx.strokeStyle = 'rgba(239,100,114,0.75)';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(w * 0.06, midY); ctx.lineTo(w * 0.94, midY); ctx.stroke();

      // أسهم الحركة: كل صفيحة في اتجاه
      var off = Math.min(w * 0.10, slip() * w * 0.02);
      ctx.strokeStyle = '#37d6c2';
      ctx.fillStyle = '#37d6c2';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(w * 0.30, midY - thick * 0.55); ctx.lineTo(w * 0.30 + off, midY - thick * 0.55); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(w * 0.70, midY + thick * 0.55); ctx.lineTo(w * 0.70 - off, midY + thick * 0.55); ctx.stroke();

      // مؤشر الإزاحة مقابل حد الفلتان (3 متر)
      var bx0 = w * 0.12, bx1 = w * 0.88, by = h * 0.80, bh = h * 0.09;
      ctx.fillStyle = 'rgba(120,150,185,0.15)';
      ctx.fillRect(bx0, by, bx1 - bx0, bh);
      var frac = Math.min(1, slip() / 6);
      ctx.fillStyle = slip() >= 3 ? 'rgba(239,100,114,0.8)' : 'rgba(247,178,63,0.7)';
      ctx.fillRect(bx0, by, (bx1 - bx0) * frac, bh);
      // خط حد الفلتان عند 3 متر
      var tx = bx0 + (bx1 - bx0) * 0.5;
      ctx.strokeStyle = '#ef6472';
      ctx.setLineDash([4, 4]);
      ctx.beginPath(); ctx.moveTo(tx, by - 6); ctx.lineTo(tx, by + bh + 6); ctx.stroke();
      ctx.setLineDash([]);

      ctx.font = '600 10.5px "Noto Kufi Arabic",system-ui,sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = 'rgba(239,100,114,0.9)';
      ctx.fillText(api.t('حد الفلتان: 3 متر', 'release threshold: 3 m'), tx, by - 12);
      ctx.fillStyle = 'rgba(160,185,215,0.75)';
      ctx.fillText(api.t('الإزاحة المتراكمة', 'accumulated slip'), w * 0.5, by + bh + 20);

      mSlip.set(slip().toFixed(2));
      mMw.set(mw().toFixed(1));
      var e = energy();
      mE.set(e >= 1e15 ? (e / 1e15).toFixed(1) + '×10¹⁵' : (e / 1e12).toFixed(1) + '×10¹²');
    }

    api.setTakeaway(api.t(
      '<b>الخلاصة:</b> الزلزال مش بيتكوّن في لحظة: سنين من حركة سنتيمترات بتتراكم، وبعدها بتفلت كلها في ثواني — عشان كده القوة بتزيد بسرعة رهيبة.',
      '<b>Takeaway:</b> An earthquake is not built in a moment: years of centimetre drift pile up, then let go in seconds, which is why the magnitude climbs so fast.'));

    api.anim(function () { draw(); });
    draw();
  }
});
