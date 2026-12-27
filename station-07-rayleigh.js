LAB.define({
  // المحطة 7 — تشتت رايلي (Rayleigh scattering)
  // الفكرة: الهواء يشتت الأطوال القصيرة أقوى بكثير (1/λ⁴)، فالسما زرقاء والغروب أحمر.
  // التفاعل: ارتفاع الشمس فوق الأفق + مسبار طول موجي.
  // الرسم: مشهد سما بتدرّج محسوب، قرص شمس بلونه الحقيقي، وأعمدة تشتت لكل طول موجي.
  id: 'rayleigh', num: 7,
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><circle cx="12" cy="9" r="4"/><path d="M12 1.5v2M12 14.5v2M4.5 9h-2M21.5 9h-2M6.7 3.7 5.3 2.3M17.3 3.7l1.4-1.4"/><path d="M2 21h20"/></svg>',
  title: { ar: 'ليه السما زرقاء والغروب أحمر', en: 'Why the sky is blue and the sunset red' },
  subtitle: { ar: 'تشتت رايلي', en: 'Rayleigh scattering' },
  card: { ar: 'الهوا بيشتت الضوء القصير الموجة (الأزرق) أقوى بكتير من الأحمر، بنسبة 1/λ⁴ — فلما الشمس تنزل، الأزرق بيتوه قبل ما يوصلك.', en: 'Air scatters short wavelengths far more than long ones, as 1/λ⁴. As the Sun sinks, the blue is scattered away before it reaches you.' },
  fact: {
    ar: 'جزيئات الهوا أصغر بكتير من الطول الموجي للضوء، فبتشتته بقانون رايلي: الشدة ∝ 1/λ⁴. الطول الموجي 450 نانومتر (أزرق) بيتشتت حوالي 5.9 مرة أقوى من 700 نانومتر (أحمر). في عز النهار الشمس فوق، فبنشوف الضوء المتشتت في كل السما — أزرق. عند الغروب بيمر الضوء في مسار أطول بكتير في الغلاف الجوي، فالأزرق بيتشتت ويتوه قبل ما يوصلنا، ويفضل الأحمر والبرتقالي.',
    en: 'Air molecules are far smaller than the wavelength of light, so they scatter it by Rayleigh’s law: intensity ∝ 1/λ⁴. Light at 450 nm (blue) scatters about 5.9 times more strongly than at 700 nm (red). At noon the Sun is overhead, so we see scattered light from every direction: blue. At sunset the light travels a much longer path through the atmosphere, so the blue is scattered away before it arrives and red and orange remain.'
  },
  tryThis: {
    ar: '<b>جرّب:</b> خلّي الشمس في عز السما وشوف الأزرق بيتغلب، وبعدين نزّلها لـ 5 درجات وشوف قرص الشمس بيميل للأحمر.',
    en: '<b>Try this:</b> put the Sun overhead and watch blue dominate, then drop it to 5° and watch the Sun disc turn red.'
  },
  schematic: true,
  source: { label: 'NASA — why is the sky blue? Rayleigh scattering', url: 'https://spaceplace.nasa.gov/blue-sky/en/' },

  init: function (api) {
    var st = api.stage({ ratio: 0.54 });
    var elev = 60, probe = 450;
    var LAM = [610, 550, 465];

    var mScatter = api.metric({ label: { ar: 'تشتت الطول المختار', en: 'Scattering at this wavelength' }, unit: '× 550 nm' });
    var mAir = api.metric({ label: { ar: 'كتلة الهوا', en: 'Air mass' } });
    var mRatio = api.metric({ label: { ar: 'الأزرق ÷ الأحمر', en: 'Blue ÷ red' } });
    var mColor = api.metric({ label: { ar: 'لون السماء', en: 'Sky colour' } });

    api.ui.slider(api.panel, {
      label: { ar: 'ارتفاع الشمس فوق الأفق', en: 'Sun height above the horizon' }, min: 2, max: 90, step: 1, value: elev,
      format: function (v) { return v + '°'; },
      oninput: function (v) { elev = v; draw(); }
    });
    api.ui.slider(api.panel, {
      label: { ar: 'الطول الموجي للمسبار', en: 'Probe wavelength' }, min: 400, max: 700, step: 5, value: probe,
      format: function (v) { return v + ' nm'; },
      oninput: function (v) { probe = v; draw(); }
    });

    function base() {
      return LAM.map(function (l) { return Math.pow(1 / l, 4); });
    }

    // النموذج اللوني (مبسّط ومعلن على الشاشة):
    //   نأخذ ثلاثة أطوال موجية فعّالة: 610 (أحمر)، 550 (أخضر)، 465 (أزرق) نانومتر.
    //   وزن التشتت لكل قناة w = 1/λ⁴ — وهذا هو قانون رايلي نفسه.
    //   كتلة الهواء am = 1/sin(ارتفاع الشمس): عند الأفق يمر الضوء في 10 أضعاف السمك تقريبًا.
    //   السما: (1 − e^(−0.55·w·am))، والشمس: e^(−0.13·w·am) أي ما يتبقى بعد الامتصاص.
    //   نضرب لون السما في ضوء الشمس الباقي ثم نطبّع على أعلى قناة، مع تعتيم تدريجي
    //   عند الغروب (dusk) لأن المشهد يفقد إضاءته. هذا نموذج طبقة واحدة، لا حل نقل إشعاعي كامل.
    function scene() {
      var w0 = base(), wmax = Math.max.apply(null, w0);
      var wn = w0.map(function (x) { return x / wmax; });
      var am = 1 / Math.max(0.085, Math.sin(elev * Math.PI / 180));
      var zen = wn.map(function (x) { return 1 - Math.exp(-0.55 * x); });
      var hor = wn.map(function (x) { return 1 - Math.exp(-0.55 * x * am * 1.6); });
      var sun = wn.map(function (x) { return Math.exp(-0.13 * x * am); });
      var zenC = zen.map(function (v, i) { return v * sun[i] * 1.2; });
      var horC = hor.map(function (v, i) { return v * sun[i] * 1.35; });
      var peak = Math.max(0.001, Math.max.apply(null, zenC), Math.max.apply(null, horC));
      var dusk = 0.35 + 0.65 * Math.sin(elev * Math.PI / 180);
      zenC = zenC.map(function (v) { return (v / peak) * dusk; });
      horC = horC.map(function (v) { return (v / peak) * dusk; });
      return { zen: zenC, hor: horC, sun: sun, am: am };
    }

    // تحويل قيم نسبية إلى 8-بت: تطبيع على أعلى قناة ثم تصحيح جاما (1/1.5)
    // حتى لا تبدو الألوان باهتة على الشاشة.
    function toRGB(c) {
      var m = Math.max.apply(null, c) || 1;
      return c.map(function (v) { return Math.round(255 * Math.pow(Math.max(0, Math.min(1, v / m)), 1 / 1.5)); });
    }

    function cssRaw(c) {
      return 'rgb(' + c.map(function (v) { return Math.round(255 * Math.pow(Math.max(0, Math.min(1, v)), 1 / 1.5)); }).join(',') + ')';
    }

    // تقريب طول موجي → لون لعرض أعمدة الطيف فقط (400–700 nm)، وليس جزءًا من الحساب الفيزيائي.
    function wlRGB(nm) {
      var r = 0, g = 0, b = 0;
      if (nm < 440) { r = (440 - nm) / 60; b = 1; }
      else if (nm < 490) { g = (nm - 440) / 50; b = 1; }
      else if (nm < 510) { g = 1; b = (510 - nm) / 20; }
      else if (nm < 580) { r = (nm - 510) / 70; g = 1; }
      else if (nm < 645) { r = 1; g = (645 - nm) / 65; }
      else { r = 1; }
      return 'rgb(' + Math.round(r * 255) + ',' + Math.round(g * 255) + ',' + Math.round(b * 255) + ')';
    }

    // الرسم: تدرّج سما من السمت إلى الأفق، هالة الشمس ولونها، خط الأفق والأرض،
    // وأعمدة التشتت النسبية مع تحديد الطول الموجي المختار.
    function draw() {
      var ctx = st.ctx, w = st.w, h = st.h;
      var S = scene();
      var horizonY = h * 0.80;

      var grad = ctx.createLinearGradient(0, 0, 0, horizonY);
      grad.addColorStop(0, cssRaw(S.zen));
      grad.addColorStop(1, cssRaw(S.hor));
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, horizonY);

      // sun
      var sx = w * 0.74, sy = horizonY - Math.sin(elev * Math.PI / 180) * (h * 0.62);
      var sunCol = toRGB(S.sun);
      var glow = ctx.createRadialGradient(sx, sy, 2, sx, sy, 90);
      glow.addColorStop(0, 'rgba(' + sunCol[0] + ',' + sunCol[1] + ',' + sunCol[2] + ',0.55)');
      glow.addColorStop(1, 'rgba(' + sunCol[0] + ',' + sunCol[1] + ',' + sunCol[2] + ',0)');
      ctx.fillStyle = glow;
      ctx.beginPath(); ctx.arc(sx, sy, 90, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgb(' + sunCol[0] + ',' + sunCol[1] + ',' + sunCol[2] + ')';
      ctx.beginPath(); ctx.arc(sx, sy, 14, 0, Math.PI * 2); ctx.fill();

      // ground
      ctx.fillStyle = '#05080e';
      ctx.fillRect(0, horizonY, w, h - horizonY);
      ctx.strokeStyle = 'rgba(120,150,180,0.25)';
      ctx.beginPath(); ctx.moveTo(0, horizonY); ctx.lineTo(w, horizonY); ctx.stroke();

      // spectrum bars
      var barsX = w * 0.04, barsY = h - 10, barMax = h * 0.13;
      var step = 22, n = 14;
      for (var i = 0; i < n; i++) {
        var nm = 400 + i * 22;
        var v = Math.pow(550 / nm, 4);
        var bh = Math.min(1, v / 2.4) * barMax;
        ctx.fillStyle = wlRGB(nm);
        ctx.globalAlpha = 0.85;
        ctx.fillRect(barsX + i * step, barsY - bh, step - 4, bh);
        ctx.globalAlpha = 1;
        if (Math.abs(nm - probe) < 12) {
          ctx.strokeStyle = '#eaf1fa'; ctx.lineWidth = 1.4;
          ctx.strokeRect(barsX + i * step - 1, barsY - bh - 1, step - 2, bh + 1);
        }
      }
      ctx.font = '500 10px "Noto Kufi Arabic",system-ui,sans-serif';
      ctx.fillStyle = 'rgba(200,215,235,0.85)';
      ctx.textAlign = 'left';
      ctx.fillText(api.t('400 nm', '400 nm'), barsX, barsY - barMax - 8);
      ctx.fillText(api.t('700 nm', '700 nm'), barsX + (n - 1) * step - 6, barsY - 6);

      // labels
      ctx.textAlign = 'left';
      ctx.font = '600 11.5px "Noto Kufi Arabic",system-ui,sans-serif';
      ctx.fillStyle = 'rgba(255,255,255,0.75)';
      ctx.fillText(api.t('السما', 'sky'), 14, 22);

      var w0 = base(), wmax = Math.max.apply(null, w0);
      mScatter.set(Math.pow(550 / probe, 4).toFixed(2));
      mAir.set(S.am.toFixed(2));
      var ratio = (Math.pow(465 / 610, -4));
      mRatio.set(ratio.toFixed(2), '×');
      var skyRGB = S.zen;
      var word = skyRGB[2] > skyRGB[0] * 1.25 ? api.t('أزرق', 'blue')
        : (skyRGB[0] > skyRGB[2] * 1.15 ? api.t('برتقالي', 'orange') : api.t('رمادي', 'grey'));
      mColor.set(word);
      mColor.tone(cssRaw(S.zen));
    }

    api.setTakeaway(api.t(
      '<b>الخلاصة:</b> لون السما مش لون الهوا، ده الضوء اللي اتشتت. الأزرق بيتشتت ~6 أضعاف الأحمر، وعند الغروب المسار الطويل بيشيل الأزرق ويسيب الأحمر.',
      '<b>Takeaway:</b> The sky is not coloured air; it is scattered light. Blue scatters about six times more than red, and at sunset the long path removes the blue and leaves the red.'));

    api.anim(function (dt) { draw(); });
    draw();
  }
});
