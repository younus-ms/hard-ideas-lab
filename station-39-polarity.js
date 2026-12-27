LAB.define({
  id: 'polarity', num: 39,
  category: 'chemistry',
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><circle cx="6" cy="12" r="3"/><circle cx="18" cy="12" r="4"/><path d="M9.5 12h4"/><path d="M15 12l-2-2M15 12l-2 2" opacity=".6"/></svg>',
  title: { ar: 'الرابطة بين ذرتين مختلفتين بتبقى مشحونة', en: 'A bond between different atoms carries charge' },
  subtitle: { ar: 'الروابط', en: 'Bonding' },
  card: { ar: 'الفرق في الكهرسلبية بيحدد نوع الرابطة: أقل من 0.4 تساهمية نقية، 0.4–1.7 تساهمية قطبية، أكبر من 1.7 أيونية.', en: 'The electronegativity gap sets the bond: under 0.4 nonpolar covalent, 0.4–1.7 polar covalent, above 1.7 ionic.' },
  fact: {
    ar: 'كهرسلبية باولينج: H 2.20، C 2.55، N 3.04، O 3.44، Cl 3.16، Na 0.93، K 0.82. الفرق في H–Cl = 0.96 → رابطة قطبية، والهيدروجين بيبقى δ⁺ والكلور δ⁻. Na–Cl = 2.23 → أيونية. H–H = 0 → نقية. نسبة الطابع الأيوني تقريبًا = 1 − e^(−0.25·ΔEN²): لـ H–Cl حوالي 20%، ولـ Na–Cl حوالي 71%. نفس السبب اللي بيخلّي الماء مذيب قوي: جزيئه متقطب.',
    en: 'Pauling electronegativities: H 2.20, C 2.55, N 3.04, O 3.44, Cl 3.16, Na 0.93, K 0.82. H–Cl differs by 0.96, a polar bond with H δ⁺ and Cl δ⁻; Na–Cl is 2.23, ionic; H–H is 0, pure. Ionic character is roughly 1 − e^(−0.25·ΔEN²): about 20% for H–Cl and 71% for Na–Cl. The same polarity is why water dissolves so much.'
  },
  tryThis: {
    ar: '<b>جرّب:</b> قارن H–Cl (0.96) بـ Na–Cl (2.23): الأولى رابطة قطبية، التانية أيونية بالكامل تقريبًا.',
    en: '<b>Try this:</b> compare H–Cl (0.96) with Na–Cl (2.23): the first is a polar bond, the second almost fully ionic.'
  },
  schematic: true,
  source: { label: 'Pauling electronegativity — ΔEN thresholds and ionic character 1 − e^(−0.25ΔEN²)', url: 'https://en.wikipedia.org/wiki/Electronegativity' },

  init: function (api) {
    var st = api.stage({ ratio: 0.44 });
    var A = 'H', B = 'H', enA = 2.20, enB = 2.20, pair = 'H–H';

    var mD = api.metric({ label: { ar: 'فرق الكهرسلبية', en: 'ΔEN' } });
    var mKind = api.metric({ label: { ar: 'نوع الرابطة', en: 'Bond type' } });
    var mIon = api.metric({ label: { ar: 'الطابع الأيوني', en: 'Ionic character' }, unit: '%' });

    api.ui.segmented(api.panel, {
      label: { ar: 'الزوج', en: 'Atom pair' }, value: 'hh',
      options: [
        { value: 'hh', label: { ar: 'H–H', en: 'H–H' } },
        { value: 'hcl', label: { ar: 'H–Cl', en: 'H–Cl' } },
        { value: 'co', label: { ar: 'C–O', en: 'C–O' } },
        { value: 'nacl', label: { ar: 'Na–Cl', en: 'Na–Cl' } }
      ],
      onchange: function (v) {
        if (v === 'hh') { A = 'H'; B = 'H'; enA = 2.20; enB = 2.20; pair = 'H–H'; }
        if (v === 'hcl') { A = 'H'; B = 'Cl'; enA = 2.20; enB = 3.16; pair = 'H–Cl'; }
        if (v === 'co') { A = 'C'; B = 'O'; enA = 2.55; enB = 3.44; pair = 'C–O'; }
        if (v === 'nacl') { A = 'Na'; B = 'Cl'; enA = 0.93; enB = 3.16; pair = 'Na–Cl'; }
        draw();
      }
    });

    function delta() { return Math.abs(enA - enB); }

    function draw() {
      var ctx = st.ctx, w = st.w, h = st.h;
      ctx.clearRect(0, 0, w, h);
      var bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, '#050a14'); bg.addColorStop(1, '#03060c');
      ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);

      var d = delta();
      var cy = h * 0.46;
      var ax = w * 0.34, bx = w * 0.66;
      // حجم الدائرة يعكس الكهرسلبية نسبيًا
      var rA = 16 + enA * 3, rB = 16 + enB * 3;
      var gA = ctx.createRadialGradient(ax - 5, cy - 5, 3, ax, cy, rA);
      gA.addColorStop(0, 'rgba(190,215,240,0.95)'); gA.addColorStop(1, 'rgba(120,150,190,0.75)');
      ctx.fillStyle = gA; ctx.beginPath(); ctx.arc(ax, cy, rA, 0, Math.PI * 2); ctx.fill();
      var gB = ctx.createRadialGradient(bx - 5, cy - 5, 3, bx, cy, rB);
      gB.addColorStop(0, 'rgba(255,225,180,0.95)'); gB.addColorStop(1, 'rgba(200,150,80,0.8)');
      ctx.fillStyle = gB; ctx.beginPath(); ctx.arc(bx, cy, rB, 0, Math.PI * 2); ctx.fill();

      ctx.font = '700 15px "Noto Kufi Arabic",system-ui,sans-serif';
      ctx.fillStyle = '#0a1420';
      ctx.textAlign = 'center';
      ctx.fillText(A, ax, cy + 5);
      ctx.fillText(B, bx, cy + 5);

      // الرابطة: سمكها يعكس الطابع الأيوني
      var ionic = 1 - Math.exp(-0.25 * d * d);
      ctx.strokeStyle = 'rgba(200,220,240,' + (0.35 + (1 - ionic) * 0.55) + ')';
      ctx.lineWidth = 2 + (1 - ionic) * 4;
      ctx.beginPath(); ctx.moveTo(ax + rA, cy); ctx.lineTo(bx - rB, cy); ctx.stroke();

      // سهم القطبية من الموجب للسالب
      if (d > 0.05) {
        var from = enA > enB ? bx : ax, to = enA > enB ? ax : bx;
        var dir = to > from ? 1 : -1;
        var sx = from + dir * 26, ex = to - dir * 26;
        ctx.strokeStyle = 'rgba(239,100,114,0.9)';
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(sx, cy - 34); ctx.lineTo(ex, cy - 34); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(ex, cy - 34); ctx.lineTo(ex - dir * 9, cy - 39); ctx.lineTo(ex - dir * 9, cy - 29); ctx.closePath();
        ctx.fillStyle = 'rgba(239,100,114,0.9)'; ctx.fill();
      }

      // شحنات جزئية
      ctx.font = '600 13px "Noto Kufi Arabic",system-ui,sans-serif';
      if (d > 0.05) {
        ctx.fillStyle = 'rgba(160,200,235,0.95)';
        ctx.fillText(enA > enB ? 'δ⁺' : 'δ⁻', ax, cy - rA - 10);
        ctx.fillStyle = 'rgba(240,200,150,0.95)';
        ctx.fillText(enB > enA ? 'δ⁻' : 'δ⁺', bx, cy - rB - 10);
      }

      // شريط الطابع الأيوني
      var barX = w * 0.18, barY = h * 0.80, barW = w * 0.64;
      ctx.fillStyle = 'rgba(255,255,255,0.07)';
      ctx.fillRect(barX, barY, barW, 12);
      ctx.fillStyle = '#37d6c2';
      ctx.fillRect(barX, barY, barW * ionic, 12);
      ctx.strokeStyle = 'rgba(255,255,255,0.15)';
      ctx.strokeRect(barX, barY, barW, 12);
      ctx.fillStyle = 'rgba(160,185,215,0.85)';
      ctx.font = '600 10.5px "Noto Kufi Arabic",system-ui,sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(api.t('تساهمية نقية', 'nonpolar'), barX, barY + 28);
      ctx.textAlign = 'right';
      ctx.fillText(api.t('أيونية', 'ionic'), barX + barW, barY + 28);

      mD.set(d.toFixed(2));
      var kind = d < 0.4 ? api.t('تساهمية نقية', 'nonpolar covalent')
        : d <= 1.7 ? api.t('تساهمية قطبية', 'polar covalent') : api.t('أيونية', 'ionic');
      mKind.set(kind);
      mKind.tone(d < 0.4 ? '#37d6c2' : d <= 1.7 ? '#f7b23f' : '#ef6472');
      mIon.set((ionic * 100).toFixed(0));
    }

    api.setTakeaway(api.t(
      '<b>الخلاصة:</b> الرابطة مش «تساهمية أو أيونية» بالكامل — ده طيف. الفرق في الكهرسلبية بيقول مكان الرابطة على الطيف، والطابع الأيوني نسبة مش صفر أو مية.',
      '<b>Takeaway:</b> Bonds are not simply covalent or ionic but a spectrum, and the electronegativity gap places the bond on it. Ionic character is a percentage, not a yes or no.'));

    api.anim(function (dt) { draw(); });
    draw();
  }
});
