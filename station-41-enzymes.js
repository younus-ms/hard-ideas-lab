LAB.define({
  id: 'enzymes', num: 41,
  category: 'biology',
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M4 15c0-5 3-8 7-8s5 2 5 4-2 3-4 3"/><circle cx="18" cy="16" r="2.4"/></svg>',
  title: { ar: 'الإنزيم بيشبع: السرعة ليها سقف', en: 'Enzymes saturate: the rate has a ceiling' },
  subtitle: { ar: 'الإنزيمات', en: 'Enzymes' },
  card: { ar: 'سرعة الإنزيم = Vmax·[S]/(Km+[S]). زوّد المادة، السرعة بتزيد وبعدين تقف عند Vmax — لأن كل الجيوب مشغولة.', en: 'Enzyme rate = Vmax·[S]/(Km+[S]). Add substrate and the rate rises, then levels at Vmax because every active site is busy.' },
  fact: {
    ar: 'معادلة ميكايليس-منتن: v = Vmax·[S]/(Km+[S]). Km هو تركيز المادة اللي بيدّي نص السرعة القصوى — مقياس «شهية» الإنزيم. Km صغير = ارتباط قوي. الهكسوكيناز Km ≈ 0.1 ملي مولار، والجلوكوكيناز ≈ 10 ملي مولار (وده اللي بيخلّي الكبد يشتغل لما السكر يعلى). عند [S] = 9·Km السرعة بتوصل 90% من Vmax. نفس الشكل في كل الإنزيمات تقريبًا.',
    en: 'Michaelis-Menten: v = Vmax·[S]/(Km+[S]). Km is the substrate concentration giving half the maximum rate, a measure of how tightly the enzyme binds: small Km means tight binding. Hexokinase has Km ≈ 0.1 mM and glucokinase ≈ 10 mM, which is why the liver only engages when glucose is high. At [S] = 9·Km the rate reaches 90% of Vmax. Nearly every enzyme follows this shape.'
  },
  tryThis: {
    ar: '<b>جرّب:</b> خلّي Km = 5 وزوّد التركيز من 5 لـ 45 — السرعة بتطلع من 50% لـ 90% من Vmax ومبتعديش كده.',
    en: '<b>Try this:</b> set Km = 5 and sweep the substrate from 5 to 45 mM: the rate climbs from 50% to 90% of Vmax and never passes it.'
  },
  schematic: true,
  source: { label: 'Michaelis-Menten kinetics — v = Vmax[S]/(Km+[S])', url: 'https://en.wikipedia.org/wiki/Michaelis%E2%80%93Menten_kinetics' },

  init: function (api) {
    var st = api.stage({ ratio: 0.5 });
    var Vmax = 6, Km = 5, S = 5;

    var mV = api.metric({ label: { ar: 'السرعة', en: 'Rate' }, unit: 'µmol/min' });
    var mP = api.metric({ label: { ar: 'نسبة من Vmax', en: 'Share of Vmax' }, unit: '%' });
    var mN = api.metric({ label: { ar: '[S] عند 90%', en: '[S] at 90%' }, unit: 'mM' });

    api.ui.slider(api.panel, {
      label: { ar: 'تركيز المادة [S]', en: 'Substrate [S]' }, min: 0.1, max: 50, step: 0.1, value: S,
      format: function (v) { return v.toFixed(1) + ' mM'; }, oninput: function (v) { S = v; draw(); }
    });
    api.ui.slider(api.panel, {
      label: { ar: 'Km', en: 'Km' }, min: 0.5, max: 20, step: 0.5, value: Km,
      format: function (v) { return v.toFixed(1) + ' mM'; }, oninput: function (v) { Km = v; draw(); }
    });
    api.ui.slider(api.panel, {
      label: { ar: 'Vmax', en: 'Vmax' }, min: 1, max: 10, step: 0.5, value: Vmax,
      format: function (v) { return v.toFixed(1) + ' µmol/min'; }, oninput: function (v) { Vmax = v; draw(); }
    });

    function rate(s) { return Vmax * s / (Km + s); }

    function draw() {
      var ctx = st.ctx, w = st.w, h = st.h;
      ctx.clearRect(0, 0, w, h);
      var bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, '#050a14'); bg.addColorStop(1, '#03060c');
      ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);

      var gx0 = w * 0.12, gx1 = w * 0.94, gy0 = h * 0.82, gyT = h * 0.16;
      ctx.strokeStyle = 'rgba(120,160,200,0.3)';
      ctx.beginPath(); ctx.moveTo(gx0, gy0); ctx.lineTo(gx1, gy0); ctx.moveTo(gx0, gy0); ctx.lineTo(gx0, gyT); ctx.stroke();

      // خط Vmax
      var yV = gy0 - (Vmax / 10) * (gy0 - gyT);
      ctx.setLineDash([4, 5]);
      ctx.strokeStyle = 'rgba(247,178,63,0.5)';
      ctx.beginPath(); ctx.moveTo(gx0, yV); ctx.lineTo(gx1, yV); ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = 'rgba(247,178,63,0.85)';
      ctx.font = '600 10px "Noto Kufi Arabic",system-ui,sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText('Vmax', gx0 + 4, yV - 6);

      // المنحنى
      ctx.beginPath();
      for (var s = 0; s <= 50; s += 0.25) {
        var px = gx0 + (s / 50) * (gx1 - gx0);
        var py = gy0 - (rate(s) / 10) * (gy0 - gyT);
        if (s === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.strokeStyle = '#37d6c2'; ctx.lineWidth = 2.2; ctx.stroke();

      // Km و 90%
      var xK = gx0 + (Km / 50) * (gx1 - gx0);
      ctx.setLineDash([3, 4]);
      ctx.strokeStyle = 'rgba(160,185,215,0.5)';
      ctx.beginPath(); ctx.moveTo(xK, gy0); ctx.lineTo(xK, gy0 - (Vmax / 2 / 10) * (gy0 - gyT)); ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = 'rgba(160,185,215,0.85)';
      ctx.textAlign = 'center';
      ctx.fillText('Km', xK, gy0 + 15);

      // النقطة الحالية
      var cx = gx0 + (S / 50) * (gx1 - gx0);
      var cy = gy0 - (rate(S) / 10) * (gy0 - gyT);
      ctx.beginPath(); ctx.arc(cx, cy, 5.5, 0, Math.PI * 2);
      ctx.fillStyle = '#eaf1fa'; ctx.fill();

      ctx.textAlign = 'left';
      ctx.fillStyle = 'rgba(150,175,205,0.8)';
      ctx.fillText(api.t('تركيز المادة [S] (mM)', '[S] (mM)'), gx1 - 130, gy0 + 30);

      mV.set(rate(S).toFixed(2));
      mP.set((rate(S) / Vmax * 100).toFixed(0));
      mN.set((9 * Km).toFixed(1));
    }

    api.setTakeaway(api.t(
      '<b>الخلاصة:</b> الإنزيم مش بيسرّع أكتر من سقفه: بعد ما الجيوب تتملي، زيادة المادة مش بتنفع. Km بيقول عند أي تركيز الإنزيم بيمسك نص طاقته.',
      '<b>Takeaway:</b> An enzyme cannot exceed its ceiling: once the sites are full, more substrate does nothing. Km says at what concentration it works at half capacity.'));

    api.anim(function (dt) { draw(); });
    draw();
  }
});
