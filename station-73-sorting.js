LAB.define({
  id: 'sorting', num: 73,
  category: 'computing',
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M4 18V8M9 18V5M14 18v-6M19 18v-9"/></svg>',
  title: { ar: 'الترتيب: ليه الفرق مش خط واحد', en: 'Sorting: why the difference is not a straight line' },
  subtitle: { ar: 'تكلفة الترتيب', en: 'Sorting cost' },
  card: { ar: 'ترتيب بالمقارنات الزوجية بيكلف n²/2 مقارنة، والدمج بيكلف n·log₂n. عند n = 10,000 الفرق 1,200 مرة.', en: 'Pairwise sorting costs about n²/2 comparisons; merge sort costs n·log₂n. At n = 10,000 that is a 1,200-fold difference.' },
  fact: {
    ar: 'الترتيب بالاختيار أو الإدراج: مقارنات ≈ n²/2. الدمج (merge sort): ≈ n·log₂n. المقارنة عند n = 1,000: 500,000 مقابل 10,000 (×50). عند n = 10,000: 50 مليون مقابل 133 ألف (×376) — والفرق بيكبر مع n. أي خوارزمية ترتيب بالمقارنة محتاجة على الأقل log₂(n!) ≈ n·log₂n − 1.44n مقارنة (حد المعلومات)، فالدمج قريب من الأمثل. بسرعة 100 مليون مقارنة/ثانية: الدمج على 10,000 عنصر بياخد 1.3 مللي ثانية، والاختيار 500 مللي ثانية. الدمج بيستخدم ذاكرة إضافية O(n)، والترتيب في المكان O(1) لكن أبطأ.',
    en: 'Selection or insertion sort needs about n²/2 comparisons; merge sort needs about n log₂n. At n = 1,000 that is 500,000 against 10,000, a factor of 50. At n = 10,000 it is 50 million against 133 thousand, a factor of 376, and the gap keeps widening. Any comparison sort needs at least log₂(n!) ≈ n log₂n − 1.44n comparisons, the information-theoretic bound, so merge sort is near optimal. At 100 million comparisons a second, merge sort on 10,000 items takes 1.3 ms and selection sort 500 ms. Merge sort pays O(n) extra memory; in-place sorts use O(1) but run slower.'
  },
  tryThis: {
    ar: '<b>جرّب:</b> خلّي n = 10,000 وقارن الاثنين — الدمج مللي ثواني، والاختيار نص ثانية.',
    en: '<b>Try this:</b> set n = 10,000 and compare: merge sort finishes in milliseconds, selection sort takes half a second.'
  },
  schematic: false,
  source: { label: 'Comparison sort complexity — n log₂ n lower bound', url: 'https://en.wikipedia.org/wiki/Comparison_sort' },

  init: function (api) {
    var st = api.stage({ ratio: 0.46 });
    var n = 1000;

    var mQuad = api.metric({ label: { ar: 'اختيار (n²/2)', en: 'Selection (n²/2)' } });
    var mLog = api.metric({ label: { ar: 'دمج (n·log₂n)', en: 'Merge (n log₂n)' } });
    var mRatio = api.metric({ label: { ar: 'الفرق', en: 'Ratio' }, unit: '×' });

    // حجم المصفوفة على مقياس لوغاريتمي (الشريط يمثل الأس)
    api.ui.slider(api.panel, {
      label: { ar: 'حجم المصفوفة n', en: 'Array size n' }, min: 1, max: 5, step: 0.01, value: 3,
      format: function (v) { return Math.round(Math.pow(10, v)).toLocaleString('en-US'); },
      oninput: function (v) { n = Math.round(Math.pow(10, v)); draw(); }
    });

    // مقارنات الاختيار ≈ n²/2
    function quad(x) { return x * x / 2; }
    // مقارنات الدمج ≈ n·log2(n)
    function merge(x) { return x * Math.log2(x); }
    // الزمن بالثواني عند 100 مليون مقارنة/ثانية
    function secs(c) { return c / 1e8; }

    function fmtTime(s) {
      if (s < 1e-3) return (s * 1e6).toFixed(0) + ' µs';
      if (s < 1) return (s * 1e3).toFixed(1) + ' ms';
      if (s < 60) return s.toFixed(2) + ' s';
      return (s / 60).toFixed(1) + ' min';
    }

    function draw() {
      var ctx = st.ctx, w = st.w, h = st.h;
      ctx.clearRect(0, 0, w, h);
      var bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, '#050a14'); bg.addColorStop(1, '#03060c');
      ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);

      var gx0 = w * 0.14, gx1 = w * 0.94, gy0 = h * 0.80, gyT = h * 0.16;
      // محورين لوغاريتميين: n من 10 لـ 100,000، والمقارنات من 10 لـ 10¹⁰
      function X(x) { return gx0 + ((Math.log10(x) - 1) / 4) * (gx1 - gx0); }
      function Y(c) { return gy0 - ((Math.log10(Math.max(1, c)) - 1) / 9) * (gy0 - gyT); }

      ctx.strokeStyle = 'rgba(120,160,200,0.3)';
      ctx.beginPath(); ctx.moveTo(gx0, gy0); ctx.lineTo(gx1, gy0); ctx.moveTo(gx0, gy0); ctx.lineTo(gx0, gyT); ctx.stroke();

      // شبكة عشرية خفيفة
      ctx.strokeStyle = 'rgba(120,160,200,0.10)';
      ctx.font = '600 9px "Noto Kufi Arabic",system-ui,sans-serif';
      ctx.textAlign = 'center';
      for (var d = 1; d <= 5; d++) {
        var xx = X(Math.pow(10, d));
        ctx.beginPath(); ctx.moveTo(xx, gy0); ctx.lineTo(xx, gyT); ctx.stroke();
        ctx.fillStyle = 'rgba(150,175,205,0.6)';
        ctx.fillText(d === 5 ? '100k' : (d === 4 ? '10k' : (d === 3 ? '1k' : (d === 2 ? '100' : '10'))), xx, gy0 + 16);
      }

      // منحنى n²/2
      ctx.beginPath();
      for (var i = 0; i <= 100; i++) {
        var xv = Math.pow(10, 1 + i / 25);
        var px = X(xv), py = Y(quad(xv));
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.strokeStyle = '#ef6472'; ctx.lineWidth = 2.2; ctx.stroke();

      // منحنى n·log2 n
      ctx.beginPath();
      for (var j = 0; j <= 100; j++) {
        var xv2 = Math.pow(10, 1 + j / 25);
        var px2 = X(xv2), py2 = Y(merge(xv2));
        if (j === 0) ctx.moveTo(px2, py2); else ctx.lineTo(px2, py2);
      }
      ctx.strokeStyle = '#37d6c2'; ctx.lineWidth = 2.2; ctx.stroke();

      // مؤشر عند n الحالي
      var cx = X(n);
      ctx.strokeStyle = 'rgba(247,178,63,0.9)';
      ctx.setLineDash([4, 4]);
      ctx.beginPath(); ctx.moveTo(cx, gy0); ctx.lineTo(cx, gyT); ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = '#f7b23f';
      ctx.beginPath(); ctx.arc(cx, Y(quad(n)), 4, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(cx, Y(merge(n)), 4, 0, Math.PI * 2); ctx.fill();

      ctx.textAlign = 'left';
      ctx.fillStyle = 'rgba(239,100,114,0.95)';
      ctx.fillText('n²/2', gx1 - 44, gyT + 2);
      ctx.fillStyle = 'rgba(55,214,194,0.95)';
      ctx.fillText('n·log₂n', gx1 - 74, gyT + 16);

      ctx.fillStyle = 'rgba(160,185,215,0.8)';
      ctx.textAlign = 'center';
      ctx.fillText(api.t('اختيار: ' + fmtTime(secs(quad(n))) + ' · دمج: ' + fmtTime(secs(merge(n))),
                         'selection: ' + fmtTime(secs(quad(n))) + ' · merge: ' + fmtTime(secs(merge(n)))), w * 0.5, h * 0.93);

      mQuad.set(Math.round(quad(n)).toLocaleString('en-US'));
      mLog.set(Math.round(merge(n)).toLocaleString('en-US'));
      mRatio.set((quad(n) / merge(n)).toFixed(0));
    }

    api.setTakeaway(api.t(
      '<b>الخلاصة:</b> الفرق بين n² و n·log n مش نسبة ثابتة — بيكبر مع الحجم. عشان كده الخوارزمية الغلط بتبقى مستحيلة عند ملايين السجلات.',
      '<b>Takeaway:</b> The gap between n² and n log n is not a fixed percentage; it widens with size, which is why the wrong algorithm becomes impossible at millions of records.'));

    api.anim(function () { draw(); });
    draw();
  }
});
