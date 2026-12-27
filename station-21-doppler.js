LAB.define({
  id: 'doppler', num: 21,
  category: 'physics',
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><circle cx="9" cy="12" r="2"/><path d="M14 8.5a5 5 0 0 1 0 7M17.5 6a9 9 0 0 1 0 12"/><path d="M4.5 9.5a5 5 0 0 0 0 5" opacity=".5"/></svg>',
  title: { ar: 'الموجات بتتزنق قدام المصدر', en: 'Waves bunch up ahead of a moving source' },
  subtitle: { ar: 'الموجات والضوء', en: 'Waves and light' },
  card: { ar: 'المصدر المتحرك بيقصّر المسافة بين القمم قدامه ويطوّلها وراه — وده الانزياح الأحمر في الكون.', en: 'A moving source squeezes the crests in front of it and stretches them behind: the redshift we see in the sky.' },
  fact: {
    ar: 'لو المصدر بيتحرك، كل قمة موجة بتتبعت من مكان مختلف، فالمسافة بين القمم بتقل قدامه وتزيد وراه. للضوء، التردد المرصود عند الابتعاد f′ = f·√((1−β)/(1+β)) حيث β = v/c، والانزياح z = (λ′−λ)/λ. عند 0.5c الطول الموجي بيطول بنسبة 1.73، وعند 0.9c بنسبة 4.36. كل المجرات البعيدة تقريبًا منزاحة للأحمر، وده الدليل الأساسي على تمدد الكون.',
    en: 'A moving source emits each crest from a different place, so crest spacing shrinks ahead of it and grows behind. For light the receding frequency is f′ = f·√((1−β)/(1+β)) with β = v/c, and the shift is z = (λ′−λ)/λ. At 0.5c the wavelength grows by 1.73; at 0.9c by 4.36. Almost every distant galaxy is redshifted, the core evidence that the universe expands.'
  },
  tryThis: {
    ar: '<b>جرّب:</b> حرّك السرعة لـ 0.5c وشوف المسافة بين القمم قدام المصدر بقت نصها تقريبًا واللون بيتحوّل.',
    en: '<b>Try this:</b> push the speed to 0.5c and watch the crest spacing ahead roughly halve as the colour shifts.'
  },
  schematic: true,
  source: { label: 'Relativistic Doppler effect — f′ = f√((1−β)/(1+β)), redshift z = Δλ/λ', url: 'https://en.wikipedia.org/wiki/Relativistic_Doppler_effect' },

  init: function (api) {
    var st = api.stage({ ratio: 0.5 });
    var beta = 0.3, t = 0;
    var F0 = 545;   // 550 nm light ≈ 545 THz

    var mF = api.metric({ label: { ar: 'التردد المرصود', en: 'Observed frequency' }, unit: 'THz' });
    var mZ = api.metric({ label: { ar: 'الانزياح z', en: 'Redshift z' } });
    var mLam = api.metric({ label: { ar: 'الطول الموجي', en: 'Wavelength' }, unit: 'nm' });

    api.ui.slider(api.panel, {
      label: { ar: 'سرعة المصدر (نسبة من c)', en: 'Source speed (fraction of c)' }, min: 0, max: 0.9, step: 0.01, value: beta,
      format: function (v) { return v.toFixed(2) + ' c'; },
      oninput: function (v) { beta = v; draw(); }
    });

    // التردد المرصود: f0 × √((1−β)/(1+β)) — المصدر بيبعد عن الراصد
    function observed() { return F0 * Math.sqrt((1 - beta) / (1 + beta)); }

    function wlToRGB(nm) {
      var r = 0, g = 0, b = 0;
      if (nm < 440) { r = (440 - nm) / 60; b = 1; }
      else if (nm < 490) { g = (nm - 440) / 50; b = 1; }
      else if (nm < 510) { g = 1; b = (510 - nm) / 20; }
      else if (nm < 580) { r = (nm - 510) / 70; g = 1; }
      else if (nm < 645) { r = 1; g = (645 - nm) / 65; }
      else { r = 1; }
      return [Math.round(r * 255), Math.round(g * 255), Math.round(b * 255)];
    }

    function draw() {
      var ctx = st.ctx, w = st.w, h = st.h;
      ctx.clearRect(0, 0, w, h);
      var bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, '#050a14'); bg.addColorStop(1, '#03060c');
      ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);

      var cy = h * 0.46, cx = w * 0.5;
      var g = ctx.createRadialGradient(cx, cy, 2, cx, cy, 22);
      g.addColorStop(0, '#fff3d0'); g.addColorStop(1, 'rgba(247,178,63,0)');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(cx, cy, 22, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#f7b23f';
      ctx.beginPath(); ctx.arc(cx, cy, 7, 0, Math.PI * 2); ctx.fill();

      // القمم: المسافة بينها = تباعد أساسي × معامل دوبلر
      var spacing = 46 * Math.sqrt((1 + beta) / (1 - beta));
      var offset = (t * 40) % spacing;
      for (var i = -8; i <= 8; i++) {
        var r = Math.abs(i) * spacing + offset;
        if (r < 8) continue;
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(120,200,235,' + Math.max(0.05, 0.5 - r / (w * 1.1)) + ')';
        ctx.lineWidth = 1.4;
        ctx.stroke();
      }

      var ox = w * 0.88;
      ctx.fillStyle = 'rgba(160,185,215,0.9)';
      ctx.beginPath(); ctx.arc(ox, cy, 6, 0, Math.PI * 2); ctx.fill();
      ctx.font = '600 10.5px "Noto Kufi Arabic",system-ui,sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(api.t('الراصد', 'observer'), ox, cy + 26);

      ctx.strokeStyle = 'rgba(239,100,114,0.9)';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(cx + 24, cy - 44); ctx.lineTo(cx - 24, cy - 44); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(cx - 24, cy - 44); ctx.lineTo(cx - 16, cy - 49); ctx.lineTo(cx - 16, cy - 39); ctx.closePath();
      ctx.fillStyle = 'rgba(239,100,114,0.9)'; ctx.fill();

      var lam = 550 * Math.sqrt((1 + beta) / (1 - beta));
      var rgb = wlToRGB(lam);
      ctx.fillStyle = 'rgb(' + rgb.join(',') + ')';
      ctx.fillRect(w * 0.10, h * 0.80, w * 0.36, 18);
      ctx.strokeStyle = 'rgba(255,255,255,0.25)';
      ctx.strokeRect(w * 0.10, h * 0.80, w * 0.36, 18);
      ctx.font = '500 10.5px "Noto Kufi Arabic",system-ui,sans-serif';
      ctx.fillStyle = 'rgba(150,175,205,0.9)';
      ctx.textAlign = 'left';
      ctx.fillText(api.t('الطول الموجي المرصود (الأصلي 550 nm)', 'observed wavelength (rest 550 nm)'), w * 0.10, h * 0.78);

      mF.set(observed().toFixed(0));
      mZ.set((Math.sqrt((1 + beta) / (1 - beta)) - 1).toFixed(3));
      mLam.set(lam.toFixed(0));
    }

    api.setTakeaway(api.t(
      '<b>الخلاصة:</b> الحركة بتغيّر التردد المرصود: قدام المصدر القمم بتتزنق (أزرق)، وراه بتتمدّد (أحمر). الانزياح الأحمر للمجرات هو نفس الأثر على نطاق الكون.',
      '<b>Takeaway:</b> Motion changes the observed frequency: crests bunch ahead (blue) and stretch behind (red). The redshift of galaxies is the same effect at cosmic scale.'));

    api.anim(function (dt) { t += dt; draw(); });
    draw();
  }
});
