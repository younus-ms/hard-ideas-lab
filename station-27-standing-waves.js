LAB.define({
  id: 'standing-waves', num: 27,
  category: 'physics',
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M3 6c4 0 4 12 9 12s5-12 9-12"/><path d="M3 18h18" opacity=".35"/></svg>',
  title: { ar: 'الوتر بيرن بس على ترددات معيّنة', en: 'A string only sings at certain frequencies' },
  subtitle: { ar: 'الموجات', en: 'Waves' },
  card: { ar: 'الوتر المثبّت من الطرفين بيهتز على مضاعفات تردد أساسي واحد: f = n·v/2L. باقي الترددات بتتلغي.', en: 'A string fixed at both ends vibrates only at multiples of one fundamental: f = n·v/2L. Everything else cancels.' },
  fact: {
    ar: 'الوتر المثبّت من الطرفين لازم يكون عنده عقدة عند كل طرف، فالأطوال المسموحة L = n·λ/2، والترددات f = n·v/(2L). سرعة الموجة على الوتر v = √(T/μ) حيث T الشد و μ الكتلة لكل متر. وتر جيتار طوله 65 سم بكتلة 4.5 جرام/متر وشد 70 نيوتن: v = 125 م/ث، والتردد الأساسي 96 هرتز (قريب من G).',
    en: 'A string fixed at both ends must have a node at each end, so allowed wavelengths are L = n·λ/2 and frequencies f = n·v/(2L). Wave speed v = √(T/μ) with T tension and μ mass per metre. A guitar string 65 cm long, 4.5 g/m, at 70 N: v = 125 m/s and a fundamental of 96 Hz, close to G.'
  },
  tryThis: {
    ar: '<b>جرّب:</b> اختار النمط الثالث وشوف عقدتين في النص — والتردد بقى 3 أضعاف الأساسي.',
    en: '<b>Try this:</b> pick the third mode and see two nodes in the middle, with the frequency at three times the fundamental.'
  },
  schematic: true,
  source: { label: 'Standing waves on a string — f = n·v/2L, v = √(T/μ)', url: 'https://en.wikipedia.org/wiki/Standing_wave' },

  init: function (api) {
    var st = api.stage({ ratio: 0.45 });
    var L = 0.65, mu = 0.0045, T = 70, n = 1, t = 0;

    var mF = api.metric({ label: { ar: 'التردد', en: 'Frequency' }, unit: 'Hz' });
    var mW = api.metric({ label: { ar: 'الطول الموجي', en: 'Wavelength' }, unit: 'm' });
    var mV = api.metric({ label: { ar: 'سرعة الموجة', en: 'Wave speed' }, unit: 'm/s' });

    api.ui.slider(api.panel, {
      label: { ar: 'الشد', en: 'Tension' }, min: 30, max: 200, step: 1, value: T,
      format: function (v) { return v + ' N'; }, oninput: function (v) { T = v; draw(); }
    });
    api.ui.slider(api.panel, {
      label: { ar: 'الطول', en: 'Length' }, min: 0.4, max: 1.2, step: 0.01, value: L,
      format: function (v) { return v.toFixed(2) + ' m'; }, oninput: function (v) { L = v; draw(); }
    });
    api.ui.segmented(api.panel, {
      label: { ar: 'النمط', en: 'Mode' }, value: '1',
      options: [
        { value: '1', label: { ar: '١', en: '1' } },
        { value: '2', label: { ar: '٢', en: '2' } },
        { value: '3', label: { ar: '٣', en: '3' } },
        { value: '4', label: { ar: '٤', en: '4' } }
      ],
      onchange: function (v) { n = Number(v); draw(); }
    });

    function speed() { return Math.sqrt(T / mu); }
    function freq() { return n * speed() / (2 * L); }

    function draw() {
      var ctx = st.ctx, w = st.w, h = st.h;
      ctx.clearRect(0, 0, w, h);
      var bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, '#050a14'); bg.addColorStop(1, '#03060c');
      ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);

      var x0 = w * 0.08, x1 = w * 0.92, cy = h * 0.52, amp = h * 0.26;
      ctx.strokeStyle = 'rgba(150,175,205,0.6)';
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(x0, cy - amp - 20); ctx.lineTo(x0, cy + amp + 20); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x1, cy - amp - 20); ctx.lineTo(x1, cy + amp + 20); ctx.stroke();

      ctx.beginPath();
      for (var i = 0; i <= 200; i++) {
        var u = i / 200;
        var x = x0 + u * (x1 - x0);
        var y = cy - amp * Math.sin(n * Math.PI * u) * Math.cos(2 * Math.PI * 1.4 * t);
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = '#37d6c2'; ctx.lineWidth = 2.2; ctx.stroke();

      ctx.setLineDash([4, 6]);
      ctx.strokeStyle = 'rgba(247,178,63,0.35)';
      for (var s = -1; s <= 1; s += 2) {
        ctx.beginPath();
        for (var j = 0; j <= 200; j++) {
          var uj = j / 200, xj = x0 + uj * (x1 - x0);
          var yj = cy - s * amp * Math.sin(n * Math.PI * uj);
          if (j === 0) ctx.moveTo(xj, yj); else ctx.lineTo(xj, yj);
        }
        ctx.stroke();
      }
      ctx.setLineDash([]);

      for (var k = 0; k <= n; k++) {
        var nx = x0 + (k / n) * (x1 - x0);
        ctx.beginPath(); ctx.arc(nx, cy, 3.4, 0, Math.PI * 2);
        ctx.fillStyle = '#ef6472'; ctx.fill();
      }

      ctx.font = '600 11px "Noto Kufi Arabic",system-ui,sans-serif';
      ctx.fillStyle = 'rgba(150,175,205,0.85)';
      ctx.textAlign = 'left';
      ctx.fillText(api.t('النقاط الحمراء: عُقد ثابتة · الخط المتقطّع: مدى الحركة',
        'red dots: fixed nodes · dashed line: envelope'), x0, h * 0.90);

      mF.set(freq().toFixed(0));
      mW.set((2 * L / n).toFixed(3));
      mV.set(speed().toFixed(0));
    }

    api.setTakeaway(api.t(
      '<b>الخلاصة:</b> الوتر بيختار تردداته: مضاعفات f₁ = v/2L. زوّد الشد أو قصّر الوتر تسمع نغمة أعلى — كده بتضبط الجيتار.',
      '<b>Takeaway:</b> The string picks its frequencies: multiples of f₁ = v/2L. More tension or a shorter string means a higher note — that is how a guitar is tuned.'));

    api.anim(function (dt) { t += dt; draw(); });
    draw();
  }
});
