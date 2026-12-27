LAB.define({
  id: 'normal', num: 52,
  category: 'maths',
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M3 20h18"/><path d="M4 20c4 0 4-14 8-14s4 14 8 14"/></svg>',
  title: { ar: 'المنحنى الجرسي: المسافة عن المتوسط بالسنيتمرات', en: 'The bell curve: distance from the mean in sigmas' },
  subtitle: { ar: 'التوزيع الطبيعي و z', en: 'Normal distribution and z-scores' },
  card: { ar: 'أي قيمة بتتحوّل لرقم واحد z = (x − μ)/σ. الـ z بيقولك القيمة دي بعيدة قد إيه عن المتوسط بوحدات الانحراف.', en: 'Any value collapses into one number, z = (x − μ)/σ. It says how far the value sits from the mean in standard deviations.' },
  fact: {
    ar: 'التوزيع الطبيعي: كثافة الاحتمال = (1/(σ√(2π)))·e^(−(x−μ)²/(2σ²)). القاعدة: 68.3% من القيم داخل ±1σ، و95.4% داخل ±2σ، و99.7% داخل ±3σ. z = 1.96 بيقطع 2.5% في الذيل (ولذلك فاصل الثقة 95% هو ±1.96σ). z = 2 يعني أعلى من 97.7% من الناس. طول الرجال البالغين في مصر تقريبًا μ = 170 سم وσ = 7 سم، فطول 184 سم هو z = 2.',
    en: 'The normal density is (1/(σ√(2π)))·e^(−(x−μ)²/(2σ²)). The rule: 68.3% of values lie within ±1σ, 95.4% within ±2σ and 99.7% within ±3σ. z = 1.96 cuts off 2.5% in the tail, which is why a 95% interval is ±1.96σ. z = 2 sits above 97.7% of people. Adult men in Egypt average about 170 cm with σ = 7 cm, so 184 cm is z = 2.'
  },
  tryThis: {
    ar: '<b>جرّب:</b> حرّك x لحد ما z يبقى 1.96 — شوف النسبة اللي فوقه بتبقى 2.5% بالظبط.',
    en: '<b>Try this:</b> slide x until z reads 1.96 and watch the share above it settle at exactly 2.5%.'
  },
  schematic: false,
  source: { label: 'Normal distribution — 68–95–99.7 rule; z = (x − μ)/σ', url: 'https://en.wikipedia.org/wiki/Normal_distribution' },

  init: function (api) {
    var st = api.stage({ ratio: 0.5 });
    var mu = 50, sd = 10, x = 65;

    var mZ = api.metric({ label: { ar: 'القيمة z', en: 'z-score' } });
    var mP = api.metric({ label: { ar: 'النسبة تحت x', en: 'Below x' }, unit: '%' });
    var mT = api.metric({ label: { ar: 'النسبة فوق x', en: 'Above x' }, unit: '%' });

    api.ui.slider(api.panel, {
      label: { ar: 'المتوسط μ', en: 'Mean μ' }, min: 0, max: 100, step: 1, value: mu,
      format: function (v) { return String(v); }, oninput: function (v) { mu = v; draw(); }
    });
    api.ui.slider(api.panel, {
      label: { ar: 'الانحراف المعياري σ', en: 'Standard deviation σ' }, min: 2, max: 25, step: 1, value: sd,
      format: function (v) { return String(v); }, oninput: function (v) { sd = v; draw(); }
    });
    api.ui.slider(api.panel, {
      label: { ar: 'القيمة x', en: 'Value x' }, min: 0, max: 100, step: 1, value: x,
      format: function (v) { return String(v); }, oninput: function (v) { x = v; draw(); }
    });

    // الدالة التراكمية للتوزيع الطبيعي القياسي Φ(z).
    // تقريب Abramowitz–Stegun 26.2.17 بخطأ أقل من 7.5×10⁻⁸.
    function Phi(z) {
      var t = 1 / (1 + 0.2316419 * Math.abs(z));
      var d = 0.3989422804014327 * Math.exp(-z * z / 2);
      var p = d * t * (0.319381530 + t * (-0.356563782 + t * (1.781477937 + t * (-1.821255978 + t * 1.330274429))));
      return z >= 0 ? 1 - p : p;
    }
    // كثافة التوزيع الطبيعي عند x
    function pdf(v) { return Math.exp(-Math.pow(v - mu, 2) / (2 * sd * sd)) / (sd * Math.sqrt(2 * Math.PI)); }

    function draw() {
      var ctx = st.ctx, w = st.w, h = st.h;
      ctx.clearRect(0, 0, w, h);
      var bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, '#050a14'); bg.addColorStop(1, '#03060c');
      ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);

      var gx0 = w * 0.08, gx1 = w * 0.96, gy0 = h * 0.84, gyT = h * 0.16;
      var lo = mu - 4 * sd, hi = mu + 4 * sd;
      var yMax = pdf(mu) * 1.12;
      function X(v) { return gx0 + ((v - lo) / (hi - lo)) * (gx1 - gx0); }
      function Y(d) { return gy0 - (d / yMax) * (gy0 - gyT); }

      ctx.strokeStyle = 'rgba(120,160,200,0.3)';
      ctx.beginPath(); ctx.moveTo(gx0, gy0); ctx.lineTo(gx1, gy0); ctx.stroke();

      // المنطقة تحت المنحنى حتى x (احتمال أن القيمة أقل من x)
      ctx.beginPath();
      ctx.moveTo(X(lo), gy0);
      for (var v = lo; v <= x; v += (hi - lo) / 500) ctx.lineTo(X(v), Y(pdf(v)));
      ctx.lineTo(X(x), gy0);
      ctx.closePath();
      ctx.fillStyle = 'rgba(247,178,63,0.22)'; ctx.fill();

      // المنحنى
      ctx.beginPath();
      for (var v2 = lo; v2 <= hi; v2 += (hi - lo) / 500) {
        var px = X(v2), py = Y(pdf(v2));
        if (v2 === lo) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.strokeStyle = '#37d6c2'; ctx.lineWidth = 2.2; ctx.stroke();

      // خط x
      ctx.setLineDash([4, 4]);
      ctx.beginPath(); ctx.moveTo(X(x), gy0); ctx.lineTo(X(x), Y(pdf(x)));
      ctx.strokeStyle = 'rgba(247,178,63,0.9)'; ctx.lineWidth = 1.4; ctx.stroke();
      ctx.setLineDash([]);

      // خطوط σ تحت المحور
      ctx.font = '600 10px "Noto Kufi Arabic",system-ui,sans-serif';
      ctx.textAlign = 'center';
      for (var k = -3; k <= 3; k++) {
        var sx = X(mu + k * sd);
        ctx.strokeStyle = 'rgba(120,160,200,0.35)';
        ctx.beginPath(); ctx.moveTo(sx, gy0); ctx.lineTo(sx, gy0 + 4); ctx.stroke();
        ctx.fillStyle = 'rgba(150,175,205,0.8)';
        ctx.fillText((k === 0 ? 'μ' : (k > 0 ? '+' + k + 'σ' : k + 'σ')), sx, gy0 + 17);
      }

      var z = (x - mu) / sd;
      ctx.textAlign = 'left';
      ctx.fillStyle = '#f7b23f';
      ctx.fillText('x = ' + x, X(x) + 5, gyT + 4);

      mZ.set(z.toFixed(2));
      mP.set((Phi(z) * 100).toFixed(1));
      mT.set(((1 - Phi(z)) * 100).toFixed(1));
    }

    api.setTakeaway(api.t(
      '<b>الخلاصة:</b> σ بيحوّل أي قيمة لـ z، والـ z بيعطيك موقعها في التوزيع مباشرة: z = 1.96 يعني 2.5% بس فوقها.',
      '<b>Takeaway:</b> Dividing by σ turns any value into z, and z places it in the distribution directly: z = 1.96 leaves just 2.5% above it.'));

    api.anim(function () { draw(); });
    draw();
  }
});
