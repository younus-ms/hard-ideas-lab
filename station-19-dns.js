LAB.define({
  id: 'dns', num: 19,
  category: 'computing',
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17"/><path d="M12 3.5c2.6 2.6 2.6 14 0 17M12 3.5c-2.6 2.6-2.6 14 0 17"/></svg>',
  title: { ar: 'الاسم بيتحوّل لرقم: رحلة الـ DNS', en: 'From name to number: the DNS journey' },
  subtitle: { ar: 'الشبكات', en: 'Networking' },
  card: { ar: 'كل اسم موقع بيتحوّل لعنوان IP عبر سلسلة استعلامات — والكاش بيحوّل الرحلة كاملة لصفر تقريبًا.', en: 'Every domain becomes an IP through a chain of queries — and a cache collapses that whole trip to almost nothing.' },
  fact: {
    ar: 'لما تكتب اسم موقع، الكمبيوتر بيسأل: الكاش المحلي، ثم مُحلّل الـ DNS، ثم سيرفرات الجذر (13 هوية معروفة)، ثم سيرفر النطاق الأعلى (.com)، ثم السيرفر المسؤول عن النطاق نفسه. كل خطوة رحلة شبكة، فالمجموع عشرات أو مئات المللي ثانية. النتيجة بتتخزّن لمدة TTL (مثلًا 300 ثانية)، والطلب التالي بيرجع من الكاش في أقل من مللي ثانية.',
    en: 'Typing a name triggers a chain: the local cache, then the DNS resolver, then a root server (13 known identities), then the top-level domain server (.com), then the authoritative server for that domain. Each step is a network round trip, so the total runs to tens or hundreds of milliseconds. The answer is stored for a TTL (300 seconds, say), and the next lookup returns from cache in under a millisecond.'
  },
  tryThis: {
    ar: '<b>جرّب:</b> اضغط «استعلام» مرة وشوف الرحلة الكاملة، وبعدين فعّل الكاش واضغط تاني — الإجابة بترجع فورًا.',
    en: '<b>Try this:</b> resolve once and watch the full trip, then switch the cache on and resolve again: the answer is immediate.'
  },
  schematic: true,
  source: { label: 'RFC 1034 — Domain names: concepts and facilities', url: 'https://www.rfc-editor.org/rfc/rfc1034' },

  init: function (api) {
    var st = api.stage({ ratio: 0.48 });
    var cached = false;
    var hops = [
      { ar: 'كاش المتصفح', en: 'browser cache', ms: 0.2, color: '#93a6c0' },
      { ar: 'مُحلّل DNS', en: 'DNS resolver', ms: 18, color: '#37d6c2' },
      { ar: 'سيرفر الجذر', en: 'root server', ms: 42, color: '#9a8cf8' },
      { ar: 'سيرفر .com', en: '.com TLD', ms: 34, color: '#4aa8e0' },
      { ar: 'السيرفر المسؤول', en: 'authoritative', ms: 27, color: '#f7b23f' }
    ];
    var progress = 0, resolving = false, totalMs = 0, t = 0;

    var mTime = api.metric({ label: { ar: 'الزمن الكلي', en: 'Total time' }, unit: 'ms' });
    var mHops = api.metric({ label: { ar: 'خطوات تمّت', en: 'Steps done' }, unit: '/ 5' });
    var mState = api.metric({ label: { ar: 'مصدر الإجابة', en: 'Answer from' } });

    api.ui.toggle(api.panel, {
      label: { ar: 'الكاش مفعّل', en: 'Cache' }, value: false,
      onLabel: { ar: 'مفعّل', en: 'on' }, offLabel: { ar: 'مطفأ', en: 'off' },
      onchange: function (v) { cached = v; }
    });
    api.ui.button(api.panel, {
      label: { ar: 'استعلام', en: 'Resolve' },
      onclick: function () { resolving = true; progress = 0; totalMs = 0; }
    });

    function draw() {
      var ctx = st.ctx, w = st.w, h = st.h;
      ctx.clearRect(0, 0, w, h);
      var bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, '#050a14'); bg.addColorStop(1, '#03060c');
      ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);

      var y = h * 0.42;
      var pad = w * 0.09;
      var step = (w - pad * 2) / (hops.length - 1);

      ctx.strokeStyle = 'rgba(120,160,200,0.25)';
      ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.moveTo(pad, y); ctx.lineTo(w - pad, y); ctx.stroke();

      var doneCount = 0;
      hops.forEach(function (hp, i) {
        var x = pad + i * step;
        var active = i < Math.floor(progress) || (progress >= hops.length);
        if (active) doneCount++;
        ctx.beginPath();
        ctx.arc(x, y, 12, 0, Math.PI * 2);
        ctx.fillStyle = active ? hp.color : 'rgba(255,255,255,0.08)';
        ctx.fill();
        ctx.strokeStyle = active ? hp.color : 'rgba(120,160,200,0.35)';
        ctx.lineWidth = 1.4; ctx.stroke();
        ctx.fillStyle = active ? '#04121a' : 'rgba(150,175,205,0.7)';
        ctx.font = '700 10px system-ui,sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(String(i + 1), x, y + 4);

        ctx.font = '600 10.5px "Noto Kufi Arabic",system-ui,sans-serif';
        ctx.fillStyle = active ? 'rgba(210,230,250,0.95)' : 'rgba(140,165,195,0.75)';
        ctx.fillText(api.pick(hp), x, y + 34);
        ctx.font = '500 9.5px system-ui,sans-serif';
        ctx.fillStyle = 'rgba(140,165,195,0.7)';
        ctx.fillText(hp.ms + ' ms', x, y + 48);
      });

      if (resolving) {
        var p = Math.min(1, progress / hops.length);
        var tx = pad + p * (w - pad * 2);
        ctx.beginPath(); ctx.arc(tx, y, 5, 0, Math.PI * 2);
        ctx.fillStyle = '#ffe9b8'; ctx.fill();
      }

      ctx.textAlign = 'center';
      ctx.font = '700 15px "Noto Kufi Arabic",system-ui,sans-serif';
      ctx.fillStyle = cached ? '#5bd97a' : '#f7b23f';
      ctx.fillText(cached
        ? api.t('من الكاش: 0.2 ms — الرحلة كلها اتخطّت', 'from cache: 0.2 ms — the whole trip is skipped')
        : api.t('الزمن التراكمي: ' + totalMs.toFixed(1) + ' ms', 'cumulative: ' + totalMs.toFixed(1) + ' ms'), w / 2, h * 0.80);

      ctx.font = '500 11px "Noto Kufi Arabic",system-ui,sans-serif';
      ctx.fillStyle = 'rgba(150,175,205,0.85)';
      ctx.fillText(api.t('السؤال في كل خطوة: مين مسؤول عن النطاق ده؟', 'each step asks: who is authoritative for this name?'), w / 2, h * 0.88);

      mTime.set(totalMs.toFixed(1));
      mHops.set(String(doneCount));
      mState.set(cached ? api.t('الكاش', 'cache') : api.t('الشبكة', 'network'));
    }

    api.setTakeaway(api.t(
      '<b>الخلاصة:</b> الاسم مش عنوان: هو نتيجة سلسلة استعلامات. الكاش هو اللي بيحوّل الرحلة الكاملة لخطوة واحدة — عشان كده أول زيارة أبطأ من كل اللي بعدها.',
      '<b>Takeaway:</b> A name is not an address but the result of a chain of queries. The cache turns that chain into one step, which is why the first visit is slower than every later one.'));

    api.anim(function (dt) {
      t += dt;
      if (resolving) {
        var speed = cached ? 40 : 2.2;
        progress += dt * speed;
        if (progress <= hops.length) {
          totalMs = 0;
          for (var i = 0; i < Math.floor(progress); i++) totalMs += hops[i].ms;
        } else {
          totalMs = cached ? 0.2 : hops.reduce(function (a, b) { return a + b.ms; }, 0);
          resolving = false;
        }
      }
      draw();
    });
    draw();
  }
});
