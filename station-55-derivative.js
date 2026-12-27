LAB.define({
  id: 'derivative', num: 55,
  category: 'maths',
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M3 20h18"/><path d="M4 16c4 0 6-8 10-8"/><path d="M11 20l8-12" opacity=".7"/></svg>',
  title: { ar: 'المشتقة هي ميل الخط المماس', en: 'The derivative is the slope of the tangent' },
  subtitle: { ar: 'المشتقة', en: 'Derivatives' },
  card: { ar: 'المشتقة مش عملية سحرية: هي ميل القاطع بين نقطتين، ولما المسافة بينهم تقرب من الصفر بيبقى ميل المماس.', en: 'A derivative is no magic: it is the slope between two points, and as the gap shrinks to zero that slope becomes the tangent\u2019s.' },
  fact: {
    ar: 'التعريف: f′(x) = lim(h→0) [f(x+h) − f(x)] / h. الميل الناتج بيقول معدل التغير عند النقطة: x² مشتقها 2x، فميلها عند 3 هو 6؛ sin x مشتقها cos x؛ e^x مشتقها نفسها. الفرق بين الميل الحقيقي وميل القاطع بيصغر تقريبًا بمقدار h، فلو h = 0.1 الفرق في حدود 0.1 — وده معنى إن المشتقة نهاية. في الفيزياء: السرعة هي مشتقة الموضع، والتسارع مشتقة السرعة.',
    en: 'The definition is f\u2032(x) = lim(h\u21920) [f(x+h) \u2212 f(x)] / h. The slope gives the rate of change at the point: x\u00b2 has derivative 2x, so its slope at 3 is 6; sin x has cos x; e\u02e3 is its own derivative. The gap between the true slope and the secant shrinks roughly like h, so at h = 0.1 the error is about 0.1, which is what the limit means. In physics, velocity is the derivative of position and acceleration the derivative of velocity.'
  },
  tryThis: {
    ar: '<b>جرّب:</b> اختار x² وحطّ x = 3، ثم صغّر h من 1 لـ 0.01 — ميل القاطع بيمشي ناحية 6.',
    en: '<b>Try this:</b> pick x\u00b2 at x = 3 and shrink h from 1 to 0.01. The secant slope walks toward 6.'
  },
  schematic: false,
  source: { label: 'Derivative — f\u2032(x) = lim [f(x+h) − f(x)]/h', url: 'https://en.wikipedia.org/wiki/Derivative' },

  init: function (api) {
    var st = api.stage({ ratio: 0.5 });
    var which = 'sq', x = 1.5, h = 0.5;

    var mF = api.metric({ label: { ar: 'قيمة f(x)', en: 'f(x)' } });
    var mD = api.metric({ label: { ar: 'الميل الحقيقي f′(x)', en: 'True slope f′(x)' } });
    var mS = api.metric({ label: { ar: 'ميل القاطع', en: 'Secant slope' } });

    // كل دالة: f نفسها، مشتقتها الحقيقية، ومدى الرسم
    var FNS = {
      sq: { f: function (v) { return v * v; }, d: function (v) { return 2 * v; }, lo: -3, hi: 3, name: 'x²' },
      sin: { f: function (v) { return Math.sin(v); }, d: function (v) { return Math.cos(v); }, lo: -Math.PI, hi: Math.PI, name: 'sin x' },
      exp: { f: function (v) { return Math.exp(v); }, d: function (v) { return Math.exp(v); }, lo: -2, hi: 2, name: 'eˣ' }
    };

    api.ui.segmented(api.panel, {
      label: { ar: 'الدالة', en: 'Function' },
      value: 'sq',
      options: [
        { value: 'sq', label: { ar: 'x²', en: 'x²' } },
        { value: 'sin', label: { ar: 'sin x', en: 'sin x' } },
        { value: 'exp', label: { ar: 'eˣ', en: 'eˣ' } }
      ],
      onchange: function (v) { which = v; x = 1; draw(); }
    });
    api.ui.slider(api.panel, {
      label: { ar: 'الموضع x', en: 'Position x' }, min: -3, max: 3, step: 0.05, value: x,
      format: function (v) { return v.toFixed(2); }, oninput: function (v) { x = v; draw(); }
    });
    // الفجوة h: من 1 لـ 0.01 — كل ما صغرت، القاطع قرّب من المماس
    api.ui.slider(api.panel, {
      label: { ar: 'الفجوة h', en: 'Gap h' }, min: 0.01, max: 1, step: 0.01, value: h,
      format: function (v) { return v.toFixed(2); }, oninput: function (v) { h = v; draw(); }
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
      // نطاق رأسي يغطي الدالة في المجال كله
      var yMin = Infinity, yMax = -Infinity;
      for (var s = lo; s <= hi; s += (hi - lo) / 200) {
        var yv = fn.f(s);
        if (yv < yMin) yMin = yv;
        if (yv > yMax) yMax = yv;
      }
      var pad = (yMax - yMin) * 0.18 || 1;
      yMin -= pad; yMax += pad;
      function X(v) { return gx0 + ((v - lo) / (hi - lo)) * (gx1 - gx0); }
      function Y(v) { return gy0 - ((v - yMin) / (yMax - yMin)) * (gy0 - gyT); }

      // المحاور وخط الصفر
      ctx.strokeStyle = 'rgba(120,160,200,0.3)';
      ctx.beginPath(); ctx.moveTo(gx0, gy0); ctx.lineTo(gx1, gy0); ctx.moveTo(gx0, gy0); ctx.lineTo(gx0, gyT); ctx.stroke();
      if (yMin < 0 && yMax > 0) {
        ctx.strokeStyle = 'rgba(120,160,200,0.18)';
        ctx.beginPath(); ctx.moveTo(gx0, Y(0)); ctx.lineTo(gx1, Y(0)); ctx.stroke();
      }

      // المنحنى
      ctx.beginPath();
      for (var t = lo; t <= hi; t += (hi - lo) / 400) {
        var px = X(t), py = Y(fn.f(t));
        if (t === lo) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.strokeStyle = '#37d6c2'; ctx.lineWidth = 2.2; ctx.stroke();

      var xc = Math.max(lo, Math.min(hi, x));
      var yc = fn.f(xc);
      var slope = fn.d(xc);
      // المماس: y = f(x) + f′(x)·(v − x) — خط مستقيم بميل المشتقة
      function tangent(v) { return yc + slope * (v - xc); }
      ctx.beginPath();
      ctx.moveTo(X(lo), Y(tangent(lo)));
      ctx.lineTo(X(hi), Y(tangent(hi)));
      ctx.strokeStyle = '#f7b23f'; ctx.lineWidth = 2; ctx.stroke();

      // القاطع بين x و x+h
      var x2 = Math.max(lo, Math.min(hi, xc + h));
      var sec = (fn.f(x2) - yc) / ((x2 - xc) || 1);
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(X(xc), Y(yc));
      ctx.lineTo(X(x2), Y(fn.f(x2)));
      ctx.strokeStyle = 'rgba(239,100,114,0.95)'; ctx.lineWidth = 1.6; ctx.stroke();
      ctx.setLineDash([]);

      // النقطتان
      ctx.fillStyle = '#37d6c2';
      ctx.beginPath(); ctx.arc(X(xc), Y(yc), 3.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ef6472';
      ctx.beginPath(); ctx.arc(X(x2), Y(fn.f(x2)), 3, 0, Math.PI * 2); ctx.fill();

      ctx.font = '600 10.5px "Noto Kufi Arabic",system-ui,sans-serif';
      ctx.textAlign = 'left';
      ctx.fillStyle = '#f7b23f';
      ctx.fillText(api.t('مماس: ميل ' + slope.toFixed(2), 'tangent: slope ' + slope.toFixed(2)), gx0 + 6, gyT + 2);
      ctx.fillStyle = 'rgba(239,100,114,0.9)';
      ctx.fillText(api.t('قاطع: ميل ' + sec.toFixed(2), 'secant: slope ' + sec.toFixed(2)), gx0 + 6, gyT + 16);

      mF.set(yc.toFixed(3));
      mD.set(slope.toFixed(3));
      mS.set(sec.toFixed(3));
    }

    api.setTakeaway(api.t(
      '<b>الخلاصة:</b> المشتقة هي نهاية ميل القاطع. صغّر h وشوف الميلين يتلاقوا — الفرق بينهم هو نفسه الـ h تقريبًا.',
      '<b>Takeaway:</b> The derivative is the limit of a secant slope. Shrink h and watch the two slopes meet; the gap between them is about h itself.'));

    api.anim(function () { draw(); });
    draw();
  }
});
