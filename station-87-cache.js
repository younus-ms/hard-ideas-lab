LAB.define({
  id: 'cache', num: 87,
  category: 'computing',
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><ellipse cx="12" cy="6" rx="7" ry="3"/><path d="M5 6v6c0 1.7 3.1 3 7 3s7-1.3 7-3V6"/><path d="M5 12v6c0 1.7 3.1 3 7 3s7-1.3 7-3v-6"/></svg>',
  title: { ar: 'نسبة الكاش بتحدد كل حاجة', en: 'The hit rate decides everything' },
  subtitle: { ar: 'الكاش ونسبة الإصابة', en: 'Cache hit rate' },
  card: { ar: 'لو 90% من الطلبات بقت من الكاش السريع، متوسط الزمن بينزل من 100 مللي ثانية لـ 11 — والفرق مش 10%، ده 9 أضعاف.', en: 'When 90% of requests are served by a fast cache, average latency drops from 100 ms to 11. That is not a 10% win, it is about nine times faster.' },
  fact: {
    ar: 'متوسط الزمن = (نسبة الإصابة × زمن الكاش) + (نسبة الفشل × زمن المصدر). لو الكاش بيرد في 1 مللي ثانية والمصدر في 100: عند إصابة 50% المتوسط 50.5 مللي ثانية، وعند 90% بيبقى 10.9، وعند 99% بيبقى 1.99. عشان كده نسبة الإصابة أهم من سرعة الكاش نفسه، والـ TTL (مدة الصلاحية) هي المقايضة: TTL طويل = إصابة أعلى بس بيانات أقدم. لاحظ إن 1% فشل عند 100 مللي ثانية بيسحب المتوسط لوحده.',
    en: 'Average latency is the hit rate times cache latency plus the miss rate times origin latency. With a 1 ms cache and a 100 ms origin: at 50% hits the average is 50.5 ms, at 90% it is 10.9 ms, at 99% it is 1.99 ms. Hit rate matters more than cache speed, and TTL is the trade: a longer TTL means more hits but staler data. Note how 1% of misses at 100 ms still drags the average.'
  },
  tryThis: {
    ar: '<b>جرّب:</b> حرّك نسبة الإصابة من 90% لـ 99% وشوف متوسط الزمن بينزل للنص — آخر 9% بيعملوا فرق أكبر من أول 90%.',
    en: '<b>Try this:</b> move the hit rate from 90% to 99% and watch the average halve: the last 9% buys more than the first 90%.'
  },
  schematic: true,
  source: { label: 'CPU cache — average memory access time', url: 'https://en.wikipedia.org/wiki/CPU_cache' },

  init: function (api) {
    var st = api.stage({ ratio: 0.46 });
    var hit = 90;
    // أزمنة تقديرية: كاش محلي 1 مللي ثانية، مصدر بعيد 100 مللي ثانية
    var CACHE_MS = 1, ORIGIN_MS = 100;

    var mLat = api.metric({ label: { ar: 'متوسط الزمن', en: 'Average latency' }, unit: 'ms' });
    var mSpeed = api.metric({ label: { ar: 'التحسن', en: 'Speed-up' } });
    var mLoad = api.metric({ label: { ar: 'حمل المصدر', en: 'Origin load' }, unit: '%' });

    api.ui.slider(api.panel, {
      label: { ar: 'نسبة إصابة الكاش', en: 'Cache hit rate' }, min: 0, max: 100, step: 1, value: hit,
      format: function (v) { return v + '%'; }, oninput: function (v) { hit = v; draw(); }
    });

    // متوسط الزمن المرجّح بين الكاش والمصدر
    function avg() { return (hit / 100) * CACHE_MS + (1 - hit / 100) * ORIGIN_MS; }

    function draw() {
      var ctx = st.ctx, w = st.w, h = st.h;
      ctx.clearRect(0, 0, w, h);
      var bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, '#050a14'); bg.addColorStop(1, '#03060c');
      ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);

      // 100 طلب في شبكة 20×5: كل نقطة طلب، أخضر = كاش، أحمر = مصدر
      var cols = 20, rows = 5;
      var gx = w * 0.08, gy = h * 0.12;
      var cw = (w * 0.84) / cols, chh = (h * 0.34) / rows;
      var hitsN = Math.round(hit);
      for (var i = 0; i < cols * rows; i++) {
        var c = i % cols, r = Math.floor(i / cols);
        var isHit = i < hitsN;
        ctx.fillStyle = isHit ? 'rgba(55,214,194,0.75)' : 'rgba(239,100,114,0.8)';
        ctx.fillRect(gx + c * cw, gy + r * chh, cw - 3, chh - 3);
      }
      ctx.font = '600 10.5px "Noto Kufi Arabic",system-ui,sans-serif';
      ctx.textAlign = 'left'; ctx.fillStyle = 'rgba(160,185,215,0.75)';
      ctx.fillText(api.t('100 طلب: ' + hitsN + ' من الكاش، ' + (100 - hitsN) + ' من المصدر',
                         '100 requests: ' + hitsN + ' from cache, ' + (100 - hitsN) + ' from the origin'), gx, gy + rows * chh + 16);

      // مقارنة: مصدر بس (100 ms) مقابل المتوسط الحالي
      var a = avg();
      var bx0 = w * 0.08, bx1 = w * 0.94;
      var bars = [
        { label: api.t('المصدر بس', 'origin only'), v: ORIGIN_MS, tone: 'rgba(120,150,185,0.5)' },
        { label: api.t('بالكاش', 'with cache'), v: a, tone: 'rgba(247,178,63,0.8)' }
      ];
      for (var k = 0; k < bars.length; k++) {
        var y = h * (0.62 + k * 0.16), bh = h * 0.10;
        ctx.fillStyle = 'rgba(120,150,185,0.12)'; ctx.fillRect(bx0, y, bx1 - bx0, bh);
        var len = Math.max(3, (bars[k].v / ORIGIN_MS) * (bx1 - bx0));
        ctx.fillStyle = bars[k].tone; ctx.fillRect(bx0, y, len, bh);
        ctx.textAlign = 'left'; ctx.fillStyle = 'rgba(230,240,255,0.9)';
        ctx.font = '700 11px ui-monospace,monospace';
        ctx.fillText(bars[k].v.toFixed(2) + ' ms', bx0 + len + 8, y + bh * 0.7);
        ctx.font = '600 10.5px "Noto Kufi Arabic",system-ui,sans-serif';
        ctx.textAlign = 'right'; ctx.fillStyle = 'rgba(200,215,235,0.85)';
        ctx.fillText(bars[k].label, bx0 - 8, y + bh * 0.7);
      }

      mLat.set(a.toFixed(2));
      mSpeed.set((ORIGIN_MS / a).toFixed(1) + '×');
      mLoad.set(String(100 - hitsN));
    }

    api.setTakeaway(api.t(
      '<b>الخلاصة:</b> المتوسط هو اللي بيحكم، مش أسرع حالة. نسبة الإصابة هي اللي بتخفضه، وقلة قليلة من الطلبات البطيئة بتسحب المتوسط كله.',
      '<b>Takeaway:</b> The average rules, not the best case. Hit rate is what pulls it down, and a small share of slow misses drags the whole average up.'));

    api.anim(function () { draw(); });
    draw();
  }
});
