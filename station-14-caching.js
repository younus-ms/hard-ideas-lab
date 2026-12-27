LAB.define({
  id: 'caching', num: 14,
  category: 'computing',
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><ellipse cx="12" cy="6.5" rx="7.5" ry="3"/><path d="M4.5 6.5v11c0 1.7 3.4 3 7.5 3s7.5-1.3 7.5-3v-11"/><path d="M4.5 12c0 1.7 3.4 3 7.5 3s7.5-1.3 7.5-3"/></svg>',
  title: { ar: 'الكاش: ليه الطلب السريع بيغيّر كل حاجة', en: 'Caching: why a fast copy changes everything' },
  subtitle: { ar: 'الحوسبة', en: 'Computing' },
  card: { ar: 'لو 95% من الطلبات اتخدمت من الكاش، متوسط الزمن بينزل من 50 مللي لـ 3.5 مللي — رغم إن الكاش مش أسرع بكتير، هو بس بيتسأل أكتر.', en: 'Serve 95% of requests from cache and the average drops from 50 ms to 3.5 ms: the cache is not magically faster, it is simply asked more often.' },
  fact: {
    ar: 'زمن الاستجابة المتوسط = نسبة الإصابة × زمن الكاش + (1 − نسبة الإصابة) × زمن المصدر. الكاش في الذاكرة حوالي 0.1 ميكروثانية، والقرص الصلب حوالي 100 ميكروثانية، وطلب الشبكة عشرات المللي ثانية. عشان كده نسبة إصابة عالية بتخفّض المتوسط بشكل ضخم: عند 90% و50 مللي للمصدر، المتوسط 5 مللي — أي أسرع 10 مرات بمجرد نسخة قريبة.',
    en: 'Average latency = hit rate × cache latency + (1 − hit rate) × origin latency. Memory is about 0.1 µs, a disk about 100 µs, a network round trip tens of milliseconds. A high hit rate therefore collapses the average: at 90% with a 50 ms origin the average is 5 ms, ten times faster, just because a nearby copy exists.'
  },
  tryThis: {
    ar: '<b>جرّب:</b> حرّك نسبة الإصابة من 50% لـ 99% وشوف المتوسط بينزل بسرعة في الأول وبعدين بيبطّأ — التحسينات الأخيرة أغلى.',
    en: '<b>Try this:</b> sweep the hit rate from 50% to 99%. The average falls fast at first and then flattens: the last few points are the expensive ones.'
  },
  schematic: true,
  source: { label: 'Latency numbers every programmer should know (Dean) — memory 0.1 µs, disk 100 µs, network ms', url: 'https://gist.github.com/jboner/2841832' },

  init: function (api) {
    var st = api.stage({ ratio: 0.5 });
    var hit = 0.9, originMs = 50;
    var CACHE_MS = 1;   // زمن الكاش في هذا النموذج (مللي ثانية)

    var mAvg = api.metric({ label: { ar: 'متوسط الزمن', en: 'Average latency' }, unit: 'ms' });
    var mHits = api.metric({ label: { ar: 'طلبات من الكاش', en: 'Served from cache' }, unit: '/ 100' });
    var mSpeed = api.metric({ label: { ar: 'أسرع من غير كاش', en: 'Faster than no cache' }, unit: '×' });

    api.ui.slider(api.panel, {
      label: { ar: 'نسبة الإصابة (hit rate)', en: 'Hit rate' }, min: 0, max: 0.999, step: 0.001, value: hit,
      format: function (v) { return (v * 100).toFixed(1) + '%'; },
      oninput: function (v) { hit = v; draw(); }
    });
    api.ui.slider(api.panel, {
      label: { ar: 'زمن المصدر (قاعدة البيانات)', en: 'Origin latency (database)' }, min: 5, max: 200, step: 5, value: originMs,
      format: function (v) { return v + ' ms'; },
      oninput: function (v) { originMs = v; draw(); }
    });

    function draw() {
      var ctx = st.ctx, w = st.w, h = st.h;
      ctx.clearRect(0, 0, w, h);
      var bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, '#050a14'); bg.addColorStop(1, '#03060c');
      ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);

      var avg = hit * CACHE_MS + (1 - hit) * originMs;

      // request flow
      var cy = h * 0.28;
      var px = w * 0.14, cx = w * 0.44, dx = w * 0.80;
      function box(x, label, color, sub) {
        ctx.strokeStyle = color; ctx.lineWidth = 1.4;
        ctx.fillStyle = color + '14';
        ctx.beginPath();
        if (ctx.roundRect) ctx.roundRect(x - 44, cy - 26, 88, 52, 10); else ctx.rect(x - 44, cy - 26, 88, 52);
        ctx.fill(); ctx.stroke();
        ctx.fillStyle = color;
        ctx.font = '700 11.5px "Noto Kufi Arabic",system-ui,sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(label, x, cy + 2);
        ctx.font = '500 10px system-ui,sans-serif';
        ctx.fillStyle = 'rgba(170,195,220,0.85)';
        ctx.fillText(sub, x, cy + 17);
      }
      box(px, api.t('الطلب', 'request'), '#93a6c0', '');
      box(cx, 'cache', '#37d6c2', CACHE_MS + ' ms');
      box(dx, api.t('المصدر', 'origin'), '#f7b23f', originMs + ' ms');

      ctx.strokeStyle = 'rgba(120,160,200,0.3)';
      ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(px + 46, cy); ctx.lineTo(cx - 46, cy); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(cx + 46, cy); ctx.lineTo(dx - 46, cy); ctx.stroke();

      // hits vs misses as arrows
      ctx.fillStyle = 'rgba(55,214,194,0.9)';
      ctx.font = '600 10.5px "Noto Kufi Arabic",system-ui,sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(api.t('إصابة ' + Math.round(hit * 100) + '%', 'hit ' + Math.round(hit * 100) + '%'), (px + cx) / 2, cy - 12);
      ctx.fillStyle = 'rgba(247,178,63,0.9)';
      ctx.fillText(api.t('فشل ' + Math.round((1 - hit) * 100) + '%', 'miss ' + Math.round((1 - hit) * 100) + '%'), (cx + dx) / 2, cy + 22);

      // latency bars
      var barX = w * 0.16, barW = w * 0.68, baseY = h * 0.60, barH = 22;
      var maxMs = originMs;
      function bar(y, label, value, color) {
        ctx.fillStyle = 'rgba(255,255,255,0.05)';
        ctx.fillRect(barX, y, barW, barH);
        ctx.fillStyle = color;
        ctx.fillRect(barX, y, Math.max(2, barW * (value / maxMs)), barH);
        ctx.font = '600 11px "Noto Kufi Arabic",system-ui,sans-serif';
        ctx.fillStyle = 'rgba(200,220,240,0.95)';
        ctx.textAlign = 'left';
        ctx.fillText(label + '  ' + value.toFixed(1) + ' ms', barX, y - 6);
      }
      bar(baseY, api.t('من الكاش', 'from cache'), CACHE_MS, 'rgba(55,214,194,0.85)');
      bar(baseY + 44, api.t('من المصدر', 'from origin'), originMs, 'rgba(247,178,63,0.85)');
      bar(baseY + 88, api.t('المتوسط الحالي', 'current average'), avg, 'rgba(239,100,114,0.9)');

      // curve of average vs hit rate
      var gx = w * 0.16, gy = h * 0.12, gw = w * 0.68, gh = h * 0.16;
      ctx.strokeStyle = 'rgba(120,160,200,0.25)';
      ctx.beginPath(); ctx.moveTo(gx, gy); ctx.lineTo(gx, gy + gh); ctx.lineTo(gx + gw, gy + gh); ctx.stroke();
      ctx.beginPath();
      for (var i = 0; i <= 100; i++) {
        var hr = i / 100;
        var v = hr * CACHE_MS + (1 - hr) * originMs;
        var x = gx + (i / 100) * gw;
        var y = gy + gh - (v / originMs) * gh;
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = 'rgba(55,214,194,0.9)'; ctx.lineWidth = 1.8; ctx.stroke();
      ctx.fillStyle = '#eaf1fa';
      var mx = gx + hit * gw, my = gy + gh - (avg / originMs) * gh;
      ctx.beginPath(); ctx.arc(mx, my, 4, 0, Math.PI * 2); ctx.fill();

      mAvg.set(avg.toFixed(1));
      mHits.set(String(Math.round(hit * 100)));
      mSpeed.set((originMs / avg).toFixed(1));
    }

    api.setTakeaway(api.t(
      '<b>الخلاصة:</b> الكاش مش سحر: هو بيقصّر المسافة للنسخة. نسبة إصابة عالية بتحوّل معظم الطلبات لزمن صغير، فالمتوسط بينزل بسرعة.',
      '<b>Takeaway:</b> A cache is not magic: it shortens the distance to a copy. A high hit rate turns most requests into a short trip, so the average collapses.'));

    api.anim(function (dt) { draw(); });
    draw();
  }
});
