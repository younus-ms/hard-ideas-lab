LAB.define({
  id: 'bayes', num: 53,
  category: 'maths',
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M4 6h6v6H4z"/><path d="M14 12h6v6h-6z"/><path d="M10 9h4v3"/><path d="M14 15h-4v-3"/></svg>',
  title: { ar: 'الاختبار اللي بيخوّف: ليه النتيجة الإيجابية مش تشخيص', en: 'The scary test: why a positive result is not a diagnosis' },
  subtitle: { ar: 'بايز والمعدلات الأساسية', en: 'Bayes and base rates' },
  card: { ar: 'لو المرض نادر، معظم النتائج الإيجابية بتبقى إنذارات كاذبة — لأن الأصحاء كتير جدًا.', en: 'When a condition is rare, most positives are false alarms, because there are so many healthy people.' },
  fact: {
    ar: 'بايز: P(مرض | إيجابي) = P(إيجابي | مرض)·P(مرض) / [P(إيجابي | مرض)·P(مرض) + P(إيجابي | سليم)·P(سليم)]. مثال: مرض بين 1% من الناس، اختبار حساسيته 99% ونسبة إيجابياته الكاذبة 5%. من 10,000 شخص: 100 مريض، 99 منهم إيجابي؛ و9,900 سليم، 495 منهم إيجابي كاذب. فمن 594 إيجابي، 99 بس عندهم المرض = 16.7% — رغم إن الاختبار «دقيق 99%». الأطباء نفسهم بيغلطوا في السؤال ده، وده اسمه إهمال المعدل الأساسي (base-rate neglect).',
    en: 'Bayes: P(disease | positive) = P(positive | disease)·P(disease) / [P(positive | disease)·P(disease) + P(positive | healthy)·P(healthy)]. Example: a condition in 1% of people, a test 99% sensitive with a 5% false-positive rate. Out of 10,000 people, 100 are ill and 99 of them test positive; of the 9,900 healthy, 495 test positive wrongly. So of 594 positives only 99 have it, 16.7%, even though the test is "99% accurate". Doctors get this wrong too; it is called base-rate neglect.'
  },
  tryThis: {
    ar: '<b>جرّب:</b> زوّد الانتشار من 1% لـ 5% وشوف نسبة التشخيص الحقيقية بتقفز — نفس الاختبار بالظبط.',
    en: '<b>Try this:</b> raise the prevalence from 1% to 5% and watch the true share of positives jump, with the same test.'
  },
  schematic: false,
  source: { label: 'Bayes theorem and base-rate neglect — P(A|B) = P(B|A)P(A)/P(B)', url: 'https://en.wikipedia.org/wiki/Base_rate_fallacy' },

  init: function (api) {
    var st = api.stage({ ratio: 0.56 });
    var prev = 1, sens = 99, fpr = 5; // نسب مئوية
    var POP = 10000;

    var mP = api.metric({ label: { ar: 'احتمال المرض بعد الإيجابية', en: 'P(disease | positive)' }, unit: '%' });
    var mT = api.metric({ label: { ar: 'إيجابيات صحيحة', en: 'True positives' } });
    var mF = api.metric({ label: { ar: 'إيجابيات كاذبة', en: 'False positives' } });

    api.ui.slider(api.panel, {
      label: { ar: 'انتشار المرض', en: 'Prevalence' }, min: 0.1, max: 5, step: 0.1, value: prev,
      format: function (v) { return v.toFixed(1) + '%'; }, oninput: function (v) { prev = v; draw(); }
    });
    api.ui.slider(api.panel, {
      label: { ar: 'حساسية الاختبار', en: 'Sensitivity' }, min: 80, max: 99.9, step: 0.1, value: sens,
      format: function (v) { return v.toFixed(1) + '%'; }, oninput: function (v) { sens = v; draw(); }
    });
    api.ui.slider(api.panel, {
      label: { ar: 'نسبة الإيجابيات الكاذبة', en: 'False-positive rate' }, min: 0.5, max: 10, step: 0.5, value: fpr,
      format: function (v) { return v.toFixed(1) + '%'; }, oninput: function (v) { fpr = v; draw(); }
    });

    // عدّ الفئات داخل عيّنة من 10,000 شخص — الرسم بيوضّح الأرقام مش بس بيحسبها
    function counts() {
      var ill = POP * prev / 100;
      var tp = ill * sens / 100;
      var fn = ill - tp;
      var healthy = POP - ill;
      var fp = healthy * fpr / 100;
      var tn = healthy - fp;
      return { ill: ill, tp: tp, fn: fn, healthy: healthy, fp: fp, tn: tn };
    }

    function draw() {
      var ctx = st.ctx, w = st.w, h = st.h;
      ctx.clearRect(0, 0, w, h);
      var bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, '#050a14'); bg.addColorStop(1, '#03060c');
      ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);

      var c = counts();
      // شبكة 100×100 نقطة = 10,000 شخص، كل نقطة شخص
      var cols = 100, rows = 100;
      var padX = w * 0.06, padT = h * 0.10, padB = h * 0.08;
      var gw = w - padX * 2, gh = h - padT - padB;
      var cw = gw / cols, ch = gh / rows;
      var r = Math.max(0.7, Math.min(cw, ch) * 0.36);

      // نجهّز فئات الـ 10,000 شخص ثم نخلطها بترتيب ثابت (بذرة ثابتة) عشان
      // الفئات تبان موزعة على الشبكة كلها مش مكدّسة في صف واحد.
      var tp = Math.round(c.tp), fp = Math.round(c.fp), fn = Math.round(c.fn);
      var classes = new Array(POP);
      for (var q = 0; q < POP; q++) {
        classes[q] = q < tp ? 1 : (q < tp + fn ? 2 : (q < tp + fn + fp ? 3 : 0));
      }
      var seed = 20261225;
      for (var sh = POP - 1; sh > 0; sh--) {
        seed = (seed * 1664525 + 1013904223) % 4294967296;
        var j = Math.floor((seed / 4294967296) * (sh + 1));
        var tmp = classes[sh]; classes[sh] = classes[j]; classes[j] = tmp;
      }
      var idx = 0;
      for (var row = 0; row < rows; row++) {
        for (var col = 0; col < cols; col++) {
          var cls = classes[idx];
          var color = cls === 1 ? '#5bd97a'            // مريض وإيجابي
            : cls === 2 ? '#2f7d4a'                     // مريض وسلبي (فاته الاختبار)
            : cls === 3 ? '#ef6472'                     // سليم وإيجابي كاذب
            : 'rgba(120,150,185,0.16)';                 // سليم وسلبي
          ctx.fillStyle = color;
          ctx.beginPath();
          ctx.arc(padX + col * cw + cw / 2, padT + row * ch + ch / 2, r, 0, Math.PI * 2);
          ctx.fill();
          idx++;
        }
      }

      // المفتاح
      ctx.font = '600 10.5px "Noto Kufi Arabic",system-ui,sans-serif';
      ctx.textAlign = 'left';
      var ly = padT - 8;
      ctx.fillStyle = '#5bd97a'; ctx.fillText(api.t('مريض وإيجابي', 'ill, positive'), padX, ly);
      ctx.fillStyle = '#ef6472'; ctx.fillText(api.t('سليم وإيجابي كاذب', 'healthy, false positive'), padX + gw * 0.30, ly);
      ctx.fillStyle = 'rgba(160,185,215,0.85)'; ctx.fillText(api.t('10,000 شخص', '10,000 people'), padX + gw * 0.68, ly);

      var denom = c.tp + c.fp;
      var ppv = denom > 0 ? c.tp / denom * 100 : 0;
      mP.set(ppv.toFixed(1));
      mT.set(Math.round(c.tp).toLocaleString('en-US'));
      mF.set(Math.round(c.fp).toLocaleString('en-US'));
    }

    api.setTakeaway(api.t(
      '<b>الخلاصة:</b> دقة الاختبار لوحدها ملهاش معنى. لازم تعرف الانتشار الأول — العدد الكبير من الأصحاء بيكفّي إنه يغطي على المصابين.',
      '<b>Takeaway:</b> A test accuracy means nothing on its own. You need the base rate first, because sheer numbers of healthy people can bury the ill ones.'));

    api.anim(function () { draw(); });
    draw();
  }
});
