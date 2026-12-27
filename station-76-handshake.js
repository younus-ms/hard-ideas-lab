LAB.define({
  id: 'handshake', num: 76,
  category: 'computing',
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M4 6h6M4 12h10M4 18h6"/><path d="M14 6l4 3-4 3"/></svg>',
  title: { ar: 'المصافحة: كل رايحة وجاية بتكلّف وقت', en: 'The handshake: every round trip costs time' },
  subtitle: { ar: 'TCP و TLS', en: 'TCP and TLS' },
  card: { ar: 'قبل أول بايت بيانات، العميل والسيرفر بيتبادلوا رسائل. كل زوج رسائل = زمن ذهاب وعودة واحد.', en: 'Before the first byte of data, client and server exchange messages. Each pair costs one round trip.' },
  fact: {
    ar: 'المصافحة الثلاثية في TCP = رايحة وجاية واحدة (SYN، SYN-ACK، ACK) قبل أي بيانات. TLS 1.3 بيضيف رايحة واحدة، وTLS 1.2 بيضيف رايحتين. فوق ده DNS (رايحة عادة) وTCP للاتصال. النتيجة العملية: موقع على RTT = 150 مللي ثانية (قمر صناعي أو قارة بعيدة) بياخد 3 × 150 = 450 مللي ثانية قبل أول بايت مع TLS 1.3، و600 مللي مع TLS 1.2. على RTT = 1 مللي ثانية (شبكة محلية) الفرق مش محسوس. عشان كده CDNs بتقرّب السيرفر: نص RTT = نص الزمن.',
    en: 'The TCP three-way handshake is one round trip (SYN, SYN-ACK, ACK) before any data. TLS 1.3 adds one more round trip; TLS 1.2 adds two. DNS usually adds another. The practical result: a site at 150 ms RTT, a satellite hop or a distant continent, takes 3 × 150 = 450 ms before the first byte with TLS 1.3 and 600 ms with TLS 1.2. On a 1 ms LAN nobody notices. That is why CDNs move the server closer: half the RTT is half the wait.'
  },
  tryThis: {
    ar: '<b>جرّب:</b> بدّل بين TLS 1.3 و1.2 عند RTT = 150 مللي ثانية — 150 مللي ثانية فرق قبل ما أي بيانات توصل.',
    en: '<b>Try this:</b> switch between TLS 1.3 and 1.2 at 150 ms RTT: a 150 ms difference before any data arrives.'
  },
  schematic: true,
  source: { label: 'TCP three-way handshake and TLS 1.3 one-RTT handshake', url: 'https://en.wikipedia.org/wiki/Handshake_(computing)' },

  init: function (api) {
    var st = api.stage({ ratio: 0.52 });
    var rtt = 40, tls = '13';

    var mTTFB = api.metric({ label: { ar: 'قبل أول بايت', en: 'Time to first byte' }, unit: 'ms' });
    var mRTs = api.metric({ label: { ar: 'عدد الرحلات', en: 'Round trips' } });
    var mDiff = api.metric({ label: { ar: 'مقابل TLS 1.2', en: 'vs TLS 1.2' }, unit: 'ms' });

    api.ui.slider(api.panel, {
      label: { ar: 'زمن الذهاب والعودة RTT', en: 'Round-trip time' }, min: 1, max: 400, step: 1, value: rtt,
      format: function (v) { return v + ' ms'; }, oninput: function (v) { rtt = v; draw(); }
    });
    api.ui.segmented(api.panel, {
      label: { ar: 'الإصدار', en: 'Version' },
      value: '13',
      options: [
        { value: '13', label: { ar: 'TLS 1.3', en: 'TLS 1.3' } },
        { value: '12', label: { ar: 'TLS 1.2', en: 'TLS 1.2' } },
        { value: 'plain', label: { ar: 'بدون تشفير', en: 'plain HTTP' } }
      ],
      onchange: function (v) { tls = v; draw(); }
    });

    // عدد الرحلات قبل أول بايت: TCP = 1، TLS 1.3 = 1، TLS 1.2 = 2
    function trips() { return tls === 'plain' ? 1 : (tls === '13' ? 2 : 3); }

    function draw() {
      var ctx = st.ctx, w = st.w, h = st.h;
      ctx.clearRect(0, 0, w, h);
      var bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, '#050a14'); bg.addColorStop(1, '#03060c');
      ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);

      // خطان رأسيان: العميل على اليسار والسيرفر على اليمين
      var cxL = w * 0.16, cxR = w * 0.84, top = h * 0.14, bot = h * 0.86;
      ctx.strokeStyle = 'rgba(120,160,200,0.45)';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(cxL, top); ctx.lineTo(cxL, bot); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(cxR, top); ctx.lineTo(cxR, bot); ctx.stroke();

      ctx.font = '600 11px "Noto Kufi Arabic",system-ui,sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = 'rgba(200,215,235,0.9)';
      ctx.fillText(api.t('العميل', 'client'), cxL, top - 10);
      ctx.fillText(api.t('السيرفر', 'server'), cxR, top - 10);

      // رسائل المصافحة: كل رحلة سهم لليمين وسهم للشمال
      var n = trips();
      var labels = tls === 'plain' ? [['SYN', 'SYN-ACK + ACK']]
        : (tls === '13' ? [['SYN', 'SYN-ACK'], ['ACK + ClientHello', 'ServerHello + 1st data']]
        : [['SYN', 'SYN-ACK'], ['ACK + ClientHello', 'ServerHello, cert'], ['Finished', 'Finished + data']]);
      var step = (bot - top) / (n + 0.6);
      for (var i = 0; i < n; i++) {
        var y1 = top + (i + 0.4) * step;
        var y2 = y1 + step * 0.5;
        ctx.strokeStyle = 'rgba(55,214,194,0.85)';
        ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.moveTo(cxL, y1); ctx.lineTo(cxR, y1); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(cxR, y2); ctx.lineTo(cxL, y2); ctx.stroke();
        // سهم
        ctx.fillStyle = 'rgba(55,214,194,0.9)';
        ctx.beginPath(); ctx.moveTo(cxR - 2, y1); ctx.lineTo(cxR - 9, y1 - 4); ctx.lineTo(cxR - 9, y1 + 4); ctx.fill();
        ctx.beginPath(); ctx.moveTo(cxL + 2, y2); ctx.lineTo(cxL + 9, y2 - 4); ctx.lineTo(cxL + 9, y2 + 4); ctx.fill();

        ctx.font = '600 9.5px "Noto Kufi Arabic",system-ui,sans-serif';
        ctx.textAlign = 'left';
        ctx.fillStyle = 'rgba(160,185,215,0.8)';
        ctx.fillText(labels[i][0], cxL + 12, y1 - 4);
        ctx.textAlign = 'right';
        ctx.fillStyle = 'rgba(247,178,63,0.85)';
        ctx.fillText(labels[i][1], cxR - 12, y2 - 4);
      }

      var ttfb = trips() * rtt;
      ctx.textAlign = 'center';
      ctx.font = '700 12px "Noto Kufi Arabic",system-ui,sans-serif';
      ctx.fillStyle = '#37d6c2';
      ctx.fillText(api.t('أول بايت بعد ' + ttfb + ' ms', 'first byte after ' + ttfb + ' ms'), w * 0.5, bot + 22);

      mTTFB.set(String(ttfb));
      mRTs.set(String(trips()));
      mDiff.set(String((3 - trips()) * rtt));
    }

    api.setTakeaway(api.t(
      '<b>الخلاصة:</b> الزمن قبل أول بايت = عدد الرحلات × RTT. تقليل رحلة واحدة بيوفر RTT كامل — ولهذا TLS 1.3 أسرع من 1.2 ولهذا السيرفر القريب أسرع.',
      '<b>Takeaway:</b> Time to first byte is round trips times RTT. Removing one round trip saves a full RTT, which is why TLS 1.3 beats 1.2 and a nearby server beats a distant one.'));

    api.anim(function () { draw(); });
    draw();
  }
});
