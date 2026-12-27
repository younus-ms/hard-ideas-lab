LAB.define({
  // المحطة 4 — قانون المربع والمكعب (Square–cube law)
  // الفكرة: مساحة الخلية تزيد بالتربيع وحجمها بالتكعيب، فاحتياجها يسبق قدرتها على التوصيل.
  // التفاعل: نصف قطر الخلية.
  // الرسم: مقطع خلية بتدرّج أكسجين، ومنحنى للمساحة وآخر للحجم مع مؤشر.
  id: 'square-cube', num: 4,
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="8" width="8" height="8" rx="1.2"/><rect x="13" y="4" width="8" height="8" rx="1.2" opacity=".55"/><path d="M14.5 15.5h5"/></svg>',
  title: { ar: 'قانون المربع والمكعب: ليه الخلية مش بتكبر', en: 'The square–cube law: why a cell cannot just grow' },
  subtitle: { ar: 'مقياس الأحياء', en: 'Scale in biology' },
  card: { ar: 'المساحة بتكبر بالتربيع والحجم بالتكعيب — فكل ما الخلية تكبر، احتياجها بيسبق قدرتها على التوصيل.', en: 'Area grows as the square, volume as the cube. The bigger the cell, the faster its demand outruns its surface.' },
  fact: {
    ar: 'الخلية بتاخد الأكسجين والغذاء من سطحها، لكن احتياجها بيكبر مع حجمها. لو ضاعفنا نصف القطر: المساحة ×4، الحجم ×8، ونسبة السطح للحجم تنزل للنص. عند حد معيّن (في الأنسجة الحقيقية حوالي 100–200 ميكرومتر) الأكسجين مش بيوصل للمركز، فالخلية إما تقف عن النمو أو تنقسم.',
    en: 'A cell takes in oxygen and nutrients across its surface, but its need grows with its volume. Double the radius and the surface grows ×4 while the volume grows ×8, so the surface-to-volume ratio halves. Past a limit (about 100–200 µm in real tissue) oxygen no longer reaches the centre, so the cell stops growing or divides.'
  },
  tryThis: {
    ar: '<b>جرّب:</b> كبّر نصف القطر لحد ما المركز يحمرّ. هتلاقي الحجم سبق المساحة بكتير قبل كده.',
    en: '<b>Try this:</b> grow the radius until the centre turns red. Watch how far the volume runs ahead of the surface before that.'
  },
  schematic: true,
  source: { label: 'Vaupel &amp; Mayer, FEBS Letters 2007 — oxygen diffusion distance in tissue ≈100–200 µm', url: 'https://doi.org/10.1016/j.febslet.2007.06.018' },

  init: function (api) {
    var st = api.stage({ ratio: 0.54 });
    var R = 150;                // µm
    // نصف القطر الحرج RC = 150 ميكرومتر: حدّ توصيل الأكسجين في الأنسجة الحقيقية.
    // المصدر (SOURCES.md): مراجعة Vaupel & Mayer في FEBS Letters 2007 تقول إن مسافة
    // انتشار الأكسجين في النسيج «حوالي 100–200 ميكرومتر»، فاخترنا 150 داخل المدى.
    var RC = 150;               // µm critical radius (oxygen diffusion limit)

    var mR = api.metric({ label: { ar: 'نصف القطر', en: 'Radius' }, unit: 'µm' });
    var mSA = api.metric({ label: { ar: 'المساحة السطحية', en: 'Surface area' }, unit: 'µm²' });
    var mV = api.metric({ label: { ar: 'الحجم', en: 'Volume' }, unit: 'µm³' });
    var mRatio = api.metric({ label: { ar: 'السطح ÷ الحجم', en: 'Surface ÷ volume' } });
    var mState = api.metric({ label: { ar: 'حالة المركز', en: 'Centre status' } });

    api.ui.slider(api.panel, {
      label: { ar: 'نصف قطر الخلية', en: 'Cell radius' }, min: 5, max: 500, step: 5, value: R,
      format: function (v) { return v + ' µm'; },
      oninput: function (v) { R = v; draw(); }
    });

    // الحساب المعلن على الشاشة:
    //   المساحة السطحية = 4πr²      (تُحدد كمية الأكسجين الداخلة)
    //   الحجم            = (4/3)πr³ (تُحدد كمية الأكسجين المطلوبة)
    //   السطح ÷ الحجم    = 3/r      (مقياس كفاءة التوصيل، ويقل كلما كبرت الخلية)
    // الحالة «مختنق» عندما يتجاوز نصف القطر الحد الحرج.
    function update() {
      var sa = 4 * Math.PI * R * R;
      var vol = 4 / 3 * Math.PI * R * R * R;
      mR.set(String(R));
      mSA.set(api.fmt(Math.round(sa)));
      mV.set(api.fmt(Math.round(vol)));
      mRatio.set((3 / R).toFixed(4), '1/µm');
      var hypoxic = R > RC;
      mState.set(api.t(hypoxic ? 'مختنق' : 'سليم', hypoxic ? 'starved' : 'fine'));
      mState.tone(hypoxic ? '#ef6472' : '#5bd97a');
    }

    // الرسم: الخلية كدائرة، تدرّج لوني من السطح (أكسجين) إلى المركز (نقص أكسجين)،
    // أسهم أكسجين داخلة، ورسم بياني لـ r² و r³ مع خط الحد الحرج ومؤشر عند القيمة الحالية.
    function draw() {
      var ctx = st.ctx, w = st.w, h = st.h;
      ctx.clearRect(0, 0, w, h);
      var bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, '#050a14'); bg.addColorStop(1, '#03060c');
      ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);

      var cx = w * 0.25, cy = h * 0.54;
      var Rpx = Math.max(14, Math.min(h * 0.44, w * 0.26) * (R / 500));
      var core = Math.max(0, 1 - RC / R);   // fraction of the radius that is starved

      var g = ctx.createRadialGradient(cx, cy, Rpx * core * 0.2, cx, cy, Rpx);
      if (R > RC) {
        g.addColorStop(0, '#7a1f28');
        g.addColorStop(Math.min(0.98, core), '#8f3a3a');
        g.addColorStop(Math.min(1, core + 0.06), '#1e6f6a');
        g.addColorStop(1, '#37d6c2');
      } else {
        g.addColorStop(0, '#1f6f6a'); g.addColorStop(1, '#37d6c2');
      }
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(cx, cy, Rpx, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(55,214,194,0.55)'; ctx.lineWidth = 1.4; ctx.stroke();

      // oxygen arrows
      ctx.strokeStyle = 'rgba(120,230,255,0.55)';
      ctx.lineWidth = 1.2;
      for (var i = 0; i < 14; i++) {
        var a = i / 14 * Math.PI * 2 + 0.3;
        var r1 = Rpx + 26, r2 = Rpx + 8;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1);
        ctx.lineTo(cx + Math.cos(a) * r2, cy + Math.sin(a) * r2);
        ctx.stroke();
      }
      ctx.font = '500 10px "Noto Kufi Arabic",system-ui,sans-serif';
      ctx.fillStyle = 'rgba(150,190,220,0.85)';
      ctx.textAlign = 'center';
      ctx.fillText('O₂', cx, cy - Rpx - 32);

      if (R > RC) {
        ctx.fillStyle = 'rgba(255,190,195,0.95)';
        ctx.font = '600 11px "Noto Kufi Arabic",system-ui,sans-serif';
        ctx.fillText(api.t('المركز مش واصله أكسجين', 'centre starved of oxygen'), cx, cy + Rpx + 30);
      }

      // chart
      var chX = w * 0.50, chY = h * 0.20, chW = w * 0.44, chH = h * 0.60;
      ctx.strokeStyle = 'rgba(120,155,195,0.35)'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(chX, chY); ctx.lineTo(chX, chY + chH); ctx.lineTo(chX + chW, chY + chH); ctx.stroke();
      ctx.font = '500 10px "Noto Kufi Arabic",system-ui,sans-serif';
      ctx.fillStyle = 'rgba(140,165,195,0.8)';
      ctx.textAlign = 'left';
      ctx.fillText(api.t('نصف القطر (µm)', 'radius (µm)'), chX + chW - 78, chY + chH + 26);
      ctx.fillStyle = 'rgba(55,214,194,0.9)';
      ctx.fillText('● ' + api.t('المساحة', 'surface'), chX, chY - 26);
      ctx.fillStyle = 'rgba(247,178,63,0.9)';
      ctx.fillText('● ' + api.t('الحجم', 'volume'), chX + 96, chY - 26);

      function px(r) { return chX + (r / 500) * chW; }
      function py(v) { return chY + chH - Math.min(1, v) * chH; }

      ctx.beginPath();
      for (var r = 0; r <= 500; r += 5) {
        var v = Math.pow(r / 500, 2);
        if (r === 0) ctx.moveTo(px(r), py(v)); else ctx.lineTo(px(r), py(v));
      }
      ctx.strokeStyle = 'rgba(55,214,194,0.9)'; ctx.lineWidth = 1.8; ctx.stroke();

      ctx.beginPath();
      for (var r2 = 0; r2 <= 500; r2 += 5) {
        var v2 = Math.pow(r2 / 500, 3);
        if (r2 === 0) ctx.moveTo(px(r2), py(v2)); else ctx.lineTo(px(r2), py(v2));
      }
      ctx.strokeStyle = 'rgba(247,178,63,0.9)'; ctx.stroke();

      // critical radius
      ctx.setLineDash([4, 4]);
      ctx.strokeStyle = 'rgba(239,100,114,0.6)';
      ctx.beginPath(); ctx.moveTo(px(RC), chY); ctx.lineTo(px(RC), chY + chH); ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = 'rgba(239,100,114,0.9)';
      ctx.textAlign = 'center';
      ctx.fillText(api.t('حد الأكسجين', 'oxygen limit'), px(RC), chY - 4);

      // marker
      ctx.fillStyle = '#eaf1fa';
      ctx.beginPath(); ctx.arc(px(R), py(Math.pow(R / 500, 3)), 3.4, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(234,241,250,0.5)';
      ctx.beginPath(); ctx.moveTo(px(R), chY); ctx.lineTo(px(R), chY + chH); ctx.stroke();
    }

    api.setTakeaway(api.t(
      '<b>الخلاصة:</b> الحجم بيكبر أسرع من السطح دايمًا. عند نصف قطر أكبر من ~150 µm، الأكسجين مش بيوصل للمركز — عشان كده الخلايا الكبيرة بتنقسم أو تموت، والحياة بتبني أنابيب وشعيرات بدل خلية عملاقة.',
      '<b>Takeaway:</b> Volume always outgrows surface. Past about 150 µm radius oxygen stops reaching the centre, which is why big cells divide, and why life builds tubes and capillaries instead of one giant cell.'));

    api.anim(function (dt) { draw(); });
    update();
    draw();
  }
});
