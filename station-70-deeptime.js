LAB.define({
  id: 'deeptime', num: 70,
  category: 'earth',
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M3 12h18"/><path d="M6 8v8M12 8v8M18 8v8" opacity=".5"/><circle cx="20" cy="12" r="2"/></svg>',
  title: { ar: 'الزمن الجيولوجي: البشر في آخر ثانية', en: 'Deep time: humans in the last second' },
  subtitle: { ar: 'الزمن الجيولوجي', en: 'Geological time' },
  card: { ar: 'الأرض عمرها 4.54 مليار سنة. لو ضغطناها في 24 ساعة، الحياة بتبدأ الساعة 4 صباحًا والبشر بيوصلوا 11:59 و58 ثانية.', en: 'Earth is 4.54 billion years old. Compress that into 24 hours and life starts at 4 am, with humans arriving at 11:59:58 pm.' },
  fact: {
    ar: 'عمر الأرض 4.54 مليار سنة، وأقدم دليل على الحياة (بكتيريا) حوالي 3.5 مليار سنة، وأكسجين الغلاف الجوي من 2.4 مليار سنة، الانفجار الكامبري 541 مليون سنة، انقراض الديناصورات 66 مليون، وأول إنسان حديث حوالي 300 ألف سنة. النسبة: البشر = 0.0066% من تاريخ الأرض. لو ضغطنا 4.54 مليار سنة في 24 ساعة: كل ساعة = 189 مليون سنة، والحياة تبدأ عند 4:36 صباحًا، والكامبري عند 9:09 مساءً، والديناصورات بتنقرض 11:39 مساءً، والبشر بيظهروا 11:59:58 — آخر ثانيتين.',
    en: 'Earth is 4.54 billion years old. The oldest evidence of life, bacteria, is about 3.5 billion years old; atmospheric oxygen dates from 2.4 billion; the Cambrian explosion from 541 million; the dinosaurs died 66 million years ago; modern humans appeared about 300,000 years ago. Humans are 0.0066% of Earth\u2019s history. Compress 4.54 billion years into 24 hours and one hour is 189 million years: life starts at 4:36 am, the Cambrian at 9:09 pm, the dinosaurs vanish at 11:39 pm and humans appear at 11:59:58, in the last two seconds.'
  },
  tryThis: {
    ar: '<b>جرّب:</b> حرّك المؤشر لـ 66 مليون سنة (انقراض الديناصورات) وشوف الساعة بتقول كام.',
    en: '<b>Try this:</b> slide to 66 million years ago, the dinosaur extinction, and read the clock.'
  },
  schematic: true,
  source: { label: 'Age of the Earth 4.54 Ga; geological time scale', url: 'https://en.wikipedia.org/wiki/Geological_history_of_Earth' },

  init: function (api) {
    var st = api.stage({ ratio: 0.48 });
    // الزمن الابتدائي مشتق من موضع الشريط الابتدائي (0.55 على المقياس اللوغاريتمي)
    var ago = Math.pow(10, 0.55 * 9.657) - 1; // سنة مضت

    var mClock = api.metric({ label: { ar: 'الساعة في يوم 24 ساعة', en: 'Clock in a 24-hour day' } });
    var mPct = api.metric({ label: { ar: 'النسبة من تاريخ الأرض', en: 'Share of Earth history' }, unit: '%' });
    var mEvent = api.metric({ label: { ar: 'أقرب حدث', en: 'Nearest event' } });

    // أحداث: السنة (سنة مضت) والاسم
    var EVENTS = [
      { y: 4.54e9, ar: 'تكوّن الأرض', en: 'Earth forms' },
      { y: 3.5e9, ar: 'أقدم حياة', en: 'first life' },
      { y: 2.4e9, ar: 'أكسجين في الجو', en: 'oxygen appears' },
      { y: 541e6, ar: 'انفجار كامبري', en: 'Cambrian explosion' },
      { y: 66e6, ar: 'انقراض الديناصورات', en: 'dinosaurs die' },
      { y: 300e3, ar: 'أول إنسان حديث', en: 'modern humans' }
    ];

    api.ui.slider(api.panel, {
      label: { ar: 'سنة مضت (لوغاريتمي)', en: 'Years ago (log)' }, min: 0, max: 1, step: 0.001, value: 0.55,
      format: function (v) {
        var y = Math.pow(10, v * 9.657) - 1; // من سنة واحدة لـ 4.54 مليار
        if (y >= 1e9) return (y / 1e9).toFixed(2) + ' مليار سنة';
        if (y >= 1e6) return (y / 1e6).toFixed(0) + ' مليون سنة';
        if (y >= 1e3) return (y / 1e3).toFixed(0) + ' ألف سنة';
        return Math.round(y) + ' سنة';
      },
      oninput: function (v) { ago = Math.pow(10, v * 9.657) - 1; draw(); }
    });

    // تحويل سنة مضت لساعة في يوم من 24 ساعة (الأرض عمرها 4.54 مليار = 24 ساعة)
    function clock(y) {
      var frac = 1 - (y / 4.54e9); // 0 = البداية، 1 = الآن
      var hours = frac * 24;
      var hh = Math.floor(hours), mm = Math.floor((hours - hh) * 60), ss = Math.floor(((hours - hh) * 60 - mm) * 60);
      return (hh < 10 ? '0' : '') + hh + ':' + (mm < 10 ? '0' : '') + mm + ':' + (ss < 10 ? '0' : '') + ss;
    }

    function draw() {
      var ctx = st.ctx, w = st.w, h = st.h;
      ctx.clearRect(0, 0, w, h);
      var bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, '#050a14'); bg.addColorStop(1, '#03060c');
      ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);

      var x0 = w * 0.08, x1 = w * 0.94, y = h * 0.52;
      var lo = Math.log10(1e3), hi = Math.log10(4.54e9);
      // المحور من اليسار (4.54 مليار) لليمين (الآن)
      function X(yv) { return x1 - ((Math.log10(Math.max(1e3, yv)) - lo) / (hi - lo)) * (x1 - x0); }

      ctx.strokeStyle = 'rgba(120,160,200,0.35)';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x1, y); ctx.stroke();

      ctx.font = '600 9.5px "Noto Kufi Arabic",system-ui,sans-serif';
      for (var i = 0; i < EVENTS.length; i++) {
        var ex = X(EVENTS[i].y);
        // نبدّل ارتفاع التسمية بين مستويين عشان التسميات المتقاربة متتراكبش
        var lift = 24 + (i % 3) * 18;
        ctx.fillStyle = 'rgba(247,178,63,0.9)';
        ctx.beginPath(); ctx.arc(ex, y, 3.4, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = 'rgba(247,178,63,0.35)';
        ctx.beginPath(); ctx.moveTo(ex, y - 4); ctx.lineTo(ex, y - lift); ctx.stroke();
        ctx.textAlign = 'center';
        ctx.fillStyle = 'rgba(150,175,205,0.8)';
        ctx.fillText(api.t(EVENTS[i].ar, EVENTS[i].en), ex, y - lift - 6);
      }

      // المؤشر
      var cx = X(ago);
      ctx.strokeStyle = '#37d6c2';
      ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.moveTo(cx, y - 10); ctx.lineTo(cx, y + 16); ctx.stroke();
      ctx.fillStyle = '#37d6c2';
      ctx.beginPath(); ctx.arc(cx, y + 16, 5, 0, Math.PI * 2); ctx.fill();

      // ساعة 24 ساعة تحت
      var cy2 = h * 0.84;
      var frac = 1 - ago / 4.54e9;
      ctx.fillStyle = 'rgba(120,150,185,0.15)';
      ctx.fillRect(x0, cy2 - 8, x1 - x0, 16);
      ctx.fillStyle = 'rgba(55,214,194,0.55)';
      ctx.fillRect(x0, cy2 - 8, (x1 - x0) * Math.max(0, frac), 16);
      ctx.textAlign = 'left';
      ctx.fillStyle = 'rgba(160,185,215,0.75)';
      ctx.fillText('00:00', x0, cy2 + 28);
      ctx.textAlign = 'right';
      ctx.fillText('24:00', x1, cy2 + 28);

      mClock.set(clock(ago));
      mPct.set((ago / 4.54e9 * 100).toFixed(3));
      // أقرب حدث للزمن المختار
      var best = EVENTS[0], bd = Infinity;
      for (var k = 0; k < EVENTS.length; k++) {
        var dd = Math.abs(Math.log(EVENTS[k].y) - Math.log(ago));
        if (dd < bd) { bd = dd; best = EVENTS[k]; }
      }
      mEvent.set(api.t(best.ar, best.en));
    }

    api.setTakeaway(api.t(
      '<b>الخلاصة:</b> البشرية كلها آخر ثانيتين في يوم كامل. الزمن الجيولوجي أطول من إن حد يتخيّله — عشان كده بنحس إن الأرض ثابتة.',
      '<b>Takeaway:</b> All of humanity fits in the last two seconds of a full day. Geological time is longer than anyone can picture, which is why the ground feels still.'));

    api.anim(function () { draw(); });
    draw();
  }
});
