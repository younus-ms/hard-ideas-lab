LAB.define({
  // المحطة 2 — الشقّين (Double slit)
  // الفكرة: إلكترونات تُطلق فردًا فردًا تبني نمط تداخل مع الوقت.
  // التفاعل: إطلاق إلكترون/300 إلكترون، إغلاق الشقّ الثاني، تغيير الطول الموجي.
  // الرسم: نقاط تتراكم على الشاشة أمام منحنى الشدة النظري.
  id: 'double-slit', num: 2,
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M6 3v6M6 15v6"/><path d="M12 3v18" opacity=".45"/><path d="M3 12h3"/><circle cx="18" cy="7" r="1"/><circle cx="18" cy="11" r="1"/><circle cx="18" cy="15" r="1"/><circle cx="18" cy="19" r="1"/></svg>',
  title: { ar: 'الشقّين: إلكترون واحد في المرة بيبني تداخل', en: 'Double slit: electrons fired one at a time still interfere' },
  subtitle: { ar: 'طبيعة الموجة والجسيم', en: 'Wave–particle duality' },
  card: { ar: 'أطلقهم فردًا فردًا، وبعد مئات الإلكترونات بيظهر نمط هُدَب تداخل — كل إلكترون بيمرّ من الشقّين مع نفسه.', en: 'Fire them one by one and after a few hundred electrons an interference pattern appears: each electron interferes with itself.' },
  fact: {
    ar: 'لو بعت إلكترونات فردية على شقّين، كل واحد بيوصل نقطة واحدة على الشاشة — لكن توزيع النقاط مع الوقت بيطلع هُدَب تداخل، يعني الإلكترون بيسلوك كموجة بتمر من الشقّين، وبيتسجّل كجسيم في نقطة واحدة. المسافة بين الهُدَب = λL/d، فأي تغيير في الطول الموجي بيغيّر النمط كله. ولو قفلت شقّ، النمط بيروح.',
    en: 'Send electrons through two slits one at a time and each lands as a single dot, yet the dots accumulate into interference fringes: the electron behaves as a wave passing both slits and is detected as one particle at one point. Fringe spacing is λL/d, so changing the wavelength reshapes the whole pattern. Close one slit and the fringes vanish.'
  },
  tryThis: {
    ar: '<b>جرّب:</b> أطلق 300 إلكترون والشقّين مفتوحين، بعدين اقفل شق واحد وامسح الشاشة وأطلق 300 تاني — الفرق بين النمطين هو الدليل.',
    en: '<b>Try this:</b> fire 300 electrons with both slits open, then close one slit, clear the screen and fire 300 more. The difference between the two patterns is the evidence.'
  },
  schematic: true,
  source: { label: 'Tonomura et al., Am. J. Phys. 57 (1989) — electron double-slit build-up', url: 'https://doi.org/10.1119/1.16104' },

  init: function (api) {
    var st = api.stage({ ratio: 0.54 });
    // ثوابت التجربة (حقيقية ومعلنة على الشاشة):
    //   λ = 0.05 nm طول موجة الإلكترون، d = 1000 nm المسافة بين الشقّين،
    //   a = 200 nm عرض الشقّ، L = 1 m المسافة إلى الشاشة.
    // المسافة بين الهُدَب = λL/d = 50 µm، وزاوية أول هُدبة = λ/d.
    var lambda = 0.05;          // nm
    var dSlit = 1000;           // nm
    var aSlit = 200;            // nm
    var Lscreen = 1;            // m
    var oneSlit = false;
    var dots = [];
    var inflight = [];
    var fired = 0;
    var t = 0;
    var autoRate = 2.4;         // electrons per second, the gun runs continuously
    var acc = 0;

    var mFired = api.metric({ label: { ar: 'إلكترونات أُطلقت', en: 'Electrons fired' } });
    var mSpacing = api.metric({ label: { ar: 'المسافة بين الهُدَب', en: 'Fringe spacing' } });
    var mAngle = api.metric({ label: { ar: 'زاوية أول هُدبة', en: 'First fringe angle' } });
    var mState = api.metric({ label: { ar: 'حالة الشقّين', en: 'Slit state' } });

    api.ui.slider(api.panel, {
      label: { ar: 'الطول الموجي للإلكترون', en: 'Electron wavelength' }, min: 0.02, max: 0.12, step: 0.005, value: lambda,
      format: function (v) { return v.toFixed(3) + ' nm'; },
      oninput: function (v) { lambda = v; clear(); }
    });

    api.ui.toggle(api.panel, {
      label: { ar: 'الشقّ التاني', en: 'Second slit' },
      value: false,
      onLabel: { ar: 'مفتوح', en: 'Open' },
      offLabel: { ar: 'مقفول', en: 'Closed' },
      onchange: function (v) { oneSlit = v; clear(); }
    });

    api.ui.button(api.panel, { label: { ar: 'أطلق 300 إلكترون', en: 'Fire 300 electrons' }, onclick: function () { fire(300); } });
    api.ui.button(api.panel, { label: { ar: 'امسح الشاشة', en: 'Clear screen' }, onclick: clear });

    function uMax() { return 4.2 * lambda / dSlit; }

    // شدة الضوء على الشاشة عند sinθ = u:
    //     I(u) = cos²(π d u / λ) · sinc²(π a u / λ)
    // الحد الأول هو تداخل الشقّين (الهُدَب)، والثاني غلاف الشقّ الواحد (sinc).
    // لو كان شقّ واحد فقط يُستخدم الغلاف وحده، فتختفي الهُدَب — وهذا ما يثبته الزر.
    function intensity(u) {
      var arg = Math.PI * dSlit * u / lambda;
      var env = Math.PI * aSlit * u / lambda;
      var sinc = Math.abs(env) < 1e-9 ? 1 : Math.sin(env) / env;
      if (oneSlit) return sinc * sinc;
      return Math.cos(arg) * Math.cos(arg) * sinc * sinc;
    }

    // اختيار موضع وصول الإلكترون بطريقة الرفض (rejection sampling):
    // نسحب زاوية عشوائية ثم نقبلها باحتمال I(u). النتيجة أن كل نقطة على الشاشة
    // تظهر بمعدل يتناسب مع شدة الموجة — أي أن الجسيم الواحد «يتبع» الموجة.
    function sampleU() {
      var um = uMax();
      for (var i = 0; i < 80; i++) {
        var u = (Math.random() * 2 - 1) * um;
        if (Math.random() < intensity(u)) return u;
      }
      return (Math.random() * 2 - 1) * um;
    }

    function clear() {
      dots = []; inflight = []; fired = 0; update(); draw();
    }

    // إطلاق إلكترونات: فوري (لبدء الشاشة بنمط جاهز) أو متحرك (نقطة تعبر من المدفع
    // إلى الشاشة ثم تُضاف إلى النقاط). كل إلكترون = نقطة واحدة فقط.
    function fire(n, instant) {
      for (var i = 0; i < n; i++) {
        var u = sampleU();
        if (instant) { dots.push(u); fired++; }
        else { inflight.push({ u: u, t0: t + i * 0.035, dur: 0.40 }); fired++; }
      }
      if (dots.length > 5200) dots.splice(0, dots.length - 5200);
      update();
    }

    function update() {
      var spacing = lambda * 1e-9 * Lscreen / (dSlit * 1e-9);
      mFired.set(api.fmt(fired));
      mSpacing.set((spacing * 1e6).toFixed(1), 'µm');
      mAngle.set((lambda / dSlit * 1e3).toFixed(3), 'mrad');
      mState.set(api.t(oneSlit ? 'واحد' : 'اتنين', oneSlit ? 'one' : 'two'));
    }

    // الرسم: مدفع، حاجز بشقّين، شاشة، منحنى الشدة النظري (باهت)، النقاط المتراكمة،
    // والإلكترونات المتحركة في الطريق.
    function draw() {
      var ctx = st.ctx, w = st.w, h = st.h;
      ctx.clearRect(0, 0, w, h);
      var bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, '#050a14'); bg.addColorStop(1, '#03060c');
      ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);

      var cy = h / 2;
      var gunX = w * 0.06, barrierX = w * 0.40, screenX = w * 0.80;
      var um = uMax();
      var halfH = h * 0.42;

      // gun
      ctx.fillStyle = 'rgba(120,150,185,0.30)';
      ctx.fillRect(gunX - 12, cy - 26, 24, 52);
      ctx.fillStyle = 'rgba(180,205,230,0.9)';
      ctx.beginPath(); ctx.arc(gunX + 12, cy, 3.6, 0, Math.PI * 2); ctx.fill();
      ctx.font = '500 10px "Noto Kufi Arabic",system-ui,sans-serif';
      ctx.fillStyle = 'rgba(140,165,195,0.85)'; ctx.textAlign = 'center';
      ctx.fillText(api.t('مدفع إلكترونات', 'electron gun'), gunX + 4, cy + 46);

      // barrier with slits
      var gap = Math.max(14, h * 0.075);
      var top = h * 0.07, bottom = h * 0.93;
      var slit1 = cy - gap * 1.9, slit2 = cy + gap * 1.9;
      var wall = 'rgba(125,155,190,0.55)';
      ctx.fillStyle = wall;
      ctx.fillRect(barrierX, top, 7, slit1 - gap * 0.5 - top);
      ctx.fillRect(barrierX, slit1 + gap * 0.5, 7, slit2 - gap - (slit1 + gap * 0.5));
      ctx.fillRect(barrierX, slit2 + gap * 0.5, 7, bottom - (slit2 + gap * 0.5));
      if (oneSlit) {
        ctx.fillStyle = 'rgba(239,100,114,0.85)';
        ctx.fillRect(barrierX - 1, slit2 - gap * 0.5, 9, gap);
      }
      ctx.fillStyle = 'rgba(140,165,195,0.85)';
      ctx.textAlign = 'center';
      ctx.fillText(api.t(oneSlit ? 'شقّ واحد' : 'شقّين', oneSlit ? 'one slit' : 'two slits'), barrierX + 3, top - 8);

      // screen
      ctx.fillStyle = 'rgba(255,255,255,0.045)';
      ctx.fillRect(screenX, h * 0.05, w - screenX - 10, h * 0.90);
      ctx.strokeStyle = 'rgba(255,255,255,0.10)';
      ctx.strokeRect(screenX, h * 0.05, w - screenX - 10, h * 0.90);
      ctx.textAlign = 'right';
      ctx.fillStyle = 'rgba(140,165,195,0.8)';
      ctx.fillText(api.t('الشاشة', 'screen'), w - 14, h * 0.05 - 8);

      // theoretical profile
      ctx.beginPath();
      for (var yy = h * 0.05; yy <= h * 0.95; yy += 2) {
        var u = (cy - yy) / halfH * um;
        var I = intensity(u);
        var xx = screenX + 6 + I * (w - screenX - 26);
        if (yy <= h * 0.05 + 1) ctx.moveTo(xx, yy); else ctx.lineTo(xx, yy);
      }
      ctx.strokeStyle = 'rgba(55,214,194,0.22)';
      ctx.lineWidth = 1.1; ctx.stroke();

      // accumulated hits
      for (var i = 0; i < dots.length; i++) {
        var py = cy - (dots[i] / um) * halfH;
        if (py < h * 0.05 || py > h * 0.95) continue;
        ctx.fillStyle = 'rgba(247,178,63,0.92)';
        ctx.fillRect(screenX + 7 + ((i * 7919) % 13), py, 1.9, 1.9);
      }

      // in-flight electrons
      for (var j = inflight.length - 1; j >= 0; j--) {
        var e = inflight[j];
        var p = (t - e.t0) / e.dur;
        if (p >= 1) { dots.push(e.u); if (dots.length > 5200) dots.shift(); inflight.splice(j, 1); continue; }
        if (p < 0) continue;
        var px = gunX + 12 + (screenX - gunX - 12) * p;
        var slitY = oneSlit ? slit1 : (e.u > 0 ? slit2 : slit1);
        var targetY = cy - (e.u / um) * halfH;
        var pyy = p < 0.55 ? cy + (slitY - cy) * (p / 0.55) : slitY + (targetY - slitY) * ((p - 0.55) / 0.45);
        ctx.fillStyle = 'rgba(120,230,255,0.95)';
        ctx.beginPath(); ctx.arc(px, pyy, 2.4, 0, Math.PI * 2); ctx.fill();
      }

      ctx.textAlign = 'left';
      ctx.font = '600 11.5px "Noto Kufi Arabic",system-ui,sans-serif';
      ctx.fillStyle = 'rgba(160,185,215,0.9)';
      ctx.fillText(api.t('إلكترونات: ', 'electrons: ') + api.fmt(fired), 14, h - 12);
    }

    api.setTakeaway(api.t(
      '<b>الخلاصة:</b> الإلكترون بيتسجّل جسيم واحد كل مرة، لكن مجموعة النقاط بتبني نمط موجة. لو النمط موجود، كل إلكترون لازم يكون «عدّى» من الشقّين مع نفسه.',
      '<b>Takeaway:</b> Each electron is recorded as a single particle, yet the dots build a wave pattern. If the pattern is there, every electron must have gone through both slits at once.'));

    // start from a partially built screen, as in a running experiment
    // نبدأ بشاشة عليها 140 نقطة (تجربة قيد التشغيل) ثم يستمر المدفع بمعدل بطيء،
    // حتى يرى الطالب الهُدَب تتبلور أمامه عند الإطلاق اليدوي.
    fire(140, true);

    api.anim(function (dt) {
      t += dt;
      acc += dt * autoRate;
      while (acc >= 1) { acc -= 1; fire(1); }
      draw();
    });
    update();
    draw();
  }
});
