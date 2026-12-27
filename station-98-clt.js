LAB.define({
  id: 'clt', num: 98,
  category: 'maths',
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M3 19c3 0 3-11 6-11s3 8 6 8 3-4 6-4"/><path d="M3 19h18" opacity=".4"/></svg>',
  title: { ar: 'ليه المتوسطات بتتجمّع حوالين رقم واحد', en: 'Why averages pile up around one number' },
  subtitle: { ar: 'نظرية الحد المركزي', en: 'The central limit theorem' },
  card: { ar: 'مهما كان شكل التوزيع الأصلي، متوسط عيّنة كبيرة بيقرب من الجرس — وكل ما العيّنة تكبر الجرس يبقى أضيق.', en: 'Whatever shape the original distribution has, the average of a large sample tends toward a bell, and the bell gets narrower as the sample grows.' },
  fact: {
    ar: 'لو رميت نرد مرة واحدة، التوزيع مسطّح من 1 لـ 6، متوسطه 3.5 والانحراف المعياري 1.7078. لو خدت متوسط 5 رميات وكررت التجربة 3000 مرة، توزيع المتوسطات بيبقى جرس حوالين 3.5 وعرضه 1.7078/√5 = 0.76. القاعدة: انحراف المتوسط = σ/√n، يعني عيّنة أكبر 4 مرات بتقلل التشتت للنص. عند n=50 العرض 0.24 بس. وده مش خاص بالنرد: التوزيع الأُسّي (اللي مش متناظر خالص) بيعمل جرس برضه لما تاخد متوسطات. عشان كده اختبارات إحصائية كتير بتفترض الطبيعية — مش لأن البيانات طبيعية، لكن لأن متوسطاتها قريبة من الطبيعية.',
    en: 'Roll one die and the distribution is flat from 1 to 6, with mean 3.5 and standard deviation 1.7078. Take the average of 5 rolls and repeat that experiment 3000 times: the distribution of those averages is a bell around 3.5, only 1.7078/sqrt(5) = 0.76 wide. The rule is that the standard deviation of the mean is sigma/sqrt(n), so a sample four times larger halves the spread. At n=50 the spread is 0.24. This is not special to dice: an exponential distribution, which is not symmetric at all, also produces a bell once you average. That is why so many statistical tests assume normality: not because the data are normal, but because their averages nearly are.'
  },
  tryThis: {
    ar: '<b>جرّب:</b> اختار التوزيع الأُسّي (الأكثر ميلًا) وابدأ بـ n=1 — هتشوف الشكل الأصلي. بعدين زوّد n لـ 30 وشوف الجرس وهو بيتكوّن.',
    en: '<b>Try this:</b> pick the exponential distribution (the most skewed) and start at n=1 to see the raw shape. Then raise n to 30 and watch the bell form.'
  },
  schematic: false,
  source: { label: 'Central limit theorem — Wikipedia', url: 'https://en.wikipedia.org/wiki/Central_limit_theorem' },

  init: function (api) {
    var st = api.stage({ ratio: 0.46 });
    var dist = 'dice';        // التوزيع الأصلي: نرد / منتظم / أُسّي
    var n = 5;                // حجم العيّنة الواحدة
    var seed = 20261226;      // بذرة المولّد العشوائي (ثابتة عشان النتيجة تتكرر)
    var TRIALS = 3000;        // عدد المتوسطات المحسوبة
    var BINS = 40;            // عدد أعمدة الهستوجرام

    var mSpread = api.metric({ label: { ar: 'عرض التوزيع (σ للمتوسط)', en: 'Spread of the mean (σ)' } });
    var mTheory = api.metric({ label: { ar: 'المتوقع σ/√n', en: 'Predicted σ/√n' } });
    var mShape = api.metric({ label: { ar: 'الشكل', en: 'Shape' } });
    var simCache = null;      // نتيجة المحاكاة متخزنة عشان الرسم ما يعيدش الحساب كل فريم

    // مواصفات كل توزيع: المتوسط، الانحراف، ودالة سحب رقم واحد
    var DISTS = {
      dice: { ar: 'نرد (1–6)', en: 'Die (1–6)', mu: 3.5, sd: Math.sqrt(35 / 12), lattice: 1, draw: function () { return 1 + Math.floor(rnd() * 6); } },
      uniform: { ar: 'منتظم (0–1)', en: 'Uniform (0–1)', mu: 0.5, sd: 1 / Math.sqrt(12), draw: function () { return rnd(); } },
      exp: { ar: 'أُسّي (λ=1)', en: 'Exponential (λ=1)', mu: 1, sd: 1, draw: function () { return -Math.log(1 - rnd() * 0.999999); } }
    };

    // مولّد أرقام شبه عشوائية (LCG) — ثابت البذرة عشان نفس الإعداد يدّي نفس الرسم
    function rnd() {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 4294967296;
    }

    api.ui.segmented(api.panel, {
      label: { ar: 'التوزيع الأصلي', en: 'Source distribution' }, value: dist,
      options: [
        { value: 'dice', label: { ar: 'نرد', en: 'Die' } },
        { value: 'uniform', label: { ar: 'منتظم', en: 'Uniform' } },
        { value: 'exp', label: { ar: 'أُسّي', en: 'Exponential' } }
      ],
      onchange: function (v) { dist = v; invalidate(); }
    });

    api.ui.slider(api.panel, {
      label: { ar: 'حجم العيّنة n', en: 'Sample size n' }, min: 1, max: 50, step: 1, value: n,
      format: function (v) { return v + ' ' + api.t('رمية', 'draws'); }, oninput: function (v) { n = v; invalidate(); }
    });

    api.ui.button(api.panel, {
      label: { ar: 'عيّنة جديدة', en: 'New sample' },
      onclick: function () { seed = (seed * 22695477 + 1) >>> 0; invalidate(); }
    });

    // يحسب TRIALS متوسط عيّنة، ويرجّع المتوسطات + إحصاءاتها
    function simulate() {
      var d = DISTS[dist], means = [], i, j, s;
      for (i = 0; i < TRIALS; i++) {
        s = 0;
        for (j = 0; j < n; j++) s += d.draw();
        means.push(s / n);
      }
      var sum = 0;
      for (i = 0; i < means.length; i++) sum += means[i];
      var mu = sum / means.length;
      var v = 0;
      for (i = 0; i < means.length; i++) v += (means[i] - mu) * (means[i] - mu);
      return { means: means, mu: mu, sd: Math.sqrt(v / means.length) };
    }

    // يرجّع نتيجة المحاكاة من الكاش، أو يحسبها لو الإعداد اتغيّر
    function sim() {
      if (!simCache) simCache = simulate();
      return simCache;
    }
    function invalidate() { simCache = null; draw(); }

    function draw() {
      var ctx = st.ctx, w = st.w, h = st.h;
      ctx.clearRect(0, 0, w, h);
      var bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, '#050a14'); bg.addColorStop(1, '#03060c');
      ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);
      ctx.direction = 'ltr';   // الأرقام على المحاور تفضل لاتينية الاتجاه

      var sm = sim(), d = DISTS[dist];
      var lo = Infinity, hi = -Infinity, i;
      for (i = 0; i < sm.means.length; i++) { if (sm.means[i] < lo) lo = sm.means[i]; if (sm.means[i] > hi) hi = sm.means[i]; }
      var pad = (hi - lo) * 0.06 || 0.5;
      lo -= pad; hi += pad;
      // للنرد القيم الممكنة شبكة ثابتة (خطوة 1/n): نحاذي حدود الأعمدة معاها
      // عشان الأعمدة ما تطلعش متعرجة (comb) بسبب إن كل قيمة بتقع في نص عمود
      var bins, bw, counts, kmin = 0;
      if (d.lattice) {
        // توزيع منفصل (نرد): المتوسطات بتقع على شبكة ثابتة بخطوة 1/n.
        // بنحسب كل قيمة بالتقريب لأقرب نقطة شبكة، فكل نقطة تاخد عمود واحد
        // بالظبط — من غير التعرج اللي بيحصل لو حسبناها بأقسام عشوائية.
        var step = d.lattice / n;
        kmin = Math.floor(lo / step);
        var kmax = Math.ceil(hi / step);
        lo = kmin * step; hi = kmax * step;
        bins = kmax - kmin + 1;
        bw = step;
        counts = new Array(bins);
        for (i = 0; i < bins; i++) counts[i] = 0;
        for (i = 0; i < sm.means.length; i++) {
          var kk = Math.round(sm.means[i] / step) - kmin;
          if (kk < 0) kk = 0; if (kk >= bins) kk = bins - 1;
          counts[kk]++;
        }
      } else {
        bins = BINS;
        bw = (hi - lo) / bins;
        counts = new Array(bins);
        for (i = 0; i < bins; i++) counts[i] = 0;
        for (i = 0; i < sm.means.length; i++) {
          var k2 = Math.floor((sm.means[i] - lo) / bw);
          if (k2 < 0) k2 = 0; if (k2 >= bins) k2 = bins - 1;
          counts[k2]++;
        }
      }
      var maxC = 0;
      for (i = 0; i < bins; i++) if (counts[i] > maxC) maxC = counts[i];

      // منطقة الرسم
      var gx0 = w * 0.08, gx1 = w * 0.96, gy0 = h * 0.16, gy1 = h * 0.80;
      function X(v) { return gx0 + (v - lo) / (hi - lo) * (gx1 - gx0); }
      function Y(c) { return gy1 - (c / (maxC * 1.08)) * (gy1 - gy0); }

      // خط الصفر
      ctx.strokeStyle = 'rgba(120,150,185,0.25)'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(gx0, gy1); ctx.lineTo(gx1, gy1); ctx.stroke();

      // أعمدة الهستوجرام
      for (i = 0; i < bins; i++) {
        var x0 = X(lo + i * bw), x1 = X(lo + (i + 1) * bw);
        ctx.fillStyle = 'rgba(55,214,194,0.45)';
        ctx.fillRect(x0 + 0.5, Y(counts[i]), Math.max(1, x1 - x0 - 1), gy1 - Y(counts[i]));
      }

      // منحنى الجرس المتوقع: التوزيع الطبيعي بنفس المتوسط والانحراف المقاسين
      ctx.strokeStyle = '#f7b23f'; ctx.lineWidth = 2;
      ctx.beginPath();
      for (i = 0; i <= 160; i++) {
        var xx = lo + (hi - lo) * (i / 160);
        var z = (xx - sm.mu) / (sm.sd || 1e-9);
        var pdf = Math.exp(-0.5 * z * z) / ((sm.sd || 1e-9) * Math.sqrt(2 * Math.PI));
        var px = X(xx), py = Y(pdf * TRIALS * bw);
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.stroke();

      // خط المتوسط
      ctx.setLineDash([4, 4]); ctx.strokeStyle = 'rgba(230,240,255,0.5)';
      ctx.beginPath(); ctx.moveTo(X(sm.mu), gy0); ctx.lineTo(X(sm.mu), gy1); ctx.stroke();
      ctx.setLineDash([]);

      // عناوين المحاور
      ctx.fillStyle = 'rgba(160,185,215,0.7)';
      ctx.font = '600 10px "Noto Kufi Arabic",system-ui,sans-serif';
      ctx.textAlign = 'left';
      ctx.textAlign = 'center'; ctx.fillStyle = 'rgba(230,240,255,0.85)';
      ctx.fillText(api.t('المتوسط ' + sm.mu.toFixed(2), 'mean ' + sm.mu.toFixed(2)), X(sm.mu), gy1 + 34);
      ctx.textAlign = 'center';
      for (i = 0; i <= 4; i++) {
        var vv = lo + (hi - lo) * (i / 4);
        ctx.font = '600 9.5px ui-monospace,monospace';
        ctx.fillText(vv.toFixed(2), X(vv), gy1 + 20);
      }
      ctx.font = '600 10.5px "Noto Kufi Arabic",system-ui,sans-serif';
      ctx.textAlign = 'left'; ctx.fillStyle = 'rgba(160,185,215,0.7)';
      ctx.fillText(api.t('عدد المرات', 'how often'), gx0 - 4, gy0 - 8);
      ctx.textAlign = 'right'; ctx.fillStyle = 'rgba(247,178,63,0.85)';
      ctx.fillText(api.t('الجرس المتوقع', 'predicted bell'), gx1, gy0 - 8);

      mSpread.set(sm.sd.toFixed(2));
      mTheory.set((d.sd / Math.sqrt(n)).toFixed(2));
      mShape.set(n === 1 ? api.t('شكل ' + d.ar + ' الأصلي', 'raw ' + d.en) : (n < 10 ? api.t('بدأ يتجمّع', 'gathering') : api.t('جرس', 'bell')));
      mShape.tone(n >= 10 ? '#5bd97a' : '#f7b23f');
    }

    api.setTakeaway(api.t(
      '<b>الخلاصة:</b> المتوسط بيقفل عينه على شكل البيانات الأصلية ويرسم جرس، وعرضه بيقل بـ 1/√n — عشان كده العيّنة الأكبر بتدّي تقدير أضيق.',
      '<b>Takeaway:</b> The average ignores the shape of the raw data and draws a bell whose width shrinks as 1/sqrt(n), which is why bigger samples give tighter estimates.'));

    api.anim(function () { draw(); });
    draw();
  }
});
