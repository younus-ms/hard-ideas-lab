LAB.define({
  id: 'beer', num: 94,
  category: 'chemistry',
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M4 6h6l-1 14H5L4 6z"/><path d="M13 12h7"/><path d="M16 9l4 6"/></svg>',
  title: { ar: 'ليه اللون بيغمق مع التركيز', en: 'Why the colour deepens with concentration' },
  subtitle: { ar: 'قانون بير-لامبرت', en: 'The Beer–Lambert law' },
  card: { ar: 'الضوء الممتص بيعتمد على التركيز وطول المسار: ضعف التركيز = ضعف الامتصاص، لكن النفاذية بتقل أُسّيًا.', en: 'Absorbed light depends on concentration and path length: double the concentration doubles absorbance, while transmittance falls exponentially.' },
  fact: {
    ar: 'قانون بير-لامبرت: A = ε × c × l، حيث ε معامل الامتصاص المولي (لتر/مول·سم)، c التركيز بالمول/لتر، l طول المسار بالسم. الامتصاص مقياس لوغاريتمي: A = −log₁₀(T)، فـ A = 1 معناه 10% من الضوء بينفذ، وA = 2 معناه 1%، وA = 3 معناه 0.1%. عشان كده مقياس الامتصاص خطي مع التركيز (سهل المعايرة) لكن العين بتشوف النفاذية اللي أُسّية. الأجهزة (spectrophotometer) بتقرأ A مباشرة، وده أساس كل تحليل مخبري للتركيزات.',
    en: 'The Beer–Lambert law is A = ε c l, where ε is the molar absorption coefficient in litres per mole per cm, c the concentration in mol/L, and l the path length in cm. Absorbance is logarithmic: A = -log10(T), so A = 1 means 10% of the light gets through, A = 2 means 1%, A = 3 means 0.1%. That is why absorbance is linear in concentration and easy to calibrate, while the eye sees transmittance, which is exponential. A spectrophotometer reads A directly, and that is the basis of every colorimetric assay.'
  },
  tryThis: {
    ar: '<b>جرّب:</b> ضاعف التركيز وشوف الامتصاص بيتضاعف بالظبط، لكن الضوء اللي بيعدّي بينزل لأقل من النص — دي اللوغاريتمية.',
    en: '<b>Try this:</b> double the concentration and absorbance doubles exactly, while the light that gets through falls to less than half: that is the logarithm at work.'
  },
  schematic: true,
  source: { label: 'Beer–Lambert law — Wikipedia', url: 'https://en.wikipedia.org/wiki/Beer%E2%80%93Lambert_law' },

  init: function (api) {
    var st = api.stage({ ratio: 0.46 });
    var conc = 20, path = 1.0; // التركيز بالميكرومول/لتر
    // معامل امتصاص مولي نموذجي لصبغة ملونة: 15,000 لتر/مول·سم
    var EPS = 15000;

    var mA = api.metric({ label: { ar: 'الامتصاص A', en: 'Absorbance A' } });
    var mT = api.metric({ label: { ar: 'النفاذية', en: 'Transmittance' }, unit: '%' });
    var mAbs = api.metric({ label: { ar: 'الضوء الممتص', en: 'Light absorbed' }, unit: '%' });

    api.ui.slider(api.panel, {
      label: { ar: 'التركيز (ميكرومول/لتر)', en: 'Concentration (µmol/L)' }, min: 1, max: 100, step: 1, value: conc,
      format: function (v) { return v + ' µM'; }, oninput: function (v) { conc = v; draw(); }
    });
    api.ui.slider(api.panel, {
      label: { ar: 'طول المسار (سم)', en: 'Path length (cm)' }, min: 0.2, max: 5, step: 0.1, value: path,
      format: function (v) { return v.toFixed(1) + ' سم'; }, oninput: function (v) { path = v; draw(); }
    });

    // A = ε·c·l، والنفاذية T = 10^(−A)
    // التركيز بيتحول من ميكرومول لـ مول: c = conc × 10⁻⁶
    function absorbance() { return EPS * (conc * 1e-6) * path; }

    function draw() {
      var ctx = st.ctx, w = st.w, h = st.h;
      ctx.clearRect(0, 0, w, h);
      var bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, '#050a14'); bg.addColorStop(1, '#03060c');
      ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);

      var A = absorbance();
      var T = Math.pow(10, -A);

      // الكوفيت: مستطيل فيه سائل بلون بيغمق مع التركيز
      var cx = w * 0.14, cy = h * 0.18, cw = w * 0.20, chh = h * 0.50;
      ctx.strokeStyle = 'rgba(150,175,205,0.6)'; ctx.lineWidth = 2;
      ctx.strokeRect(cx, cy, cw, chh);
      var alpha = Math.min(0.92, 0.06 + A * 0.25);
      ctx.fillStyle = 'rgba(247,178,63,' + alpha.toFixed(2) + ')';
      ctx.fillRect(cx + 2, cy + 2, cw - 4, chh - 4);

      // شعاع داخل: كل ما يمشي بيضعف
      var steps = 24;
      for (var i = 0; i < steps; i++) {
        var f = i / steps;
        var inten = Math.pow(10, -A * f);
        ctx.fillStyle = 'rgba(230,240,255,' + (0.15 + 0.8 * inten).toFixed(2) + ')';
        ctx.fillRect(cx + 2 + f * (cw - 4), cy + chh / 2 - 2, (cw - 4) / steps, 4);
      }

      // سهم داخل وخارج
      ctx.fillStyle = 'rgba(200,215,235,0.8)';
      ctx.font = '600 10px "Noto Kufi Arabic",system-ui,sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(api.t('ضوء داخل 100%', 'light in 100%'), cx - 8, cy - 10);
      ctx.fillText(api.t('خارج ' + (T * 100).toFixed(1) + '%', 'out ' + (T * 100).toFixed(1) + '%'), cx + cw + 8, cy - 10);
      ctx.fillStyle = 'rgba(160,185,215,0.7)';
      ctx.fillText(api.t('المسار ' + path.toFixed(1) + ' سم', 'path ' + path.toFixed(1) + ' cm'), cx, cy + chh + 18);

      // منحنى الامتصاص مع التركيز
      var gx0 = w * 0.48, gx1 = w * 0.94, gy0 = h * 0.80, gyT = h * 0.20;
      var maxA = Math.max(0.5, EPS * 100e-6 * path); // أعلى امتصاص عند أقصى تركيز وطول المسار الحالي
      function X(c) { return gx0 + (c / 100) * (gx1 - gx0); }
      function Y(a) { return gy0 - (Math.min(a, maxA) / maxA) * (gy0 - gyT); }
      ctx.strokeStyle = 'rgba(120,160,200,0.3)'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(gx0, gy0); ctx.lineTo(gx1, gy0); ctx.moveTo(gx0, gy0); ctx.lineTo(gx0, gyT); ctx.stroke();
      ctx.beginPath();
      for (var k = 0; k <= 60; k++) {
        var c = (k / 60) * 100;
        if (k === 0) ctx.moveTo(X(c), Y(EPS * (c * 1e-6) * path)); else ctx.lineTo(X(c), Y(EPS * (c * 1e-6) * path));
      }
      ctx.strokeStyle = '#37d6c2'; ctx.lineWidth = 2.2; ctx.stroke();
      // نقطة الحالة الحالية
      ctx.beginPath(); ctx.arc(X(conc), Y(A), 5, 0, Math.PI * 2);
      ctx.fillStyle = '#f7b23f'; ctx.fill();

      ctx.fillStyle = 'rgba(160,185,215,0.75)';
      ctx.font = '600 10.5px "Noto Kufi Arabic",system-ui,sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(api.t('الامتصاص A مقابل التركيز', 'absorbance A against concentration'), gx0 + 4, gyT - 6);
      ctx.textAlign = 'right'; ctx.fillStyle = 'rgba(200,215,235,0.8)';
      ctx.fillText(maxA.toFixed(0), gx0 - 8, gyT + 4);
      ctx.fillText('0', gx0 - 8, gy0 + 4);
      ctx.textAlign = 'left'; ctx.fillStyle = 'rgba(160,185,215,0.6)';
      ctx.fillText(api.t('التركيز 0 ← 100 ميكرومول/لتر', 'concentration 0 to 100 µmol/L'), gx0 + 4, gy0 + 18);

      mA.set(A.toFixed(2));
      mT.set((T * 100).toFixed(1));
      mAbs.set(((1 - T) * 100).toFixed(1));
    }

    api.setTakeaway(api.t(
      '<b>الخلاصة:</b> الامتصاص بيتجمع بالجمع (خطي مع التركيز والمسار)، والنفاذية بتتضاعف بالقسمة (أُسّية). عشان كده المختبر بيقيس A مش T.',
      '<b>Takeaway:</b> Absorbance adds up, linear in concentration and path length, while transmittance multiplies, so it is exponential. That is why labs measure A rather than T.'));

    api.anim(function () { draw(); });
    draw();
  }
});
