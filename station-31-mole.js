LAB.define({
  id: 'mole', num: 31,
  category: 'chemistry',
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><circle cx="7" cy="8" r="2.4"/><circle cx="16" cy="7" r="2"/><circle cx="12" cy="15" r="2.6"/><circle cx="19" cy="16" r="1.8"/></svg>',
  title: { ar: 'المول: جسر بين الجرام والجزيئات', en: 'The mole: a bridge from grams to molecules' },
  subtitle: { ar: 'الحسابات الكيميائية', en: 'Chemical amounts' },
  card: { ar: 'عدد المولات = الكتلة ÷ الكتلة المولية. والمول الواحد فيه 6.022×10²³ جزيء، مهما كانت المادة.', en: 'Moles = mass ÷ molar mass, and one mole holds 6.022×10²³ particles whatever the substance.' },
  fact: {
    ar: 'عدد أفوجادرو N_A = 6.02214076×10²³ لكل مول (ثابت مُعرَّف بالضبط منذ 2019). الكتلة المولية للماء 18.015 جم/مول، ثاني أكسيد الكربون 44.01، ملح الطعام 58.44، الجلوكوز 180.16، الذهب 196.97. يعني 18 جم ماء و197 جم ذهب فيهم نفس عدد الجزيئات — لكن أحجامهم مختلفة تمامًا.',
    en: 'Avogadro’s number is 6.02214076×10²³ per mole, an exactly defined constant since 2019. Molar masses: water 18.015 g/mol, carbon dioxide 44.01, table salt 58.44, glucose 180.16, gold 196.97. So 18 g of water and 197 g of gold hold the same number of particles, in wildly different volumes.'
  },
  tryThis: {
    ar: '<b>جرّب:</b> خلّي المادة ماء والكتلة 18.015 جم — هتلاقي مول واحد بالظبط و6.02×10²³ جزيء.',
    en: '<b>Try this:</b> pick water and set the mass to 18.015 g: exactly one mole and 6.02×10²³ molecules.'
  },
  schematic: true,
  source: { label: 'Avogadro constant — 6.02214076×10²³ mol⁻¹ (SI, exact since 2019)', url: 'https://en.wikipedia.org/wiki/Avogadro_constant' },

  init: function (api) {
    var st = api.stage({ ratio: 0.46 });
    var mass = 18.015, M = 18.015, name = 'H₂O';
    var NA = 6.02214076e23;

    var mN = api.metric({ label: { ar: 'عدد المولات', en: 'Moles' }, unit: 'mol' });
    var mP = api.metric({ label: { ar: 'عدد الجزيئات', en: 'Molecules' } });
    var mM = api.metric({ label: { ar: 'الكتلة المولية', en: 'Molar mass' }, unit: 'g/mol' });

    api.ui.slider(api.panel, {
      label: { ar: 'الكتلة', en: 'Mass' }, min: 1, max: 200, step: 0.5, value: mass,
      format: function (v) { return v.toFixed(1) + ' g'; }, oninput: function (v) { mass = v; draw(); }
    });
    api.ui.segmented(api.panel, {
      label: { ar: 'المادة', en: 'Substance' }, value: 'water',
      options: [
        { value: 'water', label: { ar: 'ماء', en: 'water' } },
        { value: 'co2', label: { ar: 'CO₂', en: 'CO₂' } },
        { value: 'nacl', label: { ar: 'ملح', en: 'salt' } },
        { value: 'gold', label: { ar: 'ذهب', en: 'gold' } }
      ],
      onchange: function (v) {
        if (v === 'water') { M = 18.015; name = 'H₂O'; }
        if (v === 'co2') { M = 44.01; name = 'CO₂'; }
        if (v === 'nacl') { M = 58.44; name = 'NaCl'; }
        if (v === 'gold') { M = 196.97; name = 'Au'; }
        draw();
      }
    });

    // تحويل الجرامات إلى مولات ثم إلى عدد جزيئات عبر عدد أفوجادرو
    function moles() { return mass / M; }

    function draw() {
      var ctx = st.ctx, w = st.w, h = st.h;
      ctx.clearRect(0, 0, w, h);
      var bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, '#050a14'); bg.addColorStop(1, '#03060c');
      ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);

      var n = moles();
      // كأس فيه كمية تتناسب مع عدد المولات (سقف بصري عند مولين)
      var cx = w * 0.28, cy = h * 0.30, bw = Math.min(w * 0.20, 120), bh = h * 0.44;
      ctx.strokeStyle = 'rgba(150,175,205,0.5)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(cx, cy); ctx.lineTo(cx, cy + bh); ctx.lineTo(cx + bw, cy + bh); ctx.lineTo(cx + bw, cy);
      ctx.stroke();
      var fill = Math.min(1, n / 2);
      var g2 = ctx.createLinearGradient(0, cy + bh, 0, cy);
      g2.addColorStop(0, 'rgba(55,214,194,0.55)');
      g2.addColorStop(1, 'rgba(55,214,194,0.15)');
      ctx.fillStyle = g2;
      ctx.fillRect(cx + 2, cy + bh - (bh - 4) * fill, bw - 4, (bh - 4) * fill);

      ctx.font = '700 13px "Noto Kufi Arabic",system-ui,sans-serif';
      ctx.fillStyle = '#eaf1fa';
      ctx.textAlign = 'center';
      ctx.fillText(name, cx + bw / 2, cy - 10);

      // سلم بصري للعدد
      var bx = w * 0.56, by = h * 0.26, bwd = w * 0.36;
      ctx.textAlign = 'left';
      ctx.font = '600 11px "Noto Kufi Arabic",system-ui,sans-serif';
      ctx.fillStyle = 'rgba(160,185,215,0.9)';
      ctx.fillText(api.t('عدد الجزيئات (لوغاريتمي)', 'molecules (log scale)'), bx, by - 12);
      var bars = [
        { label: api.t('المول 10²³', 'one mole 10²³'), v: 1 },
        { label: api.t('قطرة ماء 10²¹', 'a water drop 10²¹'), v: 0.91 },
        { label: api.t('حبة رمل 10¹⁹', 'a grain of sand 10¹⁹'), v: 0.83 }
      ];
      bars.forEach(function (b, i) {
        var y = by + i * 26;
        ctx.fillStyle = 'rgba(255,255,255,0.06)';
        ctx.fillRect(bx, y, bwd, 12);
        ctx.fillStyle = i === 0 ? '#37d6c2' : 'rgba(120,160,200,0.45)';
        ctx.fillRect(bx, y, bwd * b.v, 12);
        ctx.fillStyle = 'rgba(160,185,215,0.85)';
        ctx.font = '500 10px "Noto Kufi Arabic",system-ui,sans-serif';
        ctx.fillText(b.label, bx, y + 26);
      });

      mN.set(n.toFixed(3));
      mP.set((n * NA).toExponential(2));
      mM.set(M.toFixed(2));
    }

    api.setTakeaway(api.t(
      '<b>الخلاصة:</b> المول بيحوّل الجرامات (اللي بنقيسها بالميزان) إلى عدد جزيئات (اللي بتحدد التفاعل). الكتلة المولية هي عامل التحويل.',
      '<b>Takeaway:</b> The mole turns grams, what a balance measures, into particle counts, which decide the reaction. Molar mass is the conversion factor.'));

    api.anim(function (dt) { draw(); });
    draw();
  }
});
