LAB.define({
  id: 'pendulum', num: 22,
  category: 'physics',
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M4 4h16"/><path d="M12 4v9"/><circle cx="12" cy="16.5" r="3.2"/></svg>',
  title: { ar: 'البندول: الزمن بيعتمد على الطول بس', en: 'A pendulum: the period depends only on length' },
  subtitle: { ar: 'الحركة الدورية', en: 'Oscillation' },
  card: { ar: 'زمن الذبذبة = 2π√(L/g): الطول هو اللي بيحدده، مش كتلة الكرة ولا سعة الحركة (للسعات الصغيرة).', en: 'Period = 2π√(L/g): length sets it, not the mass of the bob or (for small swings) the amplitude.' },
  fact: {
    ar: 'البندول البسيط زمن ذبذبته الكاملة T = 2π√(L/g) — لاحظ إن الكتلة مش موجودة في المعادلة. عند طول متر واحد على الأرض، T ≈ 2.006 ثانية، وعشان كده الساعات القديمة كانت بتعاير الطول. السعة بتأثر تأثيرًا صغيرًا: عند 15° الزمن بيزيد 0.4% فقط، وعند 45° بحوالي 4%. وعلى القمر (g = 1.62) نفس الطول بيذبذب ببطء 2.46 مرة.',
    en: 'A simple pendulum has period T = 2π√(L/g) — note that the mass does not appear. At one metre on Earth T ≈ 2.006 s, which is why old clocks were adjusted by length. Amplitude matters only slightly: 0.4% at 15°, about 4% at 45°. On the Moon (g = 1.62) the same length swings 2.46 times slower.'
  },
  tryThis: {
    ar: '<b>جرّب:</b> خلّي الطول 1 متر وشوف الزمن 2.006 ثانية، وبعدين بدّل الجاذبية للقمر — نفس الطول، زمن أطول.',
    en: '<b>Try this:</b> set the length to 1 m and read 2.006 s, then switch gravity to the Moon: same length, much longer period.'
  },
  schematic: true,
  source: { label: 'Simple pendulum — T = 2π√(L/g), small-angle approximation', url: 'https://en.wikipedia.org/wiki/Pendulum' },

  init: function (api) {
    var st = api.stage({ ratio: 0.55 });
    var L = 1.0, g = 9.81, amp = 15 * Math.PI / 180;
    var theta = amp, omega = 0, t = 0, swings = 0;

    var mT = api.metric({ label: { ar: 'زمن الذبذبة', en: 'Period' }, unit: 's' });
    var mF = api.metric({ label: { ar: 'التردد', en: 'Frequency' }, unit: 'Hz' });
    var mSwing = api.metric({ label: { ar: 'ذبذبات', en: 'Swings' } });

    api.ui.slider(api.panel, {
      label: { ar: 'طول الخيط', en: 'String length' }, min: 0.2, max: 3, step: 0.05, value: L,
      format: function (v) { return v.toFixed(2) + ' m'; },
      oninput: function (v) { L = v; reset(); }
    });
    api.ui.slider(api.panel, {
      label: { ar: 'سعة الحركة', en: 'Amplitude' }, min: 5, max: 60, step: 1, value: 15,
      format: function (v) { return v + '°'; },
      oninput: function (v) { amp = v * Math.PI / 180; reset(); }
    });
    api.ui.segmented(api.panel, {
      label: { ar: 'الجاذبية', en: 'Gravity' }, value: 'earth',
      options: [
        { value: 'earth', label: { ar: 'الأرض 9.81', en: 'Earth 9.81' } },
        { value: 'moon', label: { ar: 'القمر 1.62', en: 'Moon 1.62' } }
      ],
      onchange: function (v) { g = v === 'moon' ? 1.62 : 9.81; reset(); }
    });

    function reset() { theta = amp; omega = 0; swings = 0; draw(); }

    // الحركة: معادلة البندول الكاملة (بدون تقريب الزاوية الصغيرة) — الزمن الفعلي يقترب من T للمسات الصغيرة
    function step(dt) {
      var alpha = -(g / L) * Math.sin(theta);
      omega += alpha * dt;
      theta += omega * dt;
      if (omega > 0 && theta < 0) { /* نصف ذبذبة */ }
      t += dt;
    }

    function period() { return 2 * Math.PI * Math.sqrt(L / g); }

    function draw() {
      var ctx = st.ctx, w = st.w, h = st.h;
      ctx.clearRect(0, 0, w, h);
      var bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, '#050a14'); bg.addColorStop(1, '#03060c');
      ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);

      var px = w * 0.5, py = h * 0.14;
      var lenPx = Math.min(h * 0.62, w * 0.34) * (L / 3) * 2.2;
      var bx = px + Math.sin(theta) * lenPx;
      var by = py + Math.cos(theta) * lenPx;

      ctx.strokeStyle = 'rgba(120,160,200,0.4)';
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(px - 40, py); ctx.lineTo(px + 40, py); ctx.stroke();

      ctx.strokeStyle = 'rgba(200,220,240,0.85)';
      ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(bx, by); ctx.stroke();

      var gg = ctx.createRadialGradient(bx - 4, by - 4, 2, bx, by, 16);
      gg.addColorStop(0, '#ffe9b8'); gg.addColorStop(1, '#c98d45');
      ctx.fillStyle = gg;
      ctx.beginPath(); ctx.arc(bx, by, 13, 0, Math.PI * 2); ctx.fill();

      // arc of the swing
      ctx.strokeStyle = 'rgba(55,214,194,0.25)';
      ctx.setLineDash([4, 6]);
      ctx.beginPath();
      ctx.arc(px, py, lenPx, Math.PI / 2 - amp, Math.PI / 2 + amp);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.font = '600 11.5px "Noto Kufi Arabic",system-ui,sans-serif';
      ctx.fillStyle = 'rgba(150,175,205,0.9)';
      ctx.textAlign = 'left';
      ctx.fillText(api.t('الطول ' + L.toFixed(2) + ' m · الجاذبية ' + g.toFixed(2) + ' m/s²', 'length ' + L.toFixed(2) + ' m · g = ' + g.toFixed(2)), 14, h - 14);

      mT.set(period().toFixed(3));
      mF.set((1 / period()).toFixed(3));
      mSwing.set(String(swings));
    }

    api.setTakeaway(api.t(
      '<b>الخلاصة:</b> الزمن بيعتمد على الطول والجاذبية فقط: الطول ×4 يعطي زمن ×2. الكتلة مش داخلة في المعادلة أصلًا.',
      '<b>Takeaway:</b> The period depends on length and gravity alone: four times the length doubles the period. Mass never enters the equation.'));

    var lastSign = 1;
    api.anim(function (dt) {
      var h2 = Math.min(dt, 0.02);
      for (var i = 0; i < 4; i++) step(h2 / 4);
      var sign = omega > 0 ? 1 : -1;
      if (sign !== lastSign) { swings++; lastSign = sign; }
      draw();
    });
    draw();
  }
});
