LAB.define({
  id: 'photosynthesis', num: 43,
  category: 'biology',
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M12 21V9"/><path d="M12 12c0-4 3-7 7-7 0 4-3 7-7 7z"/><path d="M12 16c0-3-2-5-5-5 0 3 2 5 5 5z"/></svg>',
  title: { ar: 'النبات بيشبع بالضوء برضه', en: 'A plant saturates in light too' },
  subtitle: { ar: 'البناء الضوئي', en: 'Photosynthesis' },
  card: { ar: 'معدل البناء الضوئي بيزيد مع الضوء وبعدين يثبت عند حد (Pmax). عند نقطة التعادل، البناء = التنفّس.', en: 'Photosynthesis rises with light and then plateaus at Pmax. At the compensation point, photosynthesis equals respiration.' },
  fact: {
    ar: 'منحنى استجابة الضوء منحنى زائدي: P = Pmax·I/(I + Ik). نبات الظل Ik صغير (بيشبع عند 200–400 ميكرومول فوتون)، ونبات الشمس Ik كبير (بيوصل 1500–2000). التنفّس بيسحب جزء ثابت، فصافي البناء = الإجمالي − التنفّس. نقطة التعادل الضوئي عند 10–30 ميكرومول/م²·ث في نباتات الظل، وأعلى في نباتات الشمس — عشان كده النبات بيستهلك أكسجين بالليل.',
    en: 'The light-response curve is a rectangular hyperbola: P = Pmax·I/(I + Ik). A shade plant has a small Ik, saturating at 200–400 µmol photons; a sun plant reaches 1500–2000. Respiration subtracts a fixed amount, so net = gross − respiration. The light compensation point is 10–30 µmol/m²·s in shade plants and higher in sun plants, which is why a plant consumes oxygen at night.'
  },
  tryThis: {
    ar: '<b>جرّب:</b> زوّد الضوء من صفر — الصافي بيبقى سالب الأول (تنفّس)، وبعدين بيعدّي الصفر عند نقطة التعادل.',
    en: '<b>Try this:</b> start from zero light: the net rate is negative at first, then crosses zero at the compensation point.'
  },
  schematic: true,
  source: { label: 'Light-response curve — P = Pmax·I/(I + Ik); compensation point in shade and sun plants', url: 'https://en.wikipedia.org/wiki/Photosynthetic_irradiance' },

  init: function (api) {
    var st = api.stage({ ratio: 0.5 });
    var I = 300, Pmax = 20, Ik = 200, R = 2;

    var mG = api.metric({ label: { ar: 'البناء الإجمالي', en: 'Gross' }, unit: 'µmol/m²·s' });
    var mN = api.metric({ label: { ar: 'الصافي', en: 'Net' }, unit: 'µmol/m²·s' });
    var mC = api.metric({ label: { ar: 'نقطة التعادل', en: 'Compensation point' } });

    api.ui.slider(api.panel, {
      label: { ar: 'شدة الضوء', en: 'Light intensity' }, min: 0, max: 2000, step: 10, value: I,
      format: function (v) { return v + ' µmol/m²·s'; }, oninput: function (v) { I = v; draw(); }
    });
    api.ui.slider(api.panel, {
      label: { ar: 'Pmax', en: 'Pmax' }, min: 5, max: 40, step: 1, value: Pmax,
      format: function (v) { return v + ' µmol/m²·s'; }, oninput: function (v) { Pmax = v; draw(); }
    });
    api.ui.slider(api.panel, {
      label: { ar: 'التنفّس', en: 'Respiration' }, min: 0.5, max: 6, step: 0.5, value: R,
      format: function (v) { return v.toFixed(1) + ' µmol/m²·s'; }, oninput: function (v) { R = v; draw(); }
    });

    function gross(i) { return Pmax * i / (i + Ik); }

    function draw() {
      var ctx = st.ctx, w = st.w, h = st.h;
      ctx.clearRect(0, 0, w, h);
      var bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, '#050a14'); bg.addColorStop(1, '#03060c');
      ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);

      var gx0 = w * 0.12, gx1 = w * 0.94, gy0 = h * 0.78, gyT = h * 0.16;
      var yMin = -R - 1, yMax = Pmax + 2;
      function Y(v) { return gy0 - ((v - yMin) / (yMax - yMin)) * (gy0 - gyT); }
      function X(i) { return gx0 + (i / 2000) * (gx1 - gx0); }

      ctx.strokeStyle = 'rgba(120,160,200,0.3)';
      ctx.beginPath(); ctx.moveTo(gx0, gy0); ctx.lineTo(gx1, gy0); ctx.moveTo(gx0, gyT); ctx.lineTo(gx0, gy0 + 20); ctx.stroke();
      // خط الصفر
      ctx.strokeStyle = 'rgba(160,185,215,0.5)';
      ctx.beginPath(); ctx.moveTo(gx0, Y(0)); ctx.lineTo(gx1, Y(0)); ctx.stroke();

      // الإجمالي
      ctx.beginPath();
      for (var i = 0; i <= 2000; i += 10) {
        var px = X(i), py = Y(gross(i));
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.strokeStyle = 'rgba(247,178,63,0.85)'; ctx.lineWidth = 2; ctx.stroke();

      // الصافي
      ctx.beginPath();
      for (var i2 = 0; i2 <= 2000; i2 += 10) {
        var px2 = X(i2), py2 = Y(gross(i2) - R);
        if (i2 === 0) ctx.moveTo(px2, py2); else ctx.lineTo(px2, py2);
      }
      ctx.strokeStyle = '#37d6c2'; ctx.lineWidth = 2.2; ctx.stroke();

      // نقطة التعادل: gross = R
      var iComp = R * Ik / (Pmax - R);
      if (isFinite(iComp) && iComp > 0 && iComp < 2000) {
        ctx.setLineDash([3, 4]);
        ctx.strokeStyle = 'rgba(239,100,114,0.7)';
        ctx.beginPath(); ctx.moveTo(X(iComp), Y(0)); ctx.lineTo(X(iComp), gy0); ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = 'rgba(239,100,114,0.9)';
        ctx.font = '600 10px "Noto Kufi Arabic",system-ui,sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(api.t('التعادل', 'compensation'), X(iComp), gy0 + 30);
      }

      // النقطة الحالية
      ctx.beginPath(); ctx.arc(X(I), Y(gross(I) - R), 5.5, 0, Math.PI * 2);
      ctx.fillStyle = '#eaf1fa'; ctx.fill();

      ctx.font = '600 10.5px "Noto Kufi Arabic",system-ui,sans-serif';
      ctx.textAlign = 'left';
      ctx.fillStyle = 'rgba(247,178,63,0.85)';
      ctx.fillText(api.t('الإجمالي', 'gross'), gx0 + 8, gyT + 4);
      ctx.fillStyle = '#37d6c2';
      ctx.fillText(api.t('الصافي', 'net'), gx0 + 8, gyT + 22);
      ctx.fillStyle = 'rgba(160,185,215,0.8)';
      ctx.fillText('2000 µmol/m²·s', gx1 - 110, gy0 + 30);

      mG.set(gross(I).toFixed(1));
      mN.set((gross(I) - R).toFixed(1));
      mC.set(isFinite(iComp) ? iComp.toFixed(0) + ' µmol' : '—');
    }

    api.setTakeaway(api.t(
      '<b>الخلاصة:</b> الضوء مش بيسرّع البناء الضوئي للأبد: الإنزيمات وامتصاص CO₂ بيبقوا الحد. والفرق بين الإجمالي والصافي هو التنفّس — عشان كده النبات بيحتاج ضوء كفاية عشان ينمو.',
      '<b>Takeaway:</b> More light stops helping past a point: enzymes and CO₂ uptake become the limit. The gap between gross and net is respiration, which is why a plant needs enough light just to grow.'));

    api.anim(function (dt) { draw(); });
    draw();
  }
});
