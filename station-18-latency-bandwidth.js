LAB.define({
  id: 'latency-bandwidth', num: 18,
  category: 'computing',
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M3 8h18M3 16h18"/><path d="M6 8v8M18 8v8" opacity=".4"/><circle cx="9" cy="12" r="1.4"/><circle cx="15" cy="12" r="1.4"/></svg>',
  title: { ar: 'الزمن المتأخر مش السرعة: عرض النطاق مقابل الكمون', en: 'Latency is not bandwidth' },
  subtitle: { ar: 'الشبكات', en: 'Networking' },
  card: { ar: 'ملف كبير بيتحدد بعرض النطاق، لكن ألف طلب صغير بيتحدد بالكمون — وزيادة السرعة مش بتحل الاتنين.', en: 'A big file is limited by bandwidth, but a thousand small requests are limited by latency, and more speed does not fix both.' },
  fact: {
    ar: 'الكمون (latency) هو زمن الرحلة ذهابًا وعودة، وعرض النطاق (bandwidth) هو كمية البيانات في الثانية. نقل ملف = حجم ÷ عرض النطاق + كمون. طلب واحد صغير: الكمون هو الغالب. ألف طلب متتابع: الزمن = 1000 × الكمون، مهما كان عرض النطاق. عشان كده المواقع بتقلّل عدد الطلبات (دمج الملفات) بدل ما تزوّد السرعة.',
    en: 'Latency is the round-trip time; bandwidth is how much data per second. A transfer costs size ÷ bandwidth plus latency. For one small request, latency dominates. For a thousand sequential requests the time is 1000 × latency, whatever the bandwidth. That is why sites reduce the number of requests instead of buying more speed.'
  },
  tryThis: {
    ar: '<b>جرّب:</b> خلّي الملف 1 كيلوبايت والطلبات 1000 — زوّد عرض النطاق لأقصى حد وشوف الزمن ما اتغيّرش. بعدين كبّر الملف وشوف العكس.',
    en: '<b>Try this:</b> set the file to 1 KB and requests to 1000, then max out the bandwidth: the time barely moves. Now grow the file and watch the opposite happen.'
  },
  schematic: true,
  source: { label: 'Bandwidth-delay product — why round-trip time caps small transfers', url: 'https://en.wikipedia.org/wiki/Bandwidth-delay_product' },

  init: function (api) {
    var st = api.stage({ ratio: 0.5 });
    var sizeKB = 1024, mbps = 50, rttMs = 60, requests = 1;

    var mTotal = api.metric({ label: { ar: 'الزمن الكلي', en: 'Total time' }, unit: 's' });
    var mNet = api.metric({ label: { ar: 'زمن النقل', en: 'Transfer' }, unit: 's' });
    var mLat = api.metric({ label: { ar: 'زمن الكمون', en: 'Latency cost' }, unit: 's' });
    var mLimit = api.metric({ label: { ar: 'المحدد', en: 'Bottleneck' } });

    api.ui.slider(api.panel, {
      label: { ar: 'حجم الملف', en: 'File size' }, min: 0, max: 6, step: 0.1, value: 3,
      format: function (v) { var kb = Math.pow(10, v); return kb >= 1024 ? (kb / 1024).toFixed(1) + ' MB' : Math.round(kb) + ' KB'; },
      oninput: function (v) { sizeKB = Math.pow(10, v); draw(); }
    });
    api.ui.slider(api.panel, {
      label: { ar: 'عرض النطاق', en: 'Bandwidth' }, min: 1, max: 1000, step: 1, value: 50,
      format: function (v) { return v + ' Mbps'; }, oninput: function (v) { mbps = v; draw(); }
    });
    api.ui.slider(api.panel, {
      label: { ar: 'زمن الرحلة (RTT)', en: 'Round-trip time' }, min: 1, max: 300, step: 1, value: 60,
      format: function (v) { return v + ' ms'; }, oninput: function (v) { rttMs = v; draw(); }
    });
    api.ui.slider(api.panel, {
      label: { ar: 'عدد الطلبات', en: 'Requests' }, min: 0, max: 3, step: 0.05, value: 0,
      format: function (v) { return api.fmt(Math.round(Math.pow(10, v))); },
      oninput: function (v) { requests = Math.round(Math.pow(10, v)); draw(); }
    });

    function draw() {
      var ctx = st.ctx, w = st.w, h = st.h;
      ctx.clearRect(0, 0, w, h);
      var bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, '#050a14'); bg.addColorStop(1, '#03060c');
      ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);

      var transferS = (sizeKB * 8) / (mbps * 1000);       // كيلوبايت → كيلوبت → ثانية
      var latencyS = (requests * rttMs) / 1000;
      var total = transferS + latencyS;
      var maxPart = Math.max(transferS, latencyS, 0.0001);

      // pipe visual
      var pipeY = h * 0.26, pipeH = 26;
      var px = w * 0.10, pw = w * 0.80;
      ctx.fillStyle = 'rgba(255,255,255,0.05)';
      ctx.fillRect(px, pipeY, pw, pipeH);
      ctx.strokeStyle = 'rgba(120,160,200,0.35)';
      ctx.strokeRect(px, pipeY, pw, pipeH);
      var fill = Math.min(1, (mbps / 1000));
      var g2 = ctx.createLinearGradient(px, 0, px + pw, 0);
      g2.addColorStop(0, '#37d6c2'); g2.addColorStop(1, '#4aa8e0');
      ctx.fillStyle = g2;
      ctx.fillRect(px, pipeY, pw * fill, pipeH);
      ctx.font = '600 10.5px "Noto Kufi Arabic",system-ui,sans-serif';
      ctx.fillStyle = 'rgba(150,175,205,0.9)';
      ctx.textAlign = 'left';
      ctx.fillText(api.t('سعة الأنبوب = عرض النطاق', 'pipe width = bandwidth'), px, pipeY - 10);
      ctx.fillText(api.t('طول الرحلة = الكمون', 'trip time = latency'), px, pipeY + pipeH + 18);

      // bars
      var barX = w * 0.10, barW = w * 0.80, barY = h * 0.58, barH = 20;
      function bar(y, label, value, color) {
        ctx.fillStyle = 'rgba(255,255,255,0.05)';
        ctx.fillRect(barX, y, barW, barH);
        ctx.fillStyle = color;
        ctx.fillRect(barX, y, Math.max(2, barW * (value / maxPart)), barH);
        ctx.fillStyle = 'rgba(210,228,245,0.95)';
        ctx.font = '600 11px "Noto Kufi Arabic",system-ui,sans-serif';
        ctx.textAlign = 'left';
        ctx.fillText(label + '  ' + value.toFixed(value < 1 ? 3 : 2) + ' s', barX, y - 6);
      }
      bar(barY, api.t('النقل (الحجم ÷ العرض)', 'transfer (size ÷ bandwidth)'), transferS, 'rgba(55,214,194,0.85)');
      bar(barY + 44, api.t('الكمون (طلبات × RTT)', 'latency (requests × RTT)'), latencyS, 'rgba(247,178,63,0.85)');

      ctx.font = '700 15px "Noto Kufi Arabic",system-ui,sans-serif';
      ctx.fillStyle = '#eaf1fa';
      ctx.textAlign = 'left';
      ctx.fillText(api.t('الزمن الكلي: ' + total.toFixed(3) + ' ثانية', 'total time: ' + total.toFixed(3) + ' s'), barX, h * 0.90);

      mLimit.set(latencyS > transferS * 1.2 ? api.t('الكمون', 'latency') : (transferS > latencyS * 1.2 ? api.t('النقل', 'bandwidth') : api.t('الاتنين', 'both')));
      mLimit.tone('#f7b23f');
      mTotal.set(total.toFixed(3));
      mNet.set(transferS.toFixed(3));
      mLat.set(latencyS.toFixed(3));
    }

    api.setTakeaway(api.t(
      '<b>الخلاصة:</b> السرعة بتحل الملفات الكبيرة، والكمون بيتحل بتقليل عدد الرحلات. لو الزمن واقف عند رقم ثابت مهما زوّدت السرعة، المشكلة في الكمون.',
      '<b>Takeaway:</b> Bandwidth fixes big files; latency is fixed by making fewer round trips. If the time stops improving as you add speed, latency is your problem.'));

    api.anim(function (dt) { draw(); });
    draw();
  }
});
