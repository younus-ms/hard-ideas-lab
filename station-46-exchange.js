LAB.define({
  id: 'exchange', num: 46,
  category: 'biology',
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M4 8c4 0 4 8 8 8s4-8 8-8"/><path d="M4 16c4 0 4-8 8-8s4 8 8 8" opacity=".45"/></svg>',
  title: { ar: 'الطيّ هو الحل: مساحة أكتر في نفس الحجم', en: 'Folding is the answer: more area in the same volume' },
  subtitle: { ar: 'أسطح التبادل', en: 'Exchange surfaces' },
  card: { ar: 'كل ما الخلية تكبر، نسبة السطح للحجم تقل. الحل مش تكبير الخلية — الحل طيّ السطح: حويصلات، خملات، شعيرات.', en: 'As a cell grows its surface-to-volume ratio falls. The fix is not a bigger cell but a folded surface: alveoli, villi, capillaries.' },
  fact: {
    ar: 'لكعب طول ضلعه a: المساحة 6a² والحجم a³، فالنسبة 6/a. خلية 10 ميكرومتر نسبتها 0.6 لكل ميكرومتر، وخلية 100 ميكرومتر نسبتها 0.06 — عُشر التبادل لنفس الحجم. الرئة البشرية: 480 مليون حويصلة بقطر 200–300 ميكرومتر تعطي 50–75 متر مربع، والأمعاء الدقيقة بخملاتها تعطي حوالي 30 متر مربع. الجسم كله بيعوّض بالطيّ مش بالكبر.',
    en: 'For a cube of side a, area is 6a² and volume a³, so the ratio is 6/a. A 10 µm cell has 0.6 per µm, a 100 µm cell 0.06: a tenth of the exchange for the same volume. Human lungs hold 480 million alveoli of 200–300 µm, giving 50–75 m², and the small intestine with its villi gives about 30 m². The body compensates by folding, not by growing.'
  },
  tryThis: {
    ar: '<b>جرّب:</b> كبّر الخلية من 10 لـ 100 ميكرومتر وشوف نسبة السطح للحجم بتنزل لعُشر — وبعدين شغّل الطيّ.',
    en: '<b>Try this:</b> grow the cell from 10 to 100 µm and watch the ratio fall tenfold, then switch folding on.'
  },
  schematic: true,
  source: { label: 'Surface area to volume ratio 6/a for a cube; lung 480 million alveoli, 50–75 m²; gut ≈30 m²', url: 'https://en.wikipedia.org/wiki/Surface-area-to-volume_ratio' },

  init: function (api) {
    var st = api.stage({ ratio: 0.46 });
    var sizeUm = 20, folds = 1, folded = false;

    var mSA = api.metric({ label: { ar: 'السطح', en: 'Surface' }, unit: 'µm²' });
    var mSV = api.metric({ label: { ar: 'سطح ÷ حجم', en: 'Area ÷ volume' }, unit: '1/µm' });
    var mEff = api.metric({ label: { ar: 'السطح الفعّال', en: 'Effective surface' }, unit: 'µm²' });

    api.ui.slider(api.panel, {
      label: { ar: 'حجم الخلية (الضلع)', en: 'Cell size (side)' }, min: 5, max: 200, step: 1, value: sizeUm,
      format: function (v) { return v + ' µm'; }, oninput: function (v) { sizeUm = v; draw(); }
    });
    api.ui.toggle(api.panel, {
      label: { ar: 'طيّ السطح', en: 'Folded surface' }, value: false,
      onLabel: { ar: 'مطوي', en: 'folded' }, offLabel: { ar: 'أملس', en: 'smooth' },
      onchange: function (v) { folded = v; draw(); }
    });
    api.ui.slider(api.panel, {
      label: { ar: 'معامل الطيّ', en: 'Fold factor' }, min: 1, max: 30, step: 1, value: 1,
      format: function (v) { return '×' + v; }, oninput: function (v) { folds = v; draw(); }
    });

    function draw() {
      var ctx = st.ctx, w = st.w, h = st.h;
      ctx.clearRect(0, 0, w, h);
      var bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, '#050a14'); bg.addColorStop(1, '#03060c');
      ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);

      var side = 6 * sizeUm * sizeUm;
      var vol = Math.pow(sizeUm, 3);
      var ratio = side / vol;
      var f = folded ? folds : 1;
      var eff = side * f;

      // المكعب بحجم نسبي (لوغاريتمي)
      var s = 40 + (Math.log10(sizeUm) - Math.log10(5)) / (Math.log10(200) - Math.log10(5)) * (Math.min(w, h) * 0.28);
      var cx = w * 0.30, cy = h * 0.52;
      ctx.fillStyle = 'rgba(55,214,194,0.16)';
      ctx.fillRect(cx - s / 2, cy - s / 2, s, s);
      ctx.strokeStyle = '#37d6c2'; ctx.lineWidth = 2;
      ctx.strokeRect(cx - s / 2, cy - s / 2, s, s);
      // طيّات على السطح
      if (folded) {
        ctx.strokeStyle = 'rgba(55,214,194,0.5)';
        ctx.lineWidth = 1;
        for (var i = 1; i < 8; i++) {
          var yy = cy - s / 2 + (s / 8) * i;
          ctx.beginPath(); ctx.moveTo(cx - s / 2, yy); ctx.lineTo(cx + s / 2, yy); ctx.stroke();
        }
      }

      ctx.font = '700 13px "Noto Kufi Arabic",system-ui,sans-serif';
      ctx.fillStyle = '#eaf1fa';
      ctx.textAlign = 'center';
      ctx.fillText(sizeUm + ' µm', cx, cy + s / 2 + 24);

      // أعمدة المقارنة
      var bx = w * 0.58, by = h * 0.26, bw = w * 0.34;
      var maxEff = 6 * 200 * 200 * 30;
      function bar(y, frac, color, label, val) {
        ctx.fillStyle = 'rgba(255,255,255,0.06)';
        ctx.fillRect(bx, y, bw, 14);
        ctx.fillStyle = color;
        ctx.fillRect(bx, y, bw * Math.min(1, frac), 14);
        ctx.fillStyle = 'rgba(180,200,225,0.9)';
        ctx.font = '600 10.5px "Noto Kufi Arabic",system-ui,sans-serif';
        ctx.textAlign = 'left';
        ctx.fillText(label + '  ' + val, bx, y - 6);
      }
      bar(by, side / (6 * 200 * 200), 'rgba(120,160,200,0.6)', api.t('السطح', 'surface'), side.toExponential(1) + ' µm²');
      bar(by + 52, eff / maxEff, 'rgba(55,214,194,0.85)', api.t('السطح الفعّال', 'effective'), eff.toExponential(1) + ' µm²');

      // مؤشر الخطر
      ctx.textAlign = 'left';
      ctx.fillStyle = ratio < 0.1 ? '#ef6472' : '#37d6c2';
      ctx.font = '700 13px "Noto Kufi Arabic",system-ui,sans-serif';
      ctx.fillText(ratio < 0.1 ? api.t('تبادل ضعيف — الخلية كبيرة', 'poor exchange: cell too big')
        : api.t('تبادل كافي', 'exchange is enough'), bx, by + 100);

      mSA.set(side.toFixed(0));
      mSV.set(ratio.toFixed(3));
      mEff.set(eff.toFixed(0));
    }

    api.setTakeaway(api.t(
      '<b>الخلاصة:</b> الكِبَر بيقتل التبادل: النسبة بتقل عكسيًا مع الحجم. الطيّ بيرجّع المساحة بدون تكبير الحجم — وده سبب إن الرئة والأمعاء فيهم كل التلافيف دي.',
      '<b>Takeaway:</b> Growing hurts exchange: the ratio falls as size rises. Folding restores the area without the volume, which is why lungs and guts are so convoluted.'));

    api.anim(function (dt) { draw(); });
    draw();
  }
});
