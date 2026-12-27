LAB.define({
  id: 'kepler', num: 64,
  category: 'earth',
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><ellipse cx="12" cy="12" rx="9" ry="6"/><circle cx="8" cy="12" r="1.6"/><circle cx="18" cy="10" r="1.2"/></svg>',
  title: { ar: 'كبلر: البعد بيحدد السرعة', en: 'Kepler: distance sets the pace' },
  subtitle: { ar: 'مدارات كبلر', en: 'Kepler orbits' },
  card: { ar: 'المدار الأبعد بياخد وقت أطول: مربع الزمن = مكعب البعد. والقمر بيسبق في الحضيض ويبطأ في الأوج.', en: 'The farther the orbit, the longer the year: the period squared equals the axis cubed. A planet runs fast at perihelion and slow at aphelion.' },
  fact: {
    ar: 'القانون الثالث: T² = a³ (بالسنوات والوحدة الفلكية) — عطارد a = 0.387 ← T = 0.24 سنة، المشتري a = 5.20 ← T = 11.9 سنة، نبتون a = 30.07 ← T = 165 سنة. القانون التاني: القطاع اللي بيقطعه الخط بين الشمس والكوكب متساوي المساحة في أزمنة متساوية، فسرعة الكوكب ∝ 1/r، والسرعة في الحضيض/السرعة في الأوج = (1+e)/(1−e). الأرض e = 0.0167، فسرعتها بتتغير بحوالي 3% بس. مذنّب هالي e = 0.967، وده اللي بيخليه ياخد 76 سنة.',
    en: 'The third law: T² = a³ in years and astronomical units. Mercury at a = 0.387 has T = 0.24 years; Jupiter at 5.20 has 11.9; Neptune at 30.07 has 165. The second law says the line from Sun to planet sweeps equal areas in equal times, so speed goes as 1/r and the perihelion-to-aphelion speed ratio is (1+e)/(1−e). Earth\u2019s e is 0.0167, so its speed varies by only about 3%. Halley\u2019s comet at e = 0.967 takes 76 years.'
  },
  tryThis: {
    ar: '<b>جرّب:</b> خلّي a = 5.2 (المشتري) وشوف T بيطلع 11.9 سنة، بعدين زوّد e لـ 0.8 وشوف السرعة بتتغير قد إيه.',
    en: '<b>Try this:</b> set a = 5.2 for Jupiter and read T = 11.9 years, then push e to 0.8 and watch the speed swing.'
  },
  schematic: true,
  source: { label: 'Kepler\u2019s laws — T² = a³; speed ratio (1+e)/(1−e)', url: 'https://en.wikipedia.org/wiki/Kepler%27s_laws_of_planetary_motion' },

  init: function (api) {
    var st = api.stage({ ratio: 0.46 });
    var a = 1.0, e = 0.3, M = 0; // a بالوحدة الفلكية، e الشذوذ، M الزاوية المتوسطة

    var mT = api.metric({ label: { ar: 'زمن الدورة T', en: 'Period T' }, unit: 'سنة' });
    var mS = api.metric({ label: { ar: 'سرعة الحضيض / الأوج', en: 'Perihelion / aphelion speed' } });
    var mD = api.metric({ label: { ar: 'أقرب / أبعد مسافة', en: 'Closest / farthest' }, unit: 'AU' });

    api.ui.slider(api.panel, {
      label: { ar: 'نصف المحور a', en: 'Semi-major axis a' }, min: 0.2, max: 30, step: 0.1, value: a,
      format: function (v) { return v.toFixed(1) + ' AU'; }, oninput: function (v) { a = v; draw(); }
    });
    api.ui.slider(api.panel, {
      label: { ar: 'الشذوذ e', en: 'Eccentricity e' }, min: 0, max: 0.9, step: 0.01, value: e,
      format: function (v) { return v.toFixed(2); }, oninput: function (v) { e = v; draw(); }
    });

    // حل معادلة كبلر M = E − e·sin E بطريقة نيوتن (5 تكرارات كفاية)
    function keplerE(Mrad, ecc) {
      var E = Mrad;
      for (var i = 0; i < 6; i++) E = E - (E - ecc * Math.sin(E) - Mrad) / (1 - ecc * Math.cos(E));
      return E;
    }

    function draw() {
      var ctx = st.ctx, w = st.w, h = st.h;
      ctx.clearRect(0, 0, w, h);
      var bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, '#050a14'); bg.addColorStop(1, '#03060c');
      ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);

      var cx = w * 0.5, cy = h * 0.5;
      var scale = Math.min(w * 0.42, h * 0.42) / (a * (1 + e) || 1);
      var b = a * Math.sqrt(1 - e * e); // نصف المحور الصغير
      var rx = a * scale, ry = b * scale;
      var fx = cx + e * rx; // الشمس عند البؤرة (منزاحة بمقدار a·e)

      // المدار
      ctx.strokeStyle = 'rgba(120,160,200,0.45)';
      ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2); ctx.stroke();

      // الشمس
      ctx.fillStyle = '#f7b23f';
      ctx.beginPath(); ctx.arc(fx, cy, 6, 0, Math.PI * 2); ctx.fill();

      // موضع الكوكب: E من معادلة كبلر، والموضع من معادلات القطع الناقص
      M += 0.02;
      var E = keplerE(M % (Math.PI * 2), e);
      var px = cx + rx * Math.cos(E);
      var py = cy + ry * Math.sin(E);
      ctx.fillStyle = '#37d6c2';
      ctx.beginPath(); ctx.arc(px, py, 5, 0, Math.PI * 2); ctx.fill();

      // خط الشمس–الكوكب (نصف القطر)
      ctx.strokeStyle = 'rgba(55,214,194,0.35)';
      ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(fx, cy); ctx.lineTo(px, py); ctx.stroke();

      ctx.font = '600 10.5px "Noto Kufi Arabic",system-ui,sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = 'rgba(247,178,63,0.9)';
      ctx.fillText(api.t('الشمس', 'Sun'), fx, cy - 14);

      var T = Math.pow(a, 1.5);
      mT.set(T.toFixed(2));
      mS.set(((1 + e) / (1 - e)).toFixed(2));
      mD.set((a * (1 - e)).toFixed(2) + ' / ' + (a * (1 + e)).toFixed(2));
    }

    api.setTakeaway(api.t(
      '<b>الخلاصة:</b> البعد بيملي السرعة: T² = a³، والكوكب بيسبق في الحضيض ويبطأ في الأوج — عشان كده السنة مش بسرعة واحدة.',
      '<b>Takeaway:</b> Distance dictates pace: T² = a³, and a planet races at perihelion and crawls at aphelion, so a year is not one speed.'));

    api.anim(function () { draw(); });
    draw();
  }
});
