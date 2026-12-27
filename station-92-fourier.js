LAB.define({
  id: 'fourier', num: 92,
  category: 'maths',
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M3 12h3v-6h3v12h3V9h3v6h3v-3h3"/></svg>',
  title: { ar: 'الموجة المربعة من جيوب', en: 'A square wave out of sines' },
  subtitle: { ar: 'متسلسلة فورييه', en: 'Fourier series' },
  card: { ar: 'أي إشارة متكررة تنفع تتبني من جمع جيوب بترددات مختلفة. الموجة المربعة محتاجة عدد لا نهائي منهم عشان تبقى مربعة فعلًا.', en: 'Any repeating signal can be built by adding sines of different frequencies. A perfect square wave needs infinitely many of them.' },
  fact: {
    ar: 'الموجة المربعة = (4/π) × [sin x + sin 3x/3 + sin 5x/5 + sin 7x/7 + …]، يعني الجيوب الفردية بس بترددات 1، 3، 5، 7 وأمplitودات بتقل بمقدار 1/n. كل ما تزوّد توافقيات أكتر كل ما الحواف تبقى أحدّ، لكن فيه دايماً تمويج عند الحافة بقيمة ثابتة تقريبًا 9% من الارتفاع مهما زاد العدد (ظاهرة جيبس). نفس الحكاية في الصوت والفيديو: ملف MP3 أو صورة JPEG عبارة عن مجموعة ترددات محفوظة، والضغط معناه إننا بنشيل الترددات اللي مش مسموعة أو مش باينة.',
    en: 'A square wave is (4/pi) x [sin x + sin 3x/3 + sin 5x/5 + sin 7x/7 + ...]: odd harmonics only, at 1, 3, 5, 7 and so on, with amplitudes falling as 1/n. More harmonics sharpen the edges, but a ripple of about 9% of the height always stays at the corner, however many you add (the Gibbs phenomenon). The same idea runs audio and video: an MP3 or a JPEG is a set of stored frequencies, and compressing means dropping the ones you cannot hear or see.'
  },
  tryThis: {
    ar: '<b>جرّب:</b> زوّد التوافقيات من 1 لـ 20 وشوف الحواف بتحدّ — بس التمويج عند الحافة بيفضل موجود مهما زوّدت.',
    en: '<b>Try this:</b> add harmonics from 1 to 20 and watch the edges sharpen, while the overshoot at the corner stays whatever you do.'
  },
  schematic: false,
  source: { label: 'Fourier series — square wave and Gibbs phenomenon', url: 'https://en.wikipedia.org/wiki/Fourier_series' },

  init: function (api) {
    var st = api.stage({ ratio: 0.52 });
    var n = 3;

    var mN = api.metric({ label: { ar: 'التوافقيات', en: 'Harmonics' } });
    var mErr = api.metric({ label: { ar: 'التمويج عند الحافة', en: 'Edge overshoot' }, unit: '%' });
    var mFirst = api.metric({ label: { ar: 'سعة الجيب الأول', en: 'First harmonic' } });

    api.ui.slider(api.panel, {
      label: { ar: 'عدد التوافقيات', en: 'Harmonics' }, min: 1, max: 20, step: 1, value: n,
      format: function (v) { return String(v); }, oninput: function (v) { n = v; draw(); }
    });

    // مجموع فورييه للموجة المربعة: (4/π) Σ sin((2k−1)x)/(2k−1)
    function partial(x, terms) {
      var s = 0;
      for (var k = 1; k <= terms; k++) s += Math.sin((2 * k - 1) * x) / (2 * k - 1);
      return (4 / Math.PI) * s;
    }
    // الموجة المربعة المثالية: +1 أو −1
    function target(x) { return Math.sin(x) >= 0 ? 1 : -1; }

    function draw() {
      var ctx = st.ctx, w = st.w, h = st.h;
      ctx.clearRect(0, 0, w, h);
      var bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, '#050a14'); bg.addColorStop(1, '#03060c');
      ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);

      var gx0 = w * 0.10, gx1 = w * 0.94, yMid = h * 0.46, amp = h * 0.30;
      function X(t) { return gx0 + ((t + Math.PI) / (2 * Math.PI)) * (gx1 - gx0); }
      function Y(v) { return yMid - v * amp; }

      // محور الصفر
      ctx.strokeStyle = 'rgba(120,160,200,0.3)'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(gx0, yMid); ctx.lineTo(gx1, yMid); ctx.stroke();

      // الموجة المربعة المثالية (متقطعة)
      ctx.setLineDash([5, 5]); ctx.strokeStyle = 'rgba(160,185,215,0.45)'; ctx.lineWidth = 1.6;
      ctx.beginPath();
      var steps = 240;
      for (var i = 0; i <= steps; i++) {
        var t = -Math.PI + (i / steps) * 2 * Math.PI;
        var px = X(t), py = Y(target(t) * 0.95);
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.stroke(); ctx.setLineDash([]);

      // مجموع فورييه
      ctx.beginPath();
      for (var j = 0; j <= steps; j++) {
        var x = -Math.PI + (j / steps) * 2 * Math.PI;
        var v = partial(x, n);
        if (j === 0) ctx.moveTo(X(x), Y(v)); else ctx.lineTo(X(x), Y(v));
      }
      ctx.strokeStyle = '#37d6c2'; ctx.lineWidth = 2.2; ctx.stroke();

      // الجيب الأول لوحده بخط رفيع
      ctx.beginPath();
      for (var m = 0; m <= steps; m++) {
        var x2 = -Math.PI + (m / steps) * 2 * Math.PI;
        var v2 = (4 / Math.PI) * Math.sin(x2);
        if (m === 0) ctx.moveTo(X(x2), Y(v2)); else ctx.lineTo(X(x2), Y(v2));
      }
      ctx.strokeStyle = 'rgba(247,178,63,0.45)'; ctx.lineWidth = 1.2; ctx.stroke();

      // التمويج (ظاهرة جيبس): أعلى قيمة بيوصلها المجموع فوق الموجة المثالية.
      // بنقيس |المجموع| − 1 بس، ومش بنقيس عند نقطة القفزة نفسها (x = 0)
      // لأن القفزة نفسها مستحيلة على مجموع جيوب متصلة.
      var peak = 0;
      for (var e = 0; e <= steps; e++) {
        var xe = -Math.PI + (e / steps) * 2 * Math.PI;
        if (Math.abs(xe) < 0.05) continue;
        peak = Math.max(peak, Math.abs(partial(xe, n)));
      }
      var maxErr = Math.max(0, peak - 1);

      ctx.font = '600 10.5px "Noto Kufi Arabic",system-ui,sans-serif';
      ctx.textAlign = 'left'; ctx.fillStyle = 'rgba(160,185,215,0.75)';
      ctx.fillText(api.t('الموجة المربعة (متقطع) مقابل مجموع فورييه', 'square wave (dashed) against the Fourier sum'), gx0, h * 0.88);
      ctx.fillStyle = 'rgba(247,178,63,0.8)';
      ctx.fillText(api.t('الجيب الأول', 'first harmonic'), gx0, h * 0.96);
      ctx.textAlign = 'right'; ctx.fillStyle = 'rgba(200,215,235,0.7)';
      ctx.fillText('−π', gx0 - 4, yMid + 4); ctx.fillText('π', gx1 + 2, yMid + 4);

      mN.set(String(n));
      mErr.set((maxErr * 100).toFixed(1));
      mFirst.set((4 / Math.PI).toFixed(2));
    }

    api.setTakeaway(api.t(
      '<b>الخلاصة:</b> كل إشارة متكررة = مجموع جيوب. زيادة التوافقيات بتحدّد الحواف بس التمويج عند الحافة ليه حد أدنى ثابت (9%) مهما زوّدت.',
      '<b>Takeaway:</b> Every repeating signal is a sum of sines. More harmonics sharpen the edges, but the overshoot at a corner has a floor around 9% however many you add.'));

    api.anim(function () { draw(); });
    draw();
  }
});
