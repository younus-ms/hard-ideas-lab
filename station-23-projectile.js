LAB.define({
  id: 'projectile', num: 23,
  category: 'physics',
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M3 20h18"/><path d="M3 20C7 8 13 8 21 14"/><circle cx="3.6" cy="19.6" r="1"/></svg>',
  title: { ar: 'الرمية: الهوا بيغيّر كل حاجة', en: 'A throw: air changes everything' },
  subtitle: { ar: 'الحركة', en: 'Motion' },
  card: { ar: 'بزاوية 45° الرمية بتمشي أطول مسافة — لكن مع مقاومة الهوا، الزاوية المثلى بتنزل لحوالي 35–40°.', en: 'At 45° a throw goes furthest in vacuum — but with air resistance the best angle drops to roughly 35–40°.' },
  fact: {
    ar: 'بدون هوا، المدى = v²·sin(2θ)/g، وأقصى مدى عند 45°، ومسارات الرمية قطع مكافئ. مقاومة الهوا بتقلّل المدى وبتخلّي المسار غير متماثل (الهبوط أشد من الصعود)، وبتنزّل الزاوية المثلى. كرة قدم بسرعة 25 م/ث: المدى النظري 64 مترًا، والواقعي أقل بكثير.',
    en: 'Without air the range is v²·sin(2θ)/g, longest at 45°, and the path is a parabola. Air resistance shortens the range, makes the path asymmetric (steeper down than up) and lowers the best angle. A football at 25 m/s has a theoretical range of 64 m and a much shorter real one.'
  },
  tryThis: {
    ar: '<b>جرّب:</b> خلّي الزاوية 45° وسرعة 25 م/ث بدون هوا (64 مترًا)، وبعدين شغّل مقاومة الهوا وشوف الفرق.',
    en: '<b>Try this:</b> set 45° and 25 m/s with no air (64 m), then switch drag on and watch the range drop.'
  },
  schematic: true,
  source: { label: 'Projectile motion — R = v²sin(2θ)/g in vacuum, quadratic drag with air', url: 'https://en.wikipedia.org/wiki/Projectile_motion' },

  init: function (api) {
    var st = api.stage({ ratio: 0.5 });
    var v0 = 25, angle = 45, drag = false;
    var t = 0, paths = { vac: [], air: [] };

    var mRange = api.metric({ label: { ar: 'المدى', en: 'Range' }, unit: 'm' });
    var mMax = api.metric({ label: { ar: 'أقصى ارتفاع', en: 'Max height' }, unit: 'm' });
    var mTime = api.metric({ label: { ar: 'زمن الطيران', en: 'Flight time' }, unit: 's' });

    api.ui.slider(api.panel, {
      label: { ar: 'سرعة الإطلاق', en: 'Launch speed' }, min: 5, max: 60, step: 1, value: v0,
      format: function (v) { return v + ' m/s'; }, oninput: function (v) { v0 = v; simulate(); }
    });
    api.ui.slider(api.panel, {
      label: { ar: 'زاوية الإطلاق', en: 'Launch angle' }, min: 5, max: 85, step: 1, value: angle,
      format: function (v) { return v + '°'; }, oninput: function (v) { angle = v; simulate(); }
    });
    api.ui.toggle(api.panel, {
      label: { ar: 'مقاومة الهوا', en: 'Air resistance' }, value: false,
      onLabel: { ar: 'مفعّلة', en: 'on' }, offLabel: { ar: 'ملغاة', en: 'off' },
      onchange: function (v) { drag = v; simulate(); }
    });

    // محاكاة رقمية بخطوة زمنية صغيرة: بدون هوا مسار مكافئ، ومع الهوا قوة معاكسة تتناسب مع v²
    function simulate() {
      paths.vac = []; paths.air = [];
      var g = 9.81;
      var rad = angle * Math.PI / 180;
      var k = 0.0016;                    // معامل مقاومة الهوا (تقريبي لكرة)
      // بدون هوا
      var vx = v0 * Math.cos(rad), vy = v0 * Math.sin(rad), x = 0, y = 0, tt = 0, dt = 0.01;
      var range = 0, maxH = 0, flight = 0;
      while (y >= 0 && tt < 30) {
        paths.vac.push({ x: x, y: y });
        x += vx * dt; y += vy * dt; vy -= g * dt; tt += dt;
        maxH = Math.max(maxH, y);
      }
      range = x; flight = tt;
      // مع هوا
      vx = v0 * Math.cos(rad); vy = v0 * Math.sin(rad); x = 0; y = 0; tt = 0;
      var rangeAir = 0;
      while (y >= 0 && tt < 30) {
        paths.air.push({ x: x, y: y });
        var speed = Math.sqrt(vx * vx + vy * vy);
        var ax = -k * speed * vx, ay = -k * speed * vy - g;
        vx += ax * dt; vy += ay * dt;
        x += vx * dt; y += vy * dt; tt += dt;
      }
      rangeAir = x;
      mRange.set((drag ? rangeAir : range).toFixed(1));
      mMax.set(maxH.toFixed(1));
      mTime.set(flight.toFixed(2));
      draw();
    }

    function draw() {
      var ctx = st.ctx, w = st.w, h = st.h;
      ctx.clearRect(0, 0, w, h);
      var bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, '#050a14'); bg.addColorStop(1, '#03060c');
      ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);

      var maxX = Math.max(10, Math.max.apply(null, paths.vac.map(function (p) { return p.x; }).concat([1])));
      var maxY = Math.max(5, Math.max.apply(null, paths.vac.map(function (p) { return p.y; }).concat([1])));
      var sx = (w * 0.86) / maxX, sy = (h * 0.70) / maxY;
      var ox = w * 0.08, oy = h * 0.86;

      function P(p) { return { x: ox + p.x * sx, y: oy - p.y * sy }; }

      ctx.strokeStyle = 'rgba(120,160,200,0.3)';
      ctx.beginPath(); ctx.moveTo(ox, oy); ctx.lineTo(w * 0.96, oy); ctx.stroke();

      function drawPath(list, color, width) {
        ctx.beginPath();
        list.forEach(function (p, i) { var q = P(p); if (i === 0) ctx.moveTo(q.x, q.y); else ctx.lineTo(q.x, q.y); });
        ctx.strokeStyle = color; ctx.lineWidth = width; ctx.stroke();
      }
      drawPath(paths.vac, drag ? 'rgba(150,175,205,0.35)' : 'rgba(55,214,194,0.9)', drag ? 1.4 : 2);
      if (drag) drawPath(paths.air, 'rgba(247,178,63,0.95)', 2);

      // launch marker
      ctx.fillStyle = '#eaf1fa';
      ctx.beginPath(); ctx.arc(ox, oy, 4, 0, Math.PI * 2); ctx.fill();

      ctx.font = '600 11px "Noto Kufi Arabic",system-ui,sans-serif';
      ctx.fillStyle = 'rgba(150,175,205,0.9)';
      ctx.textAlign = 'left';
      ctx.fillText(api.t('المسار الرمادي: بدون هوا · البرتقالي: مع الهوا', 'grey path: vacuum · orange: with air'), ox, h * 0.12);
      ctx.fillText(api.t('المسافة (متر)', 'distance (m)'), w * 0.72, oy + 18);
    }

    api.setTakeaway(api.t(
      '<b>الخلاصة:</b> المعادلة المدرسية تفترض عدم وجود هوا. مقاومة الهوا بتقصّر المدى وبتنزّل الزاوية المثلى — وده اللي بيخلّي الرميات الحقيقية أقل بكتير من الحساب.',
      '<b>Takeaway:</b> The textbook formula assumes no air. Drag shortens the range and lowers the best angle, which is why real throws fall far short of the calculation.'));

    simulate();
    api.anim(function (dt) { draw(); });
  }
});
