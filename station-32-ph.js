LAB.define({
  id: 'ph', num: 32,
  category: 'chemistry',
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M9 3h6v5l4 11a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2L9 8z"/><path d="M7.5 14h9"/></svg>',
  title: { ar: 'الـ pH مقياس لوغاريتمي، مش خطّي', en: 'pH is logarithmic, not linear' },
  subtitle: { ar: 'الحموض والقواعد', en: 'Acids and bases' },
  card: { ar: 'pH = −log[H⁺]. نزول الرقم درجة واحدة يعني حموضة أعلى 10 مرات — مش درجة واحدة.', en: 'pH = −log[H⁺]. One step down the scale means ten times the acidity, not one unit more.' },
  fact: {
    ar: 'الماء النقي عند 25 °م: [H⁺] = 10⁻⁷ مول/لتر، pH = 7. عصير الليمون pH ≈ 2 (تركيز الحمض 100,000 ضعف الماء)، والخل ≈ 3، والقهوة ≈ 5، والحليب ≈ 6.5، وصابون ≈ 9.5، ومبيّض ≈ 12.5. الحمض القوي بيتفكك كليًا، والضعيف لأ (حمض الخليك Ka = 1.8×10⁻⁵).',
    en: 'Pure water at 25 °C has [H⁺] = 10⁻⁷ mol/L, pH 7. Lemon juice is about pH 2, a hundred thousand times more acidic; vinegar 3, coffee 5, milk 6.5, soap 9.5, bleach 12.5. A strong acid dissociates completely, a weak one does not (acetic acid Ka = 1.8×10⁻⁵).'
  },
  tryThis: {
    ar: '<b>جرّب:</b> بدّل بين «حمض قوي» و«حمض ضعيف» بنفس التركيز — الـ pH بيختلف أكتر من درجة.',
    en: '<b>Try this:</b> switch between strong and weak acid at the same concentration: the pH moves by more than a whole unit.'
  },
  schematic: true,
  source: { label: 'pH — pH = −log₁₀[H⁺]; weak-acid Ka for acetic acid 1.8×10⁻⁵', url: 'https://en.wikipedia.org/wiki/PH' },

  init: function (api) {
    var st = api.stage({ ratio: 0.44 });
    var conc = 0.01, strong = true;

    var mPH = api.metric({ label: { ar: 'الـ pH', en: 'pH' } });
    var mH = api.metric({ label: { ar: '[H⁺]', en: '[H⁺]' }, unit: 'mol/L' });
    var mKind = api.metric({ label: { ar: 'التصنيف', en: 'Class' } });

    api.ui.slider(api.panel, {
      label: { ar: 'التركيز الاسمي', en: 'Nominal concentration' }, min: 0.00001, max: 0.1, step: 0.00001, value: conc,
      format: function (v) { return v.toExponential(1) + ' M'; },
      oninput: function (v) { conc = v; draw(); }
    });
    api.ui.segmented(api.panel, {
      label: { ar: 'نوع الحمض', en: 'Acid type' }, value: 'strong',
      options: [
        { value: 'strong', label: { ar: 'قوي (HCl)', en: 'strong (HCl)' } },
        { value: 'weak', label: { ar: 'ضعيف (خل)', en: 'weak (acetic)' } }
      ],
      onchange: function (v) { strong = v === 'strong'; draw(); }
    });

    var Ka = 1.8e-5;

    // [H+] للحمض الضعيف من حل معادلة التفكك: x²/(C−x) = Ka
    function hPlus() {
      if (strong) return conc;
      var C = conc, disc = Math.sqrt(Ka * Ka + 4 * Ka * C);
      return (-Ka + disc) / 2;
    }

    function draw() {
      var ctx = st.ctx, w = st.w, h = st.h;
      ctx.clearRect(0, 0, w, h);
      var bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, '#050a14'); bg.addColorStop(1, '#03060c');
      ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);

      var ph = -Math.log10(hPlus());
      // شريط الألوان من 0 إلى 14
      var x0 = w * 0.08, x1 = w * 0.92, y = h * 0.34, bh = 26;
      for (var i = 0; i <= 14; i++) {
        var px = x0 + (i / 14) * (x1 - x0);
        var seg = (x1 - x0) / 14;
        var col = i < 6 ? 'rgba(239,100,114,' + (0.25 + i * 0.08) + ')'
          : i <= 8 ? 'rgba(120,200,140,0.55)'
          : 'rgba(74,140,224,' + (0.25 + (i - 8) * 0.08) + ')';
        ctx.fillStyle = col;
        ctx.fillRect(px, y, seg, bh);
      }
      // مؤشر القيمة
      var mx = x0 + (Math.max(0, Math.min(14, ph)) / 14) * (x1 - x0);
      ctx.fillStyle = '#eaf1fa';
      ctx.beginPath();
      ctx.moveTo(mx, y - 12); ctx.lineTo(mx - 7, y - 24); ctx.lineTo(mx + 7, y - 24); ctx.closePath(); ctx.fill();

      ctx.font = '600 10px "Noto Kufi Arabic",system-ui,sans-serif';
      ctx.fillStyle = 'rgba(160,185,215,0.8)';
      ctx.textAlign = 'center';
      for (var k = 0; k <= 14; k += 2) {
        ctx.fillText(String(k), x0 + (k / 14) * (x1 - x0), y + bh + 16);
      }
      ctx.textAlign = 'left';
      ctx.fillText(api.t('حمضي', 'acidic'), x0, y + bh + 34);
      ctx.textAlign = 'right';
      ctx.fillText(api.t('قلوي', 'alkaline'), x1, y + bh + 34);
      ctx.textAlign = 'center';
      ctx.fillStyle = '#37d6c2';
      ctx.font = '700 20px "Noto Kufi Arabic",system-ui,sans-serif';
      ctx.fillText('pH = ' + ph.toFixed(2), w / 2, h * 0.82);

      mPH.set(ph.toFixed(2));
      mH.set(hPlus().toExponential(2));
      var cls = ph < 6.5 ? api.t('حمضي', 'acidic') : ph > 7.5 ? api.t('قلوي', 'alkaline') : api.t('متعادل', 'neutral');
      mKind.set(cls);
      mKind.tone(ph < 6.5 ? '#ef6472' : ph > 7.5 ? '#4a8ce0' : '#37d6c2');
    }

    api.setTakeaway(api.t(
      '<b>الخلاصة:</b> كل درجة في الـ pH = ×10 في التركيز. عشان كده تخفيف حمض 100 مرة بينزّل الرقم درجتين بس.',
      '<b>Takeaway:</b> Each pH unit is a factor of ten in concentration, so diluting an acid a hundredfold drops the number by just two.'));

    api.anim(function (dt) { draw(); });
    draw();
  }
});
