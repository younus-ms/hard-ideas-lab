LAB.define({
  id: 'bdp', num: 77,
  category: 'computing',
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M3 8h18M3 16h18"/><path d="M7 8v8M17 8v8" opacity=".5"/><path d="M9 12h6"/></svg>',
  title: { ar: 'خط الأنابيب: السرعة مش كل حاجة', en: 'The pipe: speed is not the whole story' },
  subtitle: { ar: 'عرض النطاق × زمن الرحلة', en: 'Bandwidth-delay product' },
  card: { ar: 'خط سريع وطويل بيبقى فيه «هوا» كتير في الطريق: البيانات لازم تستنى تأكيد قبل ما تكمّل.', en: 'A fast, long link holds a lot of data in flight: a sender must wait for acknowledgements before continuing.' },
  fact: {
    ar: 'حاصل ضرب النطاق في الزمن BDP = سرعة الخط × RTT: هو كمية البيانات اللي لازم تكون «في الهوا» عشان الخط يشتغل بكامل سرعته. مثال: 100 ميجابت/ثانية و RTT = 100 مللي ثانية ← 100e6/8 × 0.1 = 1.25 ميجابايت. لو نافذة TCP أقل من كده، السرعة الفعلية = النافذة ÷ RTT مش سرعة الخط. مثال حقيقي: تحميل ملف من قارة تانية بخط 1 جيجابت و RTT = 200 مللي ثانية محتاج نافذة 25 ميجابايت؛ نافذة 64 كيلوبايت بتدّي 2.6 ميجابت/ثانية بس — أقل من 1% من الخط. الحل: نوافذ أكبر (TCP window scaling) أو اتصالات متعددة.',
    en: 'The bandwidth-delay product is link speed times RTT: the amount of data that must be in flight for the link to run at full speed. Example: 100 Mbit/s at 100 ms RTT gives 100e6/8 × 0.1 = 1.25 MB. If the TCP window is smaller, throughput is window divided by RTT, not link speed. A real case: pulling a file across an ocean on a 1 Gbit/s link with 200 ms RTT needs a 25 MB window; a 64 KB window yields only 2.6 Mbit/s, under 1% of the link. The fixes are larger windows (TCP window scaling) or many parallel connections.'
  },
  tryThis: {
    ar: '<b>جرّب:</b> خلّي النافذة 64 كيلوبايت وزوّد الـ RTT — السرعة الفعلية بتنزل رغم إن الخط ثابت.',
    en: '<b>Try this:</b> keep a 64 KB window and raise the RTT. Throughput collapses even though the link never changed.'
  },
  schematic: true,
  source: { label: 'Bandwidth-delay product and TCP windowing', url: 'https://en.wikipedia.org/wiki/Bandwidth-delay_product' },

  init: function (api) {
    var st = api.stage({ ratio: 0.46 });
    var mbps = 100, rttMs = 100, winKB = 64;

    var mBDP = api.metric({ label: { ar: 'المطلوب في الهوا', en: 'Data in flight' }, unit: 'KB' });
    var mThr = api.metric({ label: { ar: 'السرعة الفعلية', en: 'Actual throughput' }, unit: 'Mbit/s' });
    var mPct = api.metric({ label: { ar: 'من سرعة الخط', en: 'Of link speed' }, unit: '%' });

    api.ui.slider(api.panel, {
      label: { ar: 'سرعة الخط', en: 'Link speed' }, min: 1, max: 1000, step: 1, value: mbps,
      format: function (v) { return v + ' Mbit/s'; }, oninput: function (v) { mbps = v; draw(); }
    });
    api.ui.slider(api.panel, {
      label: { ar: 'زمن الذهاب والعودة', en: 'Round-trip time' }, min: 1, max: 400, step: 1, value: rttMs,
      format: function (v) { return v + ' ms'; }, oninput: function (v) { rttMs = v; draw(); }
    });
    api.ui.slider(api.panel, {
      label: { ar: 'نافذة TCP', en: 'TCP window' }, min: 8, max: 1024, step: 8, value: winKB,
      format: function (v) { return v + ' KB'; }, oninput: function (v) { winKB = v; draw(); }
    });

    // BDP بالكيلوبايت = (ميجابت/8) × (RTT بالثانية) × 1000
    function bdpKB() { return (mbps / 8) * (rttMs / 1000) * 1000; }
    // السرعة الفعلية = النافذة ÷ RTT (بالميجابت) — محدودة بسرعة الخط
    function thr() { return Math.min(mbps, (winKB * 8 / 1000) / (rttMs / 1000)); }

    function draw() {
      var ctx = st.ctx, w = st.w, h = st.h;
      ctx.clearRect(0, 0, w, h);
      var bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, '#050a14'); bg.addColorStop(1, '#03060c');
      ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);

      // أنبوب أفقي: طوله يعبّر عن BDP، والمربعات هي البيانات في الهوا
      var x0 = w * 0.08, x1 = w * 0.92, yc = h * 0.46, pipeH = h * 0.16;
      ctx.strokeStyle = 'rgba(120,160,200,0.4)';
      ctx.lineWidth = 2;
      ctx.strokeRect(x0, yc - pipeH / 2, x1 - x0, pipeH);

      var bdp = bdpKB();
      // كم من الأنبوب مليان: نسبة النافذة للـ BDP
      var fill = Math.min(1, winKB / Math.max(1, bdp));
      ctx.fillStyle = fill >= 0.99 ? 'rgba(91,217,122,0.35)' : 'rgba(239,100,114,0.30)';
      ctx.fillRect(x0, yc - pipeH / 2, (x1 - x0) * fill, pipeH);

      // حزم صغيرة داخل الجزء المليان
      var cells = Math.max(1, Math.min(40, Math.round(fill * 40)));
      for (var i = 0; i < cells; i++) {
        var cx = x0 + (i + 0.5) * ((x1 - x0) * fill / cells);
        ctx.fillStyle = 'rgba(55,214,194,0.85)';
        ctx.fillRect(cx - 6, yc - 5, 12, 10);
      }

      ctx.font = '600 10.5px "Noto Kufi Arabic",system-ui,sans-serif';
      ctx.textAlign = 'left';
      ctx.fillStyle = 'rgba(160,185,215,0.75)';
      ctx.fillText(api.t('الخط: ' + mbps + ' Mbit/s · RTT ' + rttMs + ' ms', 'link: ' + mbps + ' Mbit/s · RTT ' + rttMs + ' ms'), x0, yc - pipeH / 2 - 12);
      ctx.fillStyle = fill >= 0.99 ? 'rgba(91,217,122,0.95)' : 'rgba(239,100,114,0.95)';
      ctx.fillText(api.t(fill >= 0.99 ? 'الأنبوب مليان — الخط بيشتغل بكامل سرعته' : 'الأنبوب فاضي — البيانات بتستنى التأكيد',
                         fill >= 0.99 ? 'pipe full: the link runs at full speed' : 'pipe empty: data waits for acknowledgements'), x0, yc + pipeH / 2 + 22);

      // شريط مقارنة
      var bx = w * 0.08, by = h * 0.84, bw = w * 0.84, bh = h * 0.06;
      ctx.fillStyle = 'rgba(120,150,185,0.15)';
      ctx.fillRect(bx, by, bw, bh);
      ctx.fillStyle = 'rgba(247,178,63,0.7)';
      ctx.fillRect(bx, by, bw * Math.min(1, thr() / mbps), bh);
      ctx.strokeStyle = 'rgba(150,175,205,0.5)';
      ctx.strokeRect(bx, by, bw, bh);
      ctx.fillStyle = 'rgba(200,215,235,0.85)';
      ctx.fillText(api.t('السرعة الفعلية ' + thr().toFixed(1) + ' من ' + mbps + ' Mbit/s', 'actual ' + thr().toFixed(1) + ' of ' + mbps + ' Mbit/s'), bx, by - 8);

      mBDP.set(bdp.toFixed(0));
      mThr.set(thr().toFixed(1));
      mPct.set((thr() / mbps * 100).toFixed(1));
    }

    api.setTakeaway(api.t(
      '<b>الخلاصة:</b> السرعة الفعلية = أقل من (النافذة ÷ RTT) ومن سرعة الخط. خط سريع وطويل من غير نافذة كبيرة بيشتغل بجزء صغير من قدرته.',
      '<b>Takeaway:</b> Throughput is the smaller of window over RTT and the link speed. A fast, long link with a small window runs at a fraction of what it could do.'));

    api.anim(function () { draw(); });
    draw();
  }
});
