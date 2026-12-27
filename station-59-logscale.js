LAB.define({
  id: 'logscale', num: 59,
  category: 'maths',
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M3 20h18"/><path d="M6 20V14M10 20V10M14 20V7M18 20V4"/></svg>',
  title: { ar: 'المقاييس اللوغاريتمية: نفس المسافة، أضعاف الفرق', en: 'Log scales: equal steps, multiplying differences' },
  subtitle: { ar: 'المقاييس اللوغاريتمية', en: 'Log scales' },
  card: { ar: 'ديسيبل، ريختر، pH — كلهم بيقيسوا بالقوة (لوغاريتم). خطوة واحدة على المسطرة معناها الضرب في رقم ثابت، مش الجمع.', en: 'Decibels, Richter, pH: all measure by powers of ten. One step along the scale multiplies, it does not add.' },
  fact: {
    ar: 'ديسيبل للقدرة: dB = 10·log₁₀(P/P₀)، وللسعة (جهد/ضغط صوت) 20·log₁₀. 60 dB مش ضعف 30 dB — ده ألف مرة قدرة. ريختر: كل درجة = ×10 في السعة و×31.6 (10^1.5) في الطاقة؛ زلزال 7 بيطلع طاقة أكتر من 6 بحوالي 32 مرة، ومن 5 بحوالي 1000 مرة. pH = −log₁₀[H⁺]: الفرق بين pH 3 وpH 7 معناه حامضية أعلى 10,000 مرة. الأذن والإحساس بالإضاءة بيشتغلوا لوغاريتميًا برضه، فالمقياس ده قريب من الإحساس البشري.',
    en: 'Decibels for power: dB = 10·log₁₀(P/P₀); for amplitude (voltage, sound pressure) 20·log₁₀. 60 dB is not twice 30 dB, it is a thousand times the power. Richter: each step is ×10 in amplitude and ×31.6 (10^1.5) in energy, so a magnitude 7 quake releases about 32 times the energy of a 6 and about 1,000 times a 5. pH = −log₁₀[H⁺]: the gap from pH 3 to pH 7 means 10,000 times more acidity. Hearing and brightness perception work logarithmically too, which is why these scales match human sensation.'
  },
  tryThis: {
    ar: '<b>جرّب:</b> على مقياس الديسيبل، حرّك من 60 لـ 70 — النسبة الخطية بتتضاعف ×10، مش بتزيد 10%.',
    en: '<b>Try this:</b> on the decibel scale slide from 60 to 70. The linear ratio multiplies by ten, it does not rise by 10%.'
  },
  schematic: false,
  source: { label: 'Decibel, Richter magnitude scale, pH — logarithmic measures', url: 'https://en.wikipedia.org/wiki/Logarithmic_scale' },

  init: function (api) {
    var st = api.stage({ ratio: 0.42 });
    var scale = 'db', frac = 0.65;

    var mRatio = api.metric({ label: { ar: 'النسبة الخطية', en: 'Linear ratio' } });
    var mDec = api.metric({ label: { ar: 'عدد الخانات العشرية', en: 'Powers of ten' } });
    var mThird = api.metric({ label: { ar: 'الطاقة النسبية', en: 'Relative energy' } });

    // إعدادات كل مقياس: مداه، ومعنى قيمة واحدة عليه
    var SCALES = {
      db: {
        lo: 0, hi: 120, step: 1, unit: 'dB',
        label: { ar: 'مستوى الصوت (dB)', en: 'Sound level (dB)' },
        // القدرة النسبية: 10^(dB/10)
        ratio: function (v) { return Math.pow(10, v / 10); },
        decades: function (v) { return v / 10; },
        // السعة (جهد/ضغط) بتتضاعف بـ 10^(dB/20) — أقل من القدرة بمرتين في الأس
        thirdLabel: { ar: 'السعة النسبية', en: 'Relative amplitude' },
        third: function (v) { return Math.pow(10, v / 20); },
        note: { ar: '0 dB = حد السمع، 120 dB = ألم', en: '0 dB is the hearing threshold, 120 dB is pain' }
      },
      richter: {
        lo: 1, hi: 9, step: 0.1, unit: 'M',
        label: { ar: 'قوة الزلزال (ريختر)', en: 'Earthquake magnitude' },
        // السعة بتتضاعف ×10 لكل درجة
        ratio: function (v) { return Math.pow(10, v); },
        decades: function (v) { return v; },
        thirdLabel: { ar: 'الطاقة النسبية', en: 'Relative energy' },
        third: function (v) { return Math.pow(10, 1.5 * v); },
        note: { ar: 'كل درجة ×31.6 في الطاقة', en: 'each step is ×31.6 in energy' }
      },
      ph: {
        lo: 0, hi: 14, step: 0.1, unit: '',
        label: { ar: 'الحامضية (pH)', en: 'Acidity (pH)' },
        // تركيز أيون الهيدروجين: 10^−pH، ونقارنه بالمعادل (pH 7)
        ratio: function (v) { return Math.pow(10, Math.abs(7 - v)); },
        decades: function (v) { return Math.abs(7 - v); },
        thirdLabel: { ar: '[H⁺] مول/لتر', en: '[H⁺] mol/L' },
        third: function (v) { return Math.pow(10, -v); },
        note: { ar: 'أقل من 7 حامضي، أكبر من 7 قلوي', en: 'below 7 acidic, above 7 alkaline' }
      }
    };

    api.ui.segmented(api.panel, {
      label: { ar: 'المقياس', en: 'Scale' },
      value: 'db',
      options: [
        { value: 'db', label: { ar: 'ديسيبل', en: 'Decibels' } },
        { value: 'richter', label: { ar: 'ريختر', en: 'Richter' } },
        { value: 'ph', label: { ar: 'pH', en: 'pH' } }
      ],
      onchange: function (v) { scale = v; draw(); }
    });
    // شريط واحد بنسبة 0..1 بيتحوّل لقيمة المقياس المختار
    api.ui.slider(api.panel, {
      label: { ar: 'القراءة على المقياس', en: 'Reading on the scale' }, min: 0, max: 1, step: 0.001, value: frac,
      format: function (v) {
        var s = SCALES[scale];
        var val = s.lo + v * (s.hi - s.lo);
        return (scale === 'ph' ? 'pH ' : '') + val.toFixed(scale === 'db' ? 0 : 1) + (scale === 'db' ? ' dB' : (scale === 'richter' ? ' M' : ''));
      },
      oninput: function (v) { frac = v; draw(); }
    });

    function draw() {
      var ctx = st.ctx, w = st.w, h = st.h;
      var s = SCALES[scale];
      var val = s.lo + frac * (s.hi - s.lo);
      ctx.clearRect(0, 0, w, h);
      var bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, '#050a14'); bg.addColorStop(1, '#03060c');
      ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);

      var gx0 = w * 0.08, gx1 = w * 0.94, gy = h * 0.52;
      var maxDec = s.decades(s.hi);
      // مسطرة لوغاريتمية: الموضع = عدد الخانات العشرية / أقصى خانات
      function X(dec) { return gx0 + (dec / maxDec) * (gx1 - gx0); }

      // خط المسطرة
      ctx.strokeStyle = 'rgba(120,160,200,0.45)';
      ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(gx0, gy); ctx.lineTo(gx1, gy); ctx.stroke();

      // علامات الخانات العشرية
      ctx.font = '600 9.5px "Noto Kufi Arabic",system-ui,sans-serif';
      ctx.textAlign = 'center';
      var stepDec = maxDec > 8 ? Math.round(maxDec / 6) : 1;
      for (var d = 0; d <= maxDec + 0.001; d += stepDec) {
        var x = X(d);
        ctx.strokeStyle = 'rgba(120,160,200,0.5)';
        ctx.beginPath(); ctx.moveTo(x, gy - 6); ctx.lineTo(x, gy + 6); ctx.stroke();
        ctx.fillStyle = 'rgba(150,175,205,0.75)';
        ctx.fillText('10' + (d === 0 ? '⁰' : (d === 1 ? '¹' : (d === 2 ? '²' : (d === 3 ? '³' : (d === 4 ? '⁴' : (d === 5 ? '⁵' : (d === 6 ? '⁶' : (d === 8 ? '⁸' : (d === 10 ? '¹⁰' : (d === 12 ? '¹²' : String(d))))))))))), x, gy + 22);
      }

      // المؤشر
      var curDec = s.decades(val);
      var cx = X(curDec);
      ctx.strokeStyle = '#f7b23f';
      ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.moveTo(cx, gy - 26); ctx.lineTo(cx, gy + 10); ctx.stroke();
      ctx.fillStyle = '#f7b23f';
      ctx.beginPath(); ctx.arc(cx, gy - 26, 5, 0, Math.PI * 2); ctx.fill();

      // قراءة القيمة فوق المؤشر
      ctx.textAlign = 'center';
      ctx.font = '700 13px "Noto Kufi Arabic",system-ui,sans-serif';
      ctx.fillStyle = '#f7b23f';
      ctx.fillText((scale === 'ph' ? 'pH ' : '') + val.toFixed(scale === 'db' ? 0 : 1), cx, gy - 40);

      ctx.font = '600 10.5px "Noto Kufi Arabic",system-ui,sans-serif';
      ctx.fillStyle = 'rgba(160,185,215,0.75)';
      ctx.textAlign = 'left';
      ctx.fillText(api.pick(s.note), gx0, h * 0.86);
      ctx.fillStyle = 'rgba(55,214,194,0.9)';
      ctx.fillText(api.t('المسافة على المسطرة = الأس، مش الفرق', 'distance on the ruler is the exponent, not the difference'), gx0, h * 0.94);

      // الأرقام: النسبة الخطية بعدد مقروء
      var ratio = s.ratio(val);
      mRatio.set(ratio >= 1e6 ? (ratio / 1e6).toFixed(1) + '×10⁶' : Math.round(ratio).toLocaleString('en-US') + '×');
      mDec.set(curDec.toFixed(1));
      var third = s.third(val);
      mThird.set(third >= 1e6 ? (third / 1e6).toFixed(1) + '×10⁶' : (third < 0.001 ? third.toExponential(1) : (third >= 100 ? Math.round(third).toLocaleString('en-US') : third.toFixed(3))));
    }

    api.setTakeaway(api.t(
      '<b>الخلاصة:</b> المقاييس اللوغاريتمية بتحوّل الضرب لجمع. عشان كده 70 dB مش «أعلى شوية» من 60 — ده عشرة أضعاف القدرة.',
      '<b>Takeaway:</b> Log scales turn multiplication into addition, which is why 70 dB is not a bit louder than 60: it is ten times the power.'));

    api.anim(function () { draw(); });
    draw();
  }
});
