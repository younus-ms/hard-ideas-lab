LAB.define({
  id: 'memory', num: 85,
  category: 'computing',
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><rect x="3" y="3" width="18" height="4" rx="1"/><rect x="3" y="9" width="18" height="4" rx="1"/><rect x="3" y="15" width="18" height="6" rx="1"/></svg>',
  title: { ar: 'ليه الكاش بيغيّر كل حاجة', en: 'Why the cache changes everything' },
  subtitle: { ar: 'سلّم زمن الوصول للذاكرة', en: 'The memory latency ladder' },
  card: { ar: 'القراءة من L1 أسرع من الرام 100 مرة، ومن القرص الصلب ملايين المرات. الترتيب ده بيحكم تصميم أي برنامج.', en: 'Reading from L1 is 100 times faster than RAM and millions of times faster than a spinning disk. That ladder shapes every program.' },
  fact: {
    ar: 'أرقام زمن الوصول التقريبية: L1 في المعالج 1 نانوثانية (4 دورات)، L2 حوالي 4، L3 حوالي 15، الرام 100 نانوثانية، قراءة عشوائية من SSD حوالي 16 ميكروثانية، بحث على قرص صلب 10 مللي ثانية، ورحلة ذهاب وعودة على الإنترنت 150 مللي ثانية. الفرق بين الرام والـ SSD حوالي 160 مرة، وبين الرام والقرص الصلب 100,000 مرة. عشان كده الكاش والمعالجة المتوازية وترتيب الوصول للذاكرة بيفرقوا أكتر من سرعة المعالج نفسه.',
    en: 'Approximate latency numbers: L1 inside the core is 1 ns (about 4 cycles), L2 near 4, L3 near 15, RAM 100 ns, a random read from an SSD about 16 µs, a seek on a spinning disk 10 ms, and an internet round trip 150 ms. RAM against SSD is roughly 160 times, RAM against a spinning disk 100,000 times. That is why caching, prefetching and memory access order matter more than raw clock speed.'
  },
  tryThis: {
    ar: '<b>جرّب:</b> نزّل من L1 لحد الشبكة وشوف «لو الـ L1 كان ثانية واحدة» باقي المستويات بتاخد قد إيه — هنا الإحساس بالفرق بيبان.',
    en: '<b>Try this:</b> step from L1 down to the network and read the "if L1 were one second" column: that is where the gap becomes human-sized.'
  },
  schematic: true,
  source: { label: 'Latency numbers every programmer should know (sifive/colin-scott)', url: 'https://colin-scott.github.io/personal_website/research/interactive_latency.html' },

  init: function (api) {
    var st = api.stage({ ratio: 0.50 });
    // المستويات وزمنها بالنانوثانية (أرقام تقريبية متعارف عليها)
    var LEVELS = [
      { name: { ar: 'L1 كاش', en: 'L1 cache' }, ns: 1 },
      { name: { ar: 'L2 كاش', en: 'L2 cache' }, ns: 4 },
      { name: { ar: 'L3 كاش', en: 'L3 cache' }, ns: 15 },
      { name: { ar: 'الرام', en: 'RAM' }, ns: 100 },
      { name: { ar: 'SSD', en: 'SSD' }, ns: 16000 },
      { name: { ar: 'قرص صلب', en: 'spinning disk' }, ns: 1e7 },
      { name: { ar: 'شبكة (RTT)', en: 'network RTT' }, ns: 1.5e8 }
    ];
    var idx = 3;

    var mLat = api.metric({ label: { ar: 'زمن الوصول', en: 'Latency' } });
    var mAnalogy = api.metric({ label: { ar: 'لو L1 = ثانية', en: 'if L1 were 1 s' } });
    var mOps = api.metric({ label: { ar: 'عمليات في الثانية', en: 'Ops per second' } });

    api.ui.slider(api.panel, {
      label: { ar: 'المستوى', en: 'Level' }, min: 0, max: LEVELS.length - 1, step: 1, value: idx,
      format: function (v) { return api.pick(LEVELS[v].name); }, oninput: function (v) { idx = v; draw(); }
    });

    // تنسيق الزمن بوحدة مقروءة: نانو، ميكرو، مللي
    function fmtNs(ns) {
      if (ns < 1000) return ns.toFixed(ns < 10 ? 0 : 0) + ' ns';
      if (ns < 1e6) return (ns / 1000).toFixed(ns < 1e4 ? 1 : 0) + ' µs';
      return (ns / 1e6).toFixed(ns < 1e7 ? 1 : 0) + ' ms';
    }
    // التمثيل البشري: لو 1 نانوثانية = ثانية واحدة، المستوى ده يبقى كام.
    // المعامل 1:1 — يعني 100 نانوثانية تبقى 100 ثانية.
    function fmtAnalogy(ns) {
      var s = ns; // ثواني لو 1 ns = 1 s
      if (s < 60) return s.toFixed(s < 10 ? 1 : 0) + ' ثانية';
      if (s < 3600) return (s / 60).toFixed(0) + ' دقيقة';
      if (s < 86400) return (s / 3600).toFixed(1) + ' ساعة';
      if (s < 86400 * 365) return (s / 86400).toFixed(0) + ' يوم';
      return (s / (86400 * 365)).toFixed(1) + ' سنة';
    }

    function draw() {
      var ctx = st.ctx, w = st.w, h = st.h;
      ctx.clearRect(0, 0, w, h);
      var bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, '#050a14'); bg.addColorStop(1, '#03060c');
      ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);

      // مقياس لوغاريتمي من 1 ns لـ 150 ms (8.2 مراتب)
      var lo = 0, hi = Math.log10(2e8);
      var bx0 = w * 0.30, bx1 = w * 0.94;
      var rowH = h * 0.115, top = h * 0.10;
      function X(ns) { return bx0 + (Math.log10(Math.max(1, ns)) / hi) * (bx1 - bx0); }

      for (var i = 0; i < LEVELS.length; i++) {
        var y = top + i * rowH, cur = i === idx;
        ctx.fillStyle = 'rgba(120,150,185,0.10)';
        ctx.fillRect(bx0, y, bx1 - bx0, rowH * 0.62);
        ctx.fillStyle = cur ? 'rgba(247,178,63,0.85)' : 'rgba(55,214,194,0.45)';
        ctx.fillRect(bx0, y, Math.max(3, X(LEVELS[i].ns) - bx0), rowH * 0.62);
        ctx.font = '600 10.5px "Noto Kufi Arabic",system-ui,sans-serif';
        ctx.textAlign = 'right';
        ctx.fillStyle = cur ? '#f7b23f' : 'rgba(160,185,215,0.8)';
        ctx.fillText(api.pick(LEVELS[i].name), bx0 - 10, y + rowH * 0.45);
        ctx.textAlign = 'left';
        ctx.font = '600 10px ui-monospace,monospace';
        ctx.fillStyle = cur ? 'rgba(247,178,63,0.95)' : 'rgba(150,175,205,0.75)';
        ctx.fillText(fmtNs(LEVELS[i].ns), Math.min(bx1 + 6, X(LEVELS[i].ns) + 8), y + rowH * 0.45);
        ctx.font = '600 10.5px "Noto Kufi Arabic",system-ui,sans-serif';
      }

      ctx.textAlign = 'left';
      ctx.fillStyle = 'rgba(160,185,215,0.65)';
      ctx.font = '600 10px "Noto Kufi Arabic",system-ui,sans-serif';
      ctx.fillText(api.t('مقياس لوغاريتمي: 1 نانوثانية ← 200 مللي ثانية', 'log scale: 1 ns to 200 ms'), bx0, top + LEVELS.length * rowH + 14);

      var ns = LEVELS[idx].ns;
      mLat.set(fmtNs(ns));
      mAnalogy.set(fmtAnalogy(ns));
      mOps.set(ns < 1e6 ? Math.round(1e9 / ns).toLocaleString('en-US') : Math.round(1 / (ns / 1e9)).toLocaleString('en-US'));
    }

    api.setTakeaway(api.t(
      '<b>الخلاصة:</b> سرعة المعالج مش هي القصة — من فين بتقرأ البيانات هو القصة. الترتيب: كاش، رام، SSD، قرص، شبكة، والفرق بين أولهم وآخرهم ملايين المرات.',
      '<b>Takeaway:</b> Clock speed is not the story; where the data comes from is. Cache, RAM, SSD, disk, network — millions of times between the first and the last.'));

    api.anim(function () { draw(); });
    draw();
  }
});
