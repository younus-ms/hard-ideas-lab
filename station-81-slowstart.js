LAB.define({
  id: 'slowstart', num: 81,
  category: 'computing',
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M3 19h4v-3h4v-4h4V8h5"/><path d="M3 19h18" opacity=".4"/></svg>',
  title: { ar: 'ليه التحميل بيبدأ بطيء وبعدين يسرع', en: 'Why a download starts slow, then speeds up' },
  subtitle: { ar: 'بداية TCP البطيئة', en: 'TCP slow start' },
  card: { ar: 'الاتصال بيبدأ بنافذة صغيرة وبيضاعفها كل رحلة ذهاب وعودة، فالسرعة بتتضاعف لحد ما توصل لسعة الخط.', en: 'A connection starts with a small window and doubles it every round trip, so throughput doubles until it fills the link.' },
  fact: {
    ar: 'النافذة الابتدائية في TCP الحديثة 10 حزم (10 × 1460 بايت = 14,600 بايت) حسب RFC 6928. كل رحلة ذهاب وعودة (RTT) بتأكّد اللي اتبعت، فالمُرسل بيضاعف النافذة: 10 ← 20 ← 40 حزمة، وده اسمه «البداية البطيئة» رغم إنها في الحقيقة نمو أُسّي. لما النافذة توصل لعتبة الازدحام (ssthresh) بيبطّأ النمو لزيادة حزمة واحدة كل رحلة. المكسب كبير: تحميل 1 ميجابايت على RTT = 50 ms بياخد 16 رحلة (0.8 ثانية) بالبداية البطيئة، مقابل 72 رحلة (3.6 ثانية) لو النافذة فضلت 14.6 كيلوبايت.',
    en: 'The initial TCP window is 10 packets (10 x 1460 bytes = 14,600 bytes) per RFC 6928. Every round trip acknowledges what was sent, so the sender doubles the window: 10, then 20, then 40 packets, which is why the name slow start undersells it — the growth is exponential. At the congestion threshold (ssthresh) it slows to one extra packet per round trip. The gain is large: a 1 MB file at 50 ms RTT takes 16 round trips (0.8 s) with slow start, against 72 round trips (3.6 s) with the window pinned at 14.6 KB.'
  },
  tryThis: {
    ar: '<b>جرّب:</b> اقفل «البداية البطيئة» وشوف عدد الرحلات بيقفز — نفس الخط ونفس الملف، نافذة مش بتكبر.',
    en: '<b>Try this:</b> switch slow start off and watch the round trips jump: same link, same file, a window that never grows.'
  },
  schematic: true,
  source: { label: 'RFC 6928 initial window + RFC 5681 congestion control', url: 'https://en.wikipedia.org/wiki/TCP_congestion_control' },

  init: function (api) {
    var st = api.stage({ ratio: 0.52 });
    var rtt = 50, sizeMB = 1, slow = true;

    // ثوابت من RFC 6928 و RFC 5681: أكبر حجم مقطع 1460 بايت،
    // النافذة الابتدائية 10 مقاطع، وعتبة الازدحام الافتراضية 64 كيلوبايت.
    var MSS = 1460, IW = 10 * MSS, SSTHRESH = 64 * 1024;

    var mRounds = api.metric({ label: { ar: 'عدد الرحلات', en: 'Round trips' } });
    var mTime = api.metric({ label: { ar: 'الزمن الكلي', en: 'Total time' }, unit: 'ms' });
    var mWin = api.metric({ label: { ar: 'آخر نافذة', en: 'Final window' }, unit: 'KB' });

    api.ui.slider(api.panel, {
      label: { ar: 'زمن الذهاب والعودة', en: 'Round-trip time' }, min: 10, max: 300, step: 5, value: rtt,
      format: function (v) { return v + ' ms'; }, oninput: function (v) { rtt = v; draw(); }
    });
    api.ui.slider(api.panel, {
      label: { ar: 'حجم الملف', en: 'File size' }, min: 0.25, max: 8, step: 0.25, value: sizeMB,
      format: function (v) { return v.toFixed(2) + ' MB'; }, oninput: function (v) { sizeMB = v; draw(); }
    });
    api.ui.toggle(api.panel, {
      label: { ar: 'البداية البطيئة', en: 'Slow start' }, value: true,
      onLabel: { ar: 'النافذة بتتضاعف', en: 'window doubles' }, offLabel: { ar: 'نافذة ثابتة', en: 'window fixed' },
      onchange: function (v) { slow = v; draw(); }
    });

    // حساب الرحلات: كل رحلة تبعت النافذة الحالية، والنافذة بتتضاعف
    // (أو بتزيد مقطع واحد فوق العتبة). لو البداية البطيئة مقفولة النافذة
    // بتفضل عند القيمة الابتدائية.
    function plan() {
      var target = sizeMB * 1024 * 1024, sent = 0, cwnd = IW, rounds = 0, series = [];
      while (sent < target && rounds < 400) {
        var chunk = Math.min(cwnd, target - sent);
        sent += chunk; rounds++;
        series.push({ round: rounds, sent: sent, cwnd: cwnd });
        if (slow) cwnd = cwnd < SSTHRESH ? Math.min(cwnd * 2, SSTHRESH) : cwnd + MSS;
      }
      return { rounds: rounds, series: series, win: cwnd };
    }

    function draw() {
      var ctx = st.ctx, w = st.w, h = st.h;
      ctx.clearRect(0, 0, w, h);
      var bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, '#050a14'); bg.addColorStop(1, '#03060c');
      ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);

      var p = plan();
      var target = sizeMB * 1024 * 1024;
      var gx0 = w * 0.14, gx1 = w * 0.94, gy0 = h * 0.82, gyT = h * 0.16;
      function X(r) { return gx0 + (r / Math.max(1, p.rounds)) * (gx1 - gx0); }
      function Y(b) { return gy0 - (b / target) * (gy0 - gyT); }

      ctx.strokeStyle = 'rgba(120,160,200,0.3)'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(gx0, gy0); ctx.lineTo(gx1, gy0); ctx.moveTo(gx0, gy0); ctx.lineTo(gx0, gyT); ctx.stroke();

      // عتبة الازدحام: فوقها النمو بيبطّأ
      if (slow && SSTHRESH < target) {
        var ys = Y(SSTHRESH);
        ctx.setLineDash([4, 4]); ctx.strokeStyle = 'rgba(247,178,63,0.6)';
        ctx.beginPath(); ctx.moveTo(gx0, ys); ctx.lineTo(gx1, ys); ctx.stroke();
        ctx.setLineDash([]);
        ctx.font = '600 10px "Noto Kufi Arabic",system-ui,sans-serif';
        ctx.fillStyle = 'rgba(247,178,63,0.85)'; ctx.textAlign = 'left';
        ctx.fillText(api.t('عتبة الازدحام 64 KB', 'ssthresh 64 KB'), gx0 + 6, ys - 6);
      }

      // سلّم التحميل التراكمي: خط منحدر مع كل رحلة
      ctx.beginPath(); ctx.moveTo(gx0, gy0);
      for (var i = 0; i < p.series.length; i++) {
        var x = X(p.series[i].round - 1), x2 = X(p.series[i].round), y = Y(p.series[i].sent);
        ctx.lineTo(x, y); ctx.lineTo(x2, y);
      }
      ctx.strokeStyle = '#37d6c2'; ctx.lineWidth = 2.4; ctx.lineJoin = 'round'; ctx.stroke();

      // نقط عند نهاية كل رحلة
      ctx.fillStyle = 'rgba(55,214,194,0.9)';
      for (var j = 0; j < p.series.length; j++) {
        ctx.beginPath(); ctx.arc(X(p.series[j].round), Y(p.series[j].sent), 2, 0, Math.PI * 2); ctx.fill();
      }

      ctx.font = '600 10.5px "Noto Kufi Arabic",system-ui,sans-serif';
      ctx.textAlign = 'left'; ctx.fillStyle = 'rgba(160,185,215,0.75)';
      ctx.fillText(api.t('المحمّل (MB)', 'downloaded (MB)'), gx0 + 4, gyT - 4);
      ctx.textAlign = 'right'; ctx.fillStyle = 'rgba(200,215,235,0.85)';
      ctx.fillText(sizeMB.toFixed(2) + ' MB', gx1, gyT - 4);
      ctx.textAlign = 'left'; ctx.fillStyle = 'rgba(160,185,215,0.6)';
      ctx.fillText('0', gx0 - 10, gy0 + 4);
      ctx.fillStyle = 'rgba(160,185,215,0.75)';
      ctx.fillText(api.t('الرحلات: 1 ← ' + p.rounds, 'round trips: 1 to ' + p.rounds), gx0 + 4, gy0 + 18);

      mRounds.set(String(p.rounds));
      mTime.set(String(p.rounds * rtt));
      mWin.set((p.win / 1024).toFixed(0));
    }

    api.setTakeaway(api.t(
      '<b>الخلاصة:</b> الاتصال بيبدأ صغير وبيكبر بسرعة مضاعفة كل رحلة. الزمن الكلي = عدد الرحلات × RTT، فالبداية البطيئة بتقلل الرحلات مش بتبطّأ.',
      '<b>Takeaway:</b> A connection starts small and doubles every round trip. Total time is round trips times RTT, so slow start cuts the round trips rather than adding delay.'));

    api.anim(function () { draw(); });
    draw();
  }
});
