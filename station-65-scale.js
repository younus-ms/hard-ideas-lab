LAB.define({
  id: 'scale', num: 65,
  category: 'earth',
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><circle cx="4" cy="12" r="2"/><circle cx="11" cy="12" r="1.6"/><circle cx="17" cy="12" r="1.2"/><circle cx="22" cy="12" r="1"/></svg>',
  title: { ar: 'مقاس المجموعة الشمسية: مسافة مش سهلة التخيّل', en: 'The scale of the solar system: distances hard to picture' },
  subtitle: { ar: 'مقياس المجموعة الشمسية', en: 'Solar system scale' },
  card: { ar: 'لو الأرض حبة 1 سم، الشمس بتبقى على بعد 118 متر — وقطرها 1.1 متر. المسافات هي الجزء الصعب، مش أحجام الكواكب.', en: 'If Earth were a 1 cm marble the Sun would sit 118 m away and be 1.1 m across. Distance is the hard part, not planet size.' },
  fact: {
    ar: 'الوحدة الفلكية AU = 149.6 مليون كم، وهي متوسط بعد الأرض عن الشمس. الضوء بياخد 8.3 دقيقة للوصول من الشمس للأرض، و4.2 ساعة لنبتون (30 AU). نسبة نصف قطر الشمس (696,000 كم) لبعد الأرض = 1 : 215، فلو الأرض 1 سم فالشمس على بعد 118 متر وقطرها 1.1 متر. مسبار فوياجر 1 بيقطع 17 كم/ث، أي 3.6 AU في السنة تقريبًا، فمحتاج حوالي 8.3 سنة للوصول لنبتون. أقرب نجم (بروكسيما سنتوري) على 4.24 سنة ضوئية = 268,000 AU — أبعد من نبتون بحوالي 9,000 مرة.',
    en: 'An astronomical unit is 149.6 million km, the mean Earth-Sun distance. Light takes 8.3 minutes from the Sun to Earth and 4.2 hours to Neptune at 30 AU. The Sun\u2019s radius (696,000 km) is 1/215 of Earth\u2019s distance, so at 1 cm for Earth the Sun sits 118 m away and measures 1.1 m across. Voyager 1 covers 17 km/s, about 3.6 AU a year, so it needs roughly 8.3 years to reach Neptune. Proxima Centauri is 4.24 light-years away, 268,000 AU, some 9,000 times farther than Neptune.'
  },
  tryThis: {
    ar: '<b>جرّب:</b> حرّك المؤشر من الأرض لنبتون — المسافة بتزيد ×30، وزمن الضوء من 8 دقايق لـ 4 ساعات.',
    en: '<b>Try this:</b> slide from Earth to Neptune: the distance grows thirtyfold and light time from 8 minutes to 4 hours.'
  },
  schematic: true,
  source: { label: 'Astronomical unit and solar system distances — 1 AU = 149.6 million km', url: 'https://en.wikipedia.org/wiki/Astronomical_unit' },

  init: function (api) {
    var st = api.stage({ ratio: 0.44 });
    var dAU = 1;

    // كواكب: الاسم وبعده بالوحدة الفلكية
    var PLANETS = [
      { n: 'عطارد', en: 'Mercury', a: 0.387 },
      { n: 'الزهرة', en: 'Venus', a: 0.723 },
      { n: 'الأرض', en: 'Earth', a: 1 },
      { n: 'المريخ', en: 'Mars', a: 1.524 },
      { n: 'المشتري', en: 'Jupiter', a: 5.203 },
      { n: 'زحل', en: 'Saturn', a: 9.537 },
      { n: 'أورانوس', en: 'Uranus', a: 19.19 },
      { n: 'نبتون', en: 'Neptune', a: 30.07 }
    ];

    var mKm = api.metric({ label: { ar: 'المسافة', en: 'Distance' }, unit: 'مليون كم' });
    var mLight = api.metric({ label: { ar: 'زمن الضوء', en: 'Light time' } });
    var mMarble = api.metric({ label: { ar: 'لو الأرض 1 سم', en: 'Earth = 1 cm' }, unit: 'متر' });

    api.ui.slider(api.panel, {
      label: { ar: 'البعد عن الشمس', en: 'Distance from the Sun' }, min: 0.3, max: 40, step: 0.05, value: dAU,
      format: function (v) { return v.toFixed(2) + ' AU'; }, oninput: function (v) { dAU = v; draw(); }
    });

    function draw() {
      var ctx = st.ctx, w = st.w, h = st.h;
      ctx.clearRect(0, 0, w, h);
      var bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, '#050a14'); bg.addColorStop(1, '#03060c');
      ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);

      var x0 = w * 0.10, x1 = w * 0.95, y = h * 0.52;
      var lo = Math.log10(0.3), hi = Math.log10(40);
      function X(a) { return x0 + ((Math.log10(a) - lo) / (hi - lo)) * (x1 - x0); }

      // المسطرة
      ctx.strokeStyle = 'rgba(120,160,200,0.35)';
      ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x1, y); ctx.stroke();

      // الشمس
      ctx.fillStyle = '#f7b23f';
      ctx.beginPath(); ctx.arc(x0 - 10, y, 7, 0, Math.PI * 2); ctx.fill();

      // الكواكب
      ctx.font = '600 9.5px "Noto Kufi Arabic",system-ui,sans-serif';
      for (var i = 0; i < PLANETS.length; i++) {
        var px = X(PLANETS[i].a);
        ctx.fillStyle = 'rgba(160,185,215,0.85)';
        ctx.beginPath(); ctx.arc(px, y, 3.4, 0, Math.PI * 2); ctx.fill();
        ctx.textAlign = 'center';
        ctx.fillStyle = 'rgba(150,175,205,0.75)';
        ctx.fillText(api.t(PLANETS[i].n, PLANETS[i].en), px, y + 20);
      }

      // المؤشر
      var cx = X(dAU);
      ctx.strokeStyle = '#37d6c2';
      ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.moveTo(cx, y - 26); ctx.lineTo(cx, y + 6); ctx.stroke();
      ctx.fillStyle = '#37d6c2';
      ctx.beginPath(); ctx.arc(cx, y - 26, 5, 0, Math.PI * 2); ctx.fill();
      ctx.textAlign = 'center';
      ctx.font = '700 12px "Noto Kufi Arabic",system-ui,sans-serif';
      ctx.fillStyle = '#37d6c2';
      ctx.fillText(dAU.toFixed(2) + ' AU', cx, y - 40);

      ctx.font = '600 10.5px "Noto Kufi Arabic",system-ui,sans-serif';
      ctx.textAlign = 'left';
      ctx.fillStyle = 'rgba(160,185,215,0.7)';
      ctx.fillText(api.t('المسطرة لوغاريتمية — كل قسم بيضاعف المسافة', 'the ruler is logarithmic: each step doubles the distance'), x0 - 6, h * 0.88);

      mKm.set((dAU * 149.6).toFixed(1));
      var mins = dAU * 149.6e6 / 299792 / 60;
      mLight.set(mins < 60 ? mins.toFixed(0) + ' ' + api.t('دقيقة', 'min') : (mins / 60).toFixed(1) + ' ' + api.t('ساعة', 'h'));
      mMarble.set((dAU * 118).toFixed(0));
    }

    api.setTakeaway(api.t(
      '<b>الخلاصة:</b> الكواكب صغيرة والمسافات هائلة: لو الأرض 1 سم، الشمس على بعد 118 متر — ونبتون على 3.5 كم.',
      '<b>Takeaway:</b> Planets are small and space is vast: with Earth as a 1 cm marble the Sun is 118 m away and Neptune is 3.5 km out.'));

    api.anim(function () { draw(); });
    draw();
  }
});
