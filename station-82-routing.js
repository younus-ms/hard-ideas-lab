LAB.define({
  id: 'routing', num: 82,
  category: 'computing',
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><circle cx="5" cy="12" r="2"/><circle cx="12" cy="6" r="2"/><circle cx="12" cy="18" r="2"/><circle cx="19" cy="12" r="2"/><path d="M7 12l3-5M7 12l3 5M14 7l3 4M14 17l3-4"/></svg>',
  title: { ar: 'الحزمة بتلف كامrouter قبل ما توصلك', en: 'How many routers a packet crosses' },
  subtitle: { ar: 'التوجيه و TTL', en: 'Routing and TTL' },
  card: { ar: 'كل راوتر بياخد قرار وين يبعت الحزمة بعد كده، وبيقلل عداد TTL بواحد. لو العداد وصل صفر الحزمة بتتموت.', en: 'Every router decides where the packet goes next and decrements TTL by one. At zero the packet is dropped.' },
  fact: {
    ar: 'الحزمة بتمشي قفزة ورا قفزة (hop)، وكل راوتر بيقلل حقل TTL (Time To Live) بواحد. قيمته الافتراضية 64 على لينكس و128 على ويندوز، ولو وصل صفر الراوتر بيرمي الحزمة وبيبعت رسالة ICMP «تجاوز الوقت» — وده بالظبط اللي بيستخدمه traceroute: بيبعت حزم بـ TTL = 1، 2، 3… فكل مرة راوتر جديد يرد. في المتوسط المسافة بين أي جهازين على الإنترنت 10–15 قفزة، وكل قفزة بتضيف زمن معالجة (ميكروثواني في الراوتر السريع، لكن الطابور ممكن يضيف مللي ثواني).',
    en: 'A packet travels hop by hop, and each router decrements the TTL (Time To Live) field by one. Defaults are 64 on Linux and 128 on Windows; at zero the router drops the packet and sends an ICMP time-exceeded message. That is exactly what traceroute exploits: it sends packets with TTL 1, 2, 3 and each new router answers. The average path between two internet hosts is 10-15 hops, and each hop adds processing time, microseconds in a fast router, milliseconds when a queue forms.'
  },
  tryThis: {
    ar: '<b>جرّب:</b> زوّد عدد القفزات لحد ما تعدّي TTL وشوف الحزمة بتموت فين — وده اللي بيحدد «مش بعيد أوي» في traceroute.',
    en: '<b>Try this:</b> raise the hop count past the TTL and watch where the packet dies. That is what a traceroute shows you.'
  },
  schematic: true,
  source: { label: 'IPv4 time to live — Wikipedia', url: 'https://en.wikipedia.org/wiki/Time_to_live' },

  init: function (api) {
    var st = api.stage({ ratio: 0.44 });
    var hops = 12, ttl0 = 64, perHop = 8;
    var t = 0; // موضع الحزمة على المسار (0 إلى عدد القفزات)

    var mTTL = api.metric({ label: { ar: 'TTL عند الهدف', en: 'TTL at the end' } });
    var mTime = api.metric({ label: { ar: 'الزمن الكلي', en: 'Total time' }, unit: 'ms' });
    var mVerdict = api.metric({ label: { ar: 'الحكم', en: 'Verdict' } });

    api.ui.slider(api.panel, {
      label: { ar: 'عدد القفزات (routers)', en: 'Hops (routers)' }, min: 1, max: 40, step: 1, value: hops,
      format: function (v) { return String(v); }, oninput: function (v) { hops = v; draw(); }
    });
    api.ui.slider(api.panel, {
      label: { ar: 'TTL الابتدائي', en: 'Starting TTL' }, min: 8, max: 128, step: 1, value: ttl0,
      format: function (v) { return String(v); }, oninput: function (v) { ttl0 = v; draw(); }
    });
    api.ui.slider(api.panel, {
      label: { ar: 'زمن كل قفزة', en: 'Time per hop' }, min: 1, max: 30, step: 1, value: perHop,
      format: function (v) { return v + ' ms'; }, oninput: function (v) { perHop = v; draw(); }
    });

    function draw() {
      var ctx = st.ctx, w = st.w, h = st.h;
      ctx.clearRect(0, 0, w, h);
      var bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, '#050a14'); bg.addColorStop(1, '#03060c');
      ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);

      var y = h * 0.42;
      var x0 = w * 0.08, x1 = w * 0.94;
      var live = Math.min(hops, ttl0);        // آخر راوتر الحزمة بتوصله
      var dead = hops > ttl0;                 // هل الحزمة ماتت قبل الهدف؟
      var step = (x1 - x0) / (hops + 1);

      // خط المسار
      ctx.strokeStyle = 'rgba(120,160,200,0.35)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x1, y); ctx.stroke();

      // الراوترات: مربع لكل قفزة، الأحمر يعني هنا ماتت الحزمة
      ctx.font = '600 9.5px ui-monospace,monospace';
      for (var i = 1; i <= hops; i++) {
        var x = x0 + i * step;
        var isDead = dead && i === ttl0 + 1;
        ctx.fillStyle = isDead ? 'rgba(239,100,114,0.85)' : 'rgba(120,150,185,0.35)';
        ctx.fillRect(x - 6, y - 6, 12, 12);
        ctx.fillStyle = 'rgba(160,185,215,0.7)';
        ctx.textAlign = 'center';
        ctx.fillText(String(i), x, y + 22);
      }

      // المصدر والهدف
      ctx.fillStyle = 'rgba(55,214,194,0.85)';
      ctx.fillRect(x0 - 7, y - 7, 14, 14);
      ctx.fillStyle = dead ? 'rgba(239,100,114,0.85)' : 'rgba(247,178,63,0.85)';
      ctx.fillRect(x1 + step * 0 + (x1 - x0) / (hops + 1) * 0 - 7 + 0, y - 7, 14, 14);
      ctx.font = '600 10.5px "Noto Kufi Arabic",system-ui,sans-serif';
      ctx.fillStyle = 'rgba(160,185,215,0.8)'; ctx.textAlign = 'center';
      ctx.fillText(api.t('أنت', 'you'), x0, y - 18);
      ctx.fillText(dead ? api.t('ضاعت', 'lost') : api.t('الهدف', 'target'), x1 + step * 0, y - 18);

      // الحزمة المتحركة + TTL المتبقي
      var pos = Math.min(t, live);
      var px = x0 + pos * step;
      var ttlNow = ttl0 - Math.floor(pos);
      ctx.beginPath(); ctx.arc(px, y, 7, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(55,214,194,0.95)'; ctx.fill();
      ctx.fillStyle = '#04121a'; ctx.font = '700 9px ui-monospace,monospace'; ctx.textAlign = 'center';
      ctx.fillText('p', px, y + 3);

      ctx.font = '600 11px "Noto Kufi Arabic",system-ui,sans-serif';
      ctx.fillStyle = 'rgba(55,214,194,0.9)'; ctx.textAlign = 'left';
      ctx.fillText(api.t('TTL = ' + Math.max(0, ttlNow), 'TTL = ' + Math.max(0, ttlNow)), w * 0.08, h * 0.72);
      ctx.fillStyle = 'rgba(160,185,215,0.6)';
      ctx.fillText(api.t('الحزمة بتمشي قفزة ورا قفزة، وكل راوتر بيقلل العداد', 'hop by hop, each router decrements the counter'), w * 0.08, h * 0.86);

      mTTL.set(String(dead ? 0 : ttl0 - hops));
      mTime.set(String(dead ? ttl0 * perHop : hops * perHop));
      mVerdict.set(dead ? api.t('ماتت قبل الهدف', 'dropped on the way') : api.t('وصلت', 'arrived'));
    }

    api.setTakeaway(api.t(
      '<b>الخلاصة:</b> TTL مش مؤقت، ده عدّاد قفزات. بيحمي الشبكة من حزمة بتلف للأبد، وبيخلي traceroute يوريك المسار قفزة قفزة.',
      '<b>Takeaway:</b> TTL is not a timer, it is a hop counter. It stops packets looping forever and it is what lets traceroute show the path hop by hop.'));

    // حركة الحزمة: بتقطع قفزة كل 0.45 ثانية وبتلف من الأول.
    // بنحسب آخر قفزة هنا تاني (مش من جوّه draw) لأن draw عندها نطاق محلي.
    api.anim(function (dt) {
      var lastHop = Math.min(hops, ttl0);
      t += dt / 0.45;
      if (t > lastHop) t = 0;
      draw();
    });
    draw();
  }
});
