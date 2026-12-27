LAB.define({
  // المحطة 3 — تمدّد الزمن (Time dilation)
  // الفكرة: ساعة ضوئية متحركة تعدّي أبطأ من ساكنة بنسبة γ.
  // التفاعل: سرعة الساعة من 0 إلى 0.99c.
  // الرسم: ساعتان بمرآتين وشعاع ضوء، مع عدّاد ثوانٍ وساعة تناظرية لكل واحدة.
  id: 'time-dilation', num: 3,
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="8.4"/><path d="M12 7.4V12l3 2"/><path d="M3.2 3.6 5.6 6M20.8 3.6 18.4 6"/></svg>',
  title: { ar: 'تمدّد الزمن: الساعة المتحركة أبطأ', en: 'Time dilation: a moving clock runs slow' },
  subtitle: { ar: 'النسبية الخاصة', en: 'Special relativity' },
  card: { ar: 'كل ما سرعتك تقرب من سرعة الضوء، ساعتك تعدّي أبطأ من ساعة ساكنة — مش عطل، ده طبيعة الزمن.', en: 'The closer your speed gets to light speed, the slower your clock ticks next to a stationary one. Not a fault: that is how time behaves.' },
  fact: {
    ar: 'في ساعة ضوئية، شعاع بيرتد بين مرآتين، وكل ارتداد = «تكة». لو الساعة بتتحرك أفقيًا، الشعاع لازم يمشي مسار مايل أطول بنفس سرعة الضوء، فالتكة بتاخد وقت أطول بمعامل γ = 1/√(1−v²/c²). عند 0.6c كل ثانية عندك = 1.25 ثانية عند الساكن، وعند 0.99c = 7.09 ثانية. الساعة اللي معاك دايمًا عادية؛ الأبطأ هو اللي بيتقارن بغيرك.',
    en: 'In a light clock a pulse bounces between two mirrors, one bounce being one tick. Move the clock sideways and the pulse must travel a longer diagonal path at the same speed of light, so each tick takes longer by γ = 1/√(1−v²/c²). At 0.6c your second equals 1.25 seconds on the stationary clock; at 0.99c it equals 7.09. The clock travelling with you always feels normal; the slowness shows up in the comparison.'
  },
  tryThis: {
    ar: '<b>جرّب:</b> خلّي السرعة 0 وشوف الساعتين متطابقتين، وبعدين اسحب لـ 0.9c وراقب عدّاد الساعة المتحركة وهو بيتأخر.',
    en: '<b>Try this:</b> set the speed to 0 and watch the two clocks agree, then drag to 0.9c and watch the moving counter fall behind.'
  },
  schematic: true,
  source: { label: 'Encyclopaedia Britannica — time dilation', url: 'https://www.britannica.com/science/time-dilation' },

  init: function (api) {
    var st = api.stage({ ratio: 0.56 });
    var v = 0.6, playing = true;
    // هندسة الساعة الضوئية: المسافة بين المرآتين clockH بكسل.
    // سرعة الضوء على الشاشة cScreen = 2 × clockH بكسل/ثانية، أي أن الساعة الساكنة
    // تُكمل «تكة» كل نصف ثانية — فالزمن على الشاشة مضبوط على 1 ثانية لكل ذبذبة كاملة.
    // هذا الاختيار ليس عشوائيًا: هو ما يجعل الرقم على الشاشة مطابقًا لمعادلة γ.
    var clockH = 74;
    var cScreen = 2 * clockH;            // px/s: one tick per second at rest
    var rest = { y: clockH * 0.5, dir: 1, ticks: 0 };
    var mov = { x: 150, y: clockH * 0.5, dir: 1, ticks: 0, trail: [] };

    function gamma() { return 1 / Math.sqrt(1 - v * v); }

    var mGamma = api.metric({ label: { ar: 'معامل γ', en: 'Lorentz factor γ' } });
    var mRest = api.metric({ label: { ar: 'زمن الساعة الساكنة', en: 'Rest clock time' }, unit: 's' });
    var mMov = api.metric({ label: { ar: 'زمن الساعة المتحركة', en: 'Moving clock time' }, unit: 's' });
    var mLag = api.metric({ label: { ar: 'الفارق', en: 'Difference' } });

    api.ui.slider(api.panel, {
      label: { ar: 'سرعة الساعة (نسبة من سرعة الضوء)', en: 'Clock speed (fraction of c)' },
      min: 0, max: 0.99, step: 0.01, value: v,
      format: function (x) { return x.toFixed(2) + ' c'; },
      oninput: function (x) { v = x; update(); draw(); }
    });

    var playBtn = api.ui.button(api.panel, {
      label: { ar: 'إيقاف مؤقت', en: 'Pause' },
      onclick: function () {
        playing = !playing;
        playBtn.setLabel(playing ? api.t('إيقاف مؤقت', 'Pause') : api.t('شغّل', 'Play'));
      }
    });

    api.ui.button(api.panel, {
      label: { ar: 'تصفير العدّادات', en: 'Reset counters' },
      onclick: function () {
        rest.ticks = 0; mov.ticks = 0; mov.trail = []; rest.y = clockH * 0.5; mov.y = clockH * 0.5; rest.dir = 1; mov.dir = 1;
        update(); draw();
      }
    });

    function update() {
      var g = gamma();
      mGamma.set(g.toFixed(3));
      mRest.set(String(rest.ticks));
      mMov.set(String(mov.ticks));
      mLag.set(((1 - 1 / g) * 100).toFixed(1), '%');
      mGamma.tone(g > 2 ? '#f7b23f' : '');
    }

    // الفيزياء الفعلية للمحاكاة (وليست معادلة نُعيد كتابتها):
    //   الساعة الساكنة: الشعاع يتحرك رأسيًا بسرعة cScreen → تكة كل ثانية.
    //   الساعة المتحركة: تتحرك أفقيًا بسرعة vx = v·cScreen، ولأن سرعة الضوء ثابتة
    //   تبقى المركبة الرأسية vy = cScreen·√(1−v²). زمن التكة = 2·clockH/vy
    //   = γ × زمن الساكنة. أي أن تمدّد الزمن يظهر من الهندسة نفسها، لا من ضرب في γ.
    function step(dt) {
      rest.y += rest.dir * cScreen * dt;
      if (rest.y >= clockH) { rest.y = clockH; rest.dir = -1; rest.ticks++; }
      if (rest.y <= 0) { rest.y = 0; rest.dir = 1; rest.ticks++; }

      var vx = v * cScreen;
      var vy = cScreen * Math.sqrt(Math.max(0, 1 - v * v));
      mov.x += vx * dt;
      mov.y += mov.dir * vy * dt;
      if (mov.y >= clockH) { mov.y = clockH; mov.dir = -1; mov.ticks++; }
      if (mov.y <= 0) { mov.y = 0; mov.dir = 1; mov.ticks++; }
      mov.trail.push({ x: mov.x, y: mov.y });
      if (mov.trail.length > 300) mov.trail.shift();
      if (mov.x > st.w - 190) { mov.x = 140; mov.trail = []; }
    }

    // الرسم: مساران (ساكن/متحرك)، مرآتان لكل ساعة، الشعاع ككرة متوهجة،
    // مسار متعرّج للساعة المتحركة، وساعة تناظرية يدور عقربها بتكة واحدة لكل ثانية.
    function draw() {
      var ctx = st.ctx, w = st.w, h = st.h;
      ctx.clearRect(0, 0, w, h);
      var bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, '#050a14'); bg.addColorStop(1, '#03060c');
      ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);

      var lanes = [
        { top: h * 0.03, still: true },
        { top: h * 0.50, still: false }
      ];
      var laneH = h * 0.47;

      lanes.forEach(function (ln) {
        var cx = ln.still ? Math.max(150, w * 0.26) : mov.x;
        var baseY = ln.top + (laneH - clockH) / 2;

        ctx.strokeStyle = 'rgba(120,155,195,0.22)';
        ctx.lineWidth = 1;
        ctx.strokeRect(0.5, ln.top, w - 1, laneH);
        ctx.font = '600 11px "Noto Kufi Arabic",system-ui,sans-serif';
        ctx.fillStyle = 'rgba(150,175,205,0.9)';
        ctx.textAlign = 'right';
        ctx.fillText(ln.still ? api.t('ساعة ساكنة (v = 0)', 'clock at rest (v = 0)')
          : api.t('ساعة متحركة', 'moving clock') + ' · v = ' + v.toFixed(2) + ' c', w - 14, ln.top + 18);

        // mirrors
        ctx.strokeStyle = 'rgba(185,210,235,0.8)';
        ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(cx - 52, baseY); ctx.lineTo(cx + 52, baseY); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(cx - 52, baseY + clockH); ctx.lineTo(cx + 52, baseY + clockH); ctx.stroke();

        var py = baseY + (ln.still ? rest.y : mov.y);
        if (ln.still) {
          ctx.setLineDash([3, 5]);
          ctx.strokeStyle = 'rgba(55,214,194,0.35)';
          ctx.lineWidth = 1;
          ctx.beginPath(); ctx.moveTo(cx, baseY); ctx.lineTo(cx, baseY + clockH); ctx.stroke();
          ctx.setLineDash([]);
        } else {
          ctx.strokeStyle = 'rgba(55,214,194,0.5)';
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          mov.trail.forEach(function (p, i) { if (i === 0) ctx.moveTo(p.x, baseY + p.y); else ctx.lineTo(p.x, baseY + p.y); });
          ctx.stroke();
        }

        var px = ln.still ? cx : mov.x;
        var g = ctx.createRadialGradient(px, py, 0, px, py, 13);
        g.addColorStop(0, 'rgba(247,178,63,0.95)'); g.addColorStop(1, 'rgba(247,178,63,0)');
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(px, py, 13, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#ffe9b8';
        ctx.beginPath(); ctx.arc(px, py, 3.4, 0, Math.PI * 2); ctx.fill();

        // clock face
        var faceX = cx + 110, faceY = baseY + clockH / 2, R = 25;
        ctx.beginPath(); ctx.arc(faceX, faceY, R, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(9,16,27,0.92)'; ctx.fill();
        ctx.strokeStyle = 'rgba(140,170,200,0.55)'; ctx.lineWidth = 1.4; ctx.stroke();
        for (var k = 0; k < 12; k++) {
          var a = k * Math.PI / 6;
          ctx.beginPath();
          ctx.moveTo(faceX + Math.cos(a) * (R - 5), faceY + Math.sin(a) * (R - 5));
          ctx.lineTo(faceX + Math.cos(a) * (R - 1.5), faceY + Math.sin(a) * (R - 1.5));
          ctx.strokeStyle = 'rgba(120,150,180,0.55)'; ctx.lineWidth = 1; ctx.stroke();
        }
        var ticks = ln.still ? rest.ticks : mov.ticks;
        var hand = ticks * Math.PI / 30 - Math.PI / 2;
        ctx.beginPath(); ctx.moveTo(faceX, faceY);
        ctx.lineTo(faceX + Math.cos(hand) * (R - 7), faceY + Math.sin(hand) * (R - 7));
        ctx.strokeStyle = ln.still ? '#37d6c2' : '#f7b23f'; ctx.lineWidth = 2.2; ctx.stroke();

        ctx.textAlign = 'center';
        ctx.font = '700 12.5px "Noto Kufi Arabic",system-ui,sans-serif';
        ctx.fillStyle = ln.still ? '#37d6c2' : '#f7b23f';
        ctx.fillText(ticks + ' s', faceX, faceY + R + 19);
      });

      ctx.textAlign = 'left';
      ctx.font = '600 11.5px "Noto Kufi Arabic",system-ui,sans-serif';
      ctx.fillStyle = 'rgba(160,185,215,0.9)';
      ctx.fillText('γ = ' + gamma().toFixed(3), 14, 18);
    }

    api.setTakeaway(api.t(
      '<b>الخلاصة:</b> الزمن مش ساعة كونية واحدة للكل: ساعة بتتحرك أسرع منك بتعدّي أبطأ، بمعامل γ اللي بيكبر كل ما v تقرب من c.',
      '<b>Takeaway:</b> There is no single universal clock: a clock moving relative to you ticks slower by the factor γ, which grows as v approaches c.'));

    // pre-roll so the experiment is already running when it opens
    // تشغيل مسبق 2.6 ثانية حتى تظهر الساعتان وهما تعملان (لا صفر على الشاشة عند الفتح).
    for (var i = 0; i < 130; i++) step(0.02);

    api.anim(function (dt) {
      if (playing) { step(Math.min(dt, 0.05)); update(); }
      draw();
    });
    update();
    draw();
  }
});
