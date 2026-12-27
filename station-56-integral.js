LAB.define({
  id: 'integral', num: 56,
  category: 'maths',
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M3 20h18"/><path d="M6 20V8h4v12M10 20V6h4v14M14 20V11h4v9"/></svg>',
  title: { ar: 'التكامل هو مساحة تحت المنحنى', en: 'The integral is an area under the curve' },
  subtitle: { ar: 'التكامل', en: 'Integrals' },
  card: { ar: 'قسّم المساحة لمستطيلات واجمعها؛ كل ما المستطيلات تبقى أرفع، المجموع بيقرب من المساحة الحقيقية.', en: 'Chop the area into rectangles and add them up. The thinner they get, the closer the sum comes to the true area.' },
  fact: {
    ar: 'التكامل المحدود ∫ₐᵇ f(x) dx هو نهاية مجموع مساحات المستطيلات لما عرضها يروح للصفر. مثال محسوب بدقة: ∫₀¹ x² dx = 1/3 = 0.3333. ∫₀^π sin x dx = 2 بالظبط. ∫₀³ e^(−x) dx = 1 − e^(−3) = 0.9502. قاعدة المنتصف اللي مستخدمة هنا خطأها بيقل بمقدار 1/n²، فمضاعفة عدد الشرائح بتقلل الخطأ أربع مرات. التكامل والمشتقة عمليتان عكسيتان (نظرية calculus الأساسية): مساحة تحت منحنى السرعة = المسافة المقطوعة.',
    en: 'The definite integral ∫ₐᵇ f(x) dx is the limit of the summed rectangle areas as their width goes to zero. Worked examples: ∫₀¹ x² dx = 1/3 = 0.3333; ∫₀^π sin x dx = 2 exactly; ∫₀³ e^(−x) dx = 1 − e^(−3) = 0.9502. The midpoint rule used here has an error falling like 1/n², so doubling the strips cuts the error fourfold. Integration and differentiation are inverse operations (the fundamental theorem): the area under a speed curve is the distance travelled.'
  },
  tryThis: {
    ar: '<b>جرّب:</b> خلّي الدالة x² والحدود 0 و1، وزوّد عدد الشرائح من 4 لـ 50 — المجموع بيقرب من 0.3333.',
    en: '<b>Try this:</b> keep x² on 0 to 1 and raise the strip count from 4 to 50. The sum closes in on 0.3333.'
  },
  schematic: false,
  source: { label: 'Integral — Riemann sums; ∫₀¹ x² dx = 1/3', url: 'https://en.wikipedia.org/wiki/Integral' },

  init: function (api) {
    var st = api.stage({ ratio: 0.5 });
    var which = 'sq', a = 0, b = 1, n = 8;

    var mE = api.metric({ label: { ar: 'المساحة الحقيقية', en: 'True area' } });
    var mR = api.metric({ label: { ar: 'مجموع المستطيلات', en: 'Rectangle sum' } });
    var mErr = api.metric({ label: { ar: 'الخطأ', en: 'Error' }, unit: '%' });

    // كل دالة: f، مجالها، وتكاملها المحدود محسوبًا تحليليًا
    var FNS = {
      sq: {
        f: function (v) { return v * v; }, lo: 0, hi: 1,
        exact: function (x0, x1) { return (x1 * x1 * x1 - x0 * x0 * x0) / 3; }
      },
      sin: {
        f: function (v) { return Math.sin(v); }, lo: 0, hi: Math.PI,
        exact: function (x0, x1) { return -Math.cos(x1) + Math.cos(x0); }
      },
      exp: {
        f: function (v) { return Math.exp(-v); }, lo: 0, hi: 3,
        exact: function (x0, x1) { return -Math.exp(-x1) + Math.exp(-x0); }
      }
    };

    api.ui.segmented(api.panel, {
      label: { ar: 'الدالة', en: 'Function' },
      value: 'sq',
      options: [
        { value: 'sq', label: { ar: 'x²', en: 'x²' } },
        { value: 'sin', label: { ar: 'sin x', en: 'sin x' } },
        { value: 'exp', label: { ar: 'e⁻ˣ', en: 'e⁻ˣ' } }
      ],
      onchange: function (v) { which = v; a = FNS[v].lo; b = FNS[v].hi; draw(); }
    });
    api.ui.slider(api.panel, {
      label: { ar: 'الحد الأدنى a', en: 'Lower limit a' }, min: 0, max: 3, step: 0.1, value: a,
      format: function (v) { return v.toFixed(1); }, oninput: function (v) { a = Math.min(v, b - 0.1); draw(); }
    });
    api.ui.slider(api.panel, {
      label: { ar: 'الحد الأعلى b', en: 'Upper limit b' }, min: 0.1, max: 3, step: 0.1, value: b,
      format: function (v) { return v.toFixed(1); }, oninput: function (v) { b = Math.max(v, a + 0.1); draw(); }
    });
    // عدد الشرائح: من 1 لـ 60 — كل ما زاد، المجموع قرّب من التكامل
    api.ui.slider(api.panel, {
      label: { ar: 'عدد الشرائح n', en: 'Strips n' }, min: 1, max: 60, step: 1, value: n,
      format: function (v) { return String(v); }, oninput: function (v) { n = v; draw(); }
    });

    function draw() {
      var ctx = st.ctx, w = st.w, hh = st.h;
      var fn = FNS[which];
      ctx.clearRect(0, 0, w, hh);
      var bg = ctx.createLinearGradient(0, 0, 0, hh);
      bg.addColorStop(0, '#050a14'); bg.addColorStop(1, '#03060c');
      ctx.fillStyle = bg; ctx.fillRect(0, 0, w, hh);

      var gx0 = w * 0.10, gx1 = w * 0.95, gy0 = hh * 0.80, gyT = hh * 0.14;
      var lo = fn.lo, hi = fn.hi;
      var yMax = 0;
      for (var s = lo; s <= hi; s += (hi - lo) / 200) yMax = Math.max(yMax, fn.f(s));
      yMax *= 1.15;
      function X(v) { return gx0 + ((v - lo) / (hi - lo)) * (gx1 - gx0); }
      function Y(v) { return gy0 - (v / yMax) * (gy0 - gyT); }

      ctx.strokeStyle = 'rgba(120,160,200,0.3)';
      ctx.beginPath(); ctx.moveTo(gx0, gy0); ctx.lineTo(gx1, gy0); ctx.moveTo(gx0, gy0); ctx.lineTo(gx0, gyT); ctx.stroke();

      // المستطيلات: ارتفاعها = f عند منتصف الشريحة (قاعدة المنتصف)
      var dx = (b - a) / n;
      var sum = 0;
      for (var i = 0; i < n; i++) {
        var x0 = a + i * dx, xm = x0 + dx / 2;
        var fv = fn.f(xm);
        sum += fv * dx;
        var rx = X(x0), rw = X(x0 + dx) - rx;
        var ry = Y(fv);
        ctx.fillStyle = 'rgba(247,178,63,0.20)';
        ctx.fillRect(rx, ry, Math.max(0.5, rw - 0.6), gy0 - ry);
        ctx.strokeStyle = 'rgba(247,178,63,0.55)';
        ctx.lineWidth = 1;
        ctx.strokeRect(rx, ry, Math.max(0.5, rw - 0.6), gy0 - ry);
      }

      // المنحنى فوق المستطيلات
      ctx.beginPath();
      for (var t = lo; t <= hi; t += (hi - lo) / 400) {
        var px = X(t), py = Y(fn.f(t));
        if (t === lo) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.strokeStyle = '#37d6c2'; ctx.lineWidth = 2.2; ctx.stroke();

      // حدود التكامل
      ctx.strokeStyle = 'rgba(239,100,114,0.8)';
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(X(a), gy0); ctx.lineTo(X(a), Y(fn.f(a)));
      ctx.moveTo(X(b), gy0); ctx.lineTo(X(b), Y(fn.f(b)));
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.font = '600 10.5px "Noto Kufi Arabic",system-ui,sans-serif';
      ctx.textAlign = 'left';
      ctx.fillStyle = '#f7b23f';
      ctx.fillText(api.t('المستطيلات: ' + n, 'strips: ' + n), gx0 + 6, gyT + 2);

      var exact = fn.exact(a, b);
      mE.set(exact.toFixed(4));
      mR.set(sum.toFixed(4));
      mErr.set(exact !== 0 ? (Math.abs(sum - exact) / Math.abs(exact) * 100).toFixed(2) : '0');
    }

    api.setTakeaway(api.t(
      '<b>الخلاصة:</b> المساحة تحت المنحنى = مجموع مستطيلات رفيعة في النهاية. زوّد الشرائح والخطأ بيروح — التكامل نهاية، مش تقريب.',
      '<b>Takeaway:</b> The area under a curve is the sum of thin rectangles taken to the limit. Add strips and the error vanishes; an integral is a limit, not an approximation.'));

    api.anim(function () { draw(); });
    draw();
  }
});
