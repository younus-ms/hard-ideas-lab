LAB.define({
  id: 'pressure', num: 67,
  category: 'earth',
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M2 20L10 6l4 7 3-4 5 11z"/><circle cx="10" cy="6" r="1"/></svg>',
  title: { ar: 'الضغط الجوي: نص الهواء تحت 5.5 كم', en: 'Atmospheric pressure: half the air sits below 5.5 km' },
  subtitle: { ar: 'الضغط مع الارتفاع', en: 'Pressure with altitude' },
  card: { ar: 'الهواء بيتقل كل ما نطلع: الضغط بيقل أُسّيًا، والمية بتغلي عند حرارة أقل فوق الجبال.', en: 'Air thins as you climb: pressure falls exponentially and water boils cooler on a mountain.' },
  fact: {
    ar: 'الضغط الجوي p = p₀·e^(−h/H)، حيث p₀ = 101.325 كيلوباسكال و H (الارتفاع المقياسي) ≈ 8.4 كم في جو 15°م. عند 5.5 كم الضغط بيبقى نص القيمة عند سطح البحر، وعند قمة إيفرست (8,849 م) حوالي 33 كيلوباسكال — ثلث القيمة. درجة غليان المية بتعتمد على الضغط (كلاوزيوس–كلابيرون): عند 33 كيلوباسكال بتغلي عند 71°م، فالأكل بياخد وقت أطول على الجبال. في الطيران: كابينة الطيارة مضغوطة على ما يعادل 1,800–2,400 م.',
    en: 'Atmospheric pressure follows p = p₀·e^(−h/H) with p₀ = 101.325 kPa and scale height H about 8.4 km in a 15 °C atmosphere. At 5.5 km the pressure is half its sea-level value; on Everest at 8,849 m it is about 33 kPa, a third. Boiling point depends on pressure (Clausius-Clapeyron): at 33 kPa water boils at 71 °C, so cooking takes longer in the mountains. Airliner cabins are pressurised to the equivalent of 1,800–2,400 m.'
  },
  tryThis: {
    ar: '<b>جرّب:</b> اطلع لإيفرست — الضغط بينزل للثلث ودرجة الغليان لـ 71°، وده اللي بيخلي الطبخ صعب فوق.',
    en: '<b>Try this:</b> climb to Everest: pressure drops to a third and boiling point to 71 °C, which is why cooking is hard up there.'
  },
  schematic: false,
  source: { label: 'Barometric formula — p = p₀e^(−h/H); boiling point from Clausius-Clapeyron', url: 'https://en.wikipedia.org/wiki/Barometric_formula' },

  init: function (api) {
    var st = api.stage({ ratio: 0.5 });
    var h = 0; // الارتفاع بالمتر
    var P0 = 101.325, H = 8400; // كيلوباسكال، متر

    var mP = api.metric({ label: { ar: 'الضغط', en: 'Pressure' }, unit: 'kPa' });
    var mFrac = api.metric({ label: { ar: 'نسبة سطح البحر', en: 'Of sea level' }, unit: '%' });
    var mBoil = api.metric({ label: { ar: 'غليان المية', en: 'Water boils at' }, unit: '°C' });

    api.ui.slider(api.panel, {
      label: { ar: 'الارتفاع', en: 'Altitude' }, min: 0, max: 12000, step: 50, value: h,
      format: function (v) { return v.toLocaleString('en-US') + ' م'; }, oninput: function (v) { h = v; draw(); }
    });

    // الضغط عند ارتفاع h: p = p0·e^(−h/H)
    function press(hh) { return P0 * Math.exp(-hh / H); }
    // درجة الغليان من كلاوزيوس–كلابيرون: 1/T = 1/T0 − R·ln(p/p0)/ΔH
    function boil(pp) {
      var T0 = 373.15, Rg = 8.314, dH = 40650;
      var inv = 1 / T0 - (Rg * Math.log(pp / P0)) / dH;
      return 1 / inv - 273.15;
    }

    function draw() {
      var ctx = st.ctx, w = st.w, hh = st.h;
      ctx.clearRect(0, 0, w, hh);
      var bg = ctx.createLinearGradient(0, 0, 0, hh);
      bg.addColorStop(0, '#050a14'); bg.addColorStop(1, '#03060c');
      ctx.fillStyle = bg; ctx.fillRect(0, 0, w, hh);

      var gx0 = w * 0.12, gx1 = w * 0.92, gy0 = hh * 0.84, gyT = hh * 0.14;
      function Y(p) { return gy0 - (p / P0) * (gy0 - gyT); }

      // المحاور
      ctx.strokeStyle = 'rgba(120,160,200,0.3)';
      ctx.beginPath(); ctx.moveTo(gx0, gy0); ctx.lineTo(gx1, gy0); ctx.moveTo(gx0, gy0); ctx.lineTo(gx0, gyT); ctx.stroke();

      // منحنى الضغط مع الارتفاع (الارتفاع على المحور الأفقي)
      ctx.beginPath();
      for (var a = 0; a <= 12000; a += 100) {
        var px = gx0 + (a / 12000) * (gx1 - gx0);
        var py = Y(press(a));
        if (a === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.strokeStyle = '#37d6c2'; ctx.lineWidth = 2.2; ctx.stroke();

      // جبل مرسوم كخط مرجعي + علامات معروفة
      var marks = [
        { a: 0, t: { ar: 'سطح البحر', en: 'sea level' } },
        { a: 8849, t: { ar: 'إيفرست', en: 'Everest' } },
        { a: 2400, t: { ar: 'كابينة طيارة', en: 'cabin' } }
      ];
      ctx.font = '600 9.5px "Noto Kufi Arabic",system-ui,sans-serif';
      for (var i = 0; i < marks.length; i++) {
        var mx = gx0 + (marks[i].a / 12000) * (gx1 - gx0);
        var my = Y(press(marks[i].a));
        ctx.fillStyle = 'rgba(247,178,63,0.9)';
        ctx.beginPath(); ctx.arc(mx, my, 3, 0, Math.PI * 2); ctx.fill();
        ctx.textAlign = 'center';
        ctx.fillStyle = 'rgba(150,175,205,0.75)';
        ctx.fillText(api.t(marks[i].t.ar, marks[i].t.en), mx, gy0 + 16);
      }

      // المؤشر عند الارتفاع الحالي
      var cx = gx0 + (h / 12000) * (gx1 - gx0);
      var cy = Y(press(h));
      ctx.strokeStyle = '#ef6472';
      ctx.setLineDash([4, 4]);
      ctx.beginPath(); ctx.moveTo(cx, gy0); ctx.lineTo(cx, cy); ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = '#ef6472';
      ctx.beginPath(); ctx.arc(cx, cy, 5, 0, Math.PI * 2); ctx.fill();

      ctx.textAlign = 'left';
      ctx.fillStyle = 'rgba(160,185,215,0.75)';
      ctx.fillText(api.t('الارتفاع (كم)', 'altitude (km)'), gx1 - 78, gy0 + 30);
      ctx.fillStyle = 'rgba(55,214,194,0.9)';
      ctx.fillText(api.t('الضغط (kPa)', 'pressure (kPa)'), gx0 + 6, gyT - 2);

      var p = press(h);
      mP.set(p.toFixed(1));
      mFrac.set((p / P0 * 100).toFixed(0));
      mBoil.set(boil(p).toFixed(0));
    }

    api.setTakeaway(api.t(
      '<b>الخلاصة:</b> الضغط بيقل أُسّيًا مع الارتفاع، والغليان بيتبع الضغط: فوق الجبل المية بتغلي عند 71° — بتغلي أسرع، لكن الأكل بيستوي أبطأ.',
      '<b>Takeaway:</b> Pressure falls exponentially with height and boiling follows it: on a high mountain water boils at 71 °C. It boils sooner, and food cooks slower.'));

    api.anim(function () { draw(); });
    draw();
  }
});
