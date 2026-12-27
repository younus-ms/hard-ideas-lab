LAB.define({
  id: 'osmosis', num: 47,
  category: 'biology',
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><circle cx="12" cy="12" r="8"/><path d="M12 4v16" opacity=".4"/><circle cx="8.5" cy="10" r="1"/><circle cx="8" cy="14" r="1"/><circle cx="15" cy="11" r="1"/></svg>',
  title: { ar: 'المية بتمشي ناحية الملوحة', en: 'Water moves toward the salt' },
  subtitle: { ar: 'الأسموزية', en: 'Osmosis' },
  card: { ar: 'جهد الماء ψ = ψs + ψp. الماء بيتحرك من الجهد الأعلى (أقل ملوحة) للأقل. خلية في محلول مركّز بتفقد مية وبتنكمش.', en: 'Water potential ψ = ψs + ψp. Water moves from higher potential, less salty, to lower. A cell in a strong solution loses water and shrinks.' },
  fact: {
    ar: 'ψs = −i·C·R·T حيث R = 0.00831 ميجاباسكال·لتر/مول·كلفن، T = 298 كلفن. محلول سكروز 0.5 مولار: ψs = −1.24 ميجاباسكال. ماء نقي ψ = 0. خلية نباتية في ماء نقي: ψp موجب (ضغط الامتلاء) يوازن ψs، فبتفضل مشدودة. في محلول 0.5 مولار بتفقد الماء وبيحصل الانكماش (plasmolysis). الدم البشري ψ ≈ −0.75 ميجاباسكال؛ محلول ملح 0.9% متوافق معاه عشان كده بيستخدم في المحاليل الوريدية.',
    en: 'ψs = −i·C·R·T with R = 0.00831 MPa·L/mol·K at 298 K. A 0.5 M sucrose solution has ψs = −1.24 MPa; pure water is 0. A plant cell in pure water builds positive turgor pressure ψp that balances ψs and stays firm. In 0.5 M it loses water and plasmolyses. Human blood sits near −0.75 MPa, which is why 0.9% saline is used for drips.'
  },
  tryThis: {
    ar: '<b>جرّب:</b> زوّد التركيز لحد 0.5 مولار — الجهد بينزل لـ −1.24 ميجاباسكال والمية بتخرج من الخلية.',
    en: '<b>Try this:</b> raise the concentration to 0.5 M: the potential falls to −1.24 MPa and water leaves the cell.'
  },
  schematic: true,
  source: { label: 'Water potential — ψ = ψs + ψp, ψs = −iCRT (R = 0.00831 MPa·L/mol·K)', url: 'https://en.wikipedia.org/wiki/Water_potential' },

  init: function (api) {
    var st = api.stage({ ratio: 0.46 });
    var C = 0.2, i = 1, psiP = 0.0, T = 298;
    var R = 0.00831;

    var mS = api.metric({ label: { ar: 'جهد المذاب ψs', en: 'Solute potential ψs' }, unit: 'MPa' });
    var mW = api.metric({ label: { ar: 'جهد الماء ψ', en: 'Water potential ψ' }, unit: 'MPa' });
    var mF = api.metric({ label: { ar: 'اتجاه الماء', en: 'Water moves' } });

    api.ui.slider(api.panel, {
      label: { ar: 'تركيز المحلول', en: 'Solution concentration' }, min: 0, max: 1, step: 0.01, value: C,
      format: function (v) { return v.toFixed(2) + ' M'; }, oninput: function (v) { C = v; draw(); }
    });
    api.ui.slider(api.panel, {
      label: { ar: 'ضغط الامتلاء ψp', en: 'Pressure ψp' }, min: 0, max: 2, step: 0.05, value: psiP,
      format: function (v) { return v.toFixed(2) + ' MPa'; }, oninput: function (v) { psiP = v; draw(); }
    });
    api.ui.segmented(api.panel, {
      label: { ar: 'نوع المذاب', en: 'Solute' }, value: 'suc',
      options: [
        { value: 'suc', label: { ar: 'سكروز i=1', en: 'sucrose i=1' } },
        { value: 'nacl', label: { ar: 'ملح i=2', en: 'salt i=2' } }
      ],
      onchange: function (v) { i = v === 'nacl' ? 2 : 1; draw(); }
    });

    function psiS() { return -i * C * R * T; }

    function draw() {
      var ctx = st.ctx, w = st.w, h = st.h;
      ctx.clearRect(0, 0, w, h);
      var bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, '#050a14'); bg.addColorStop(1, '#03060c');
      ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);

      var psi = psiS() + psiP;
      var out = psi < 0;         // جهد سالب = الماء بيخرج من الخلية
      var cx = w * 0.32, cy = h * 0.50, rad = Math.min(w, h) * 0.20;

      // المحلول حول الخلية
      ctx.fillStyle = 'rgba(74,168,224,' + (0.06 + C * 0.30) + ')';
      ctx.fillRect(w * 0.08, h * 0.14, w * 0.48, h * 0.72);

      // الخلية: الحجم بيتغير حسب تدفق الماء
      var shrink = out ? 1 - Math.min(0.35, Math.abs(psi) * 0.18) : 1 + Math.min(0.12, Math.abs(psi) * 0.06);
      var r2 = rad * shrink;
      var g = ctx.createRadialGradient(cx - r2 * 0.3, cy - r2 * 0.3, 4, cx, cy, r2);
      g.addColorStop(0, 'rgba(190,235,220,0.9)');
      g.addColorStop(1, 'rgba(55,180,160,0.65)');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(cx, cy, r2, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(230,250,245,0.75)';
      ctx.lineWidth = 2; ctx.stroke();
      // جدار الخلية (نباتية)
      ctx.setLineDash([5, 4]);
      ctx.strokeStyle = 'rgba(230,250,245,0.35)';
      ctx.beginPath(); ctx.arc(cx, cy, rad * 1.12, 0, Math.PI * 2); ctx.stroke();
      ctx.setLineDash([]);

      // أسهم الماء
      for (var k = 0; k < 6; k++) {
        var ang = k / 6 * Math.PI * 2;
        var x1 = cx + Math.cos(ang) * (rad * 1.5), y1 = cy + Math.sin(ang) * (rad * 1.5);
        var x2 = cx + Math.cos(ang) * (rad * 1.2), y2 = cy + Math.sin(ang) * (rad * 1.2);
        if (out) { var t = x1; x1 = x2; x2 = t; var t2 = y1; y1 = y2; y2 = t2; }
        ctx.strokeStyle = 'rgba(120,200,240,0.8)';
        ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
      }

      ctx.font = '700 13px "Noto Kufi Arabic",system-ui,sans-serif';
      ctx.fillStyle = '#eaf1fa';
      ctx.textAlign = 'center';
      ctx.fillText(out ? api.t('الخلية بتنكمش', 'cell shrinks') : api.t('الخلية ممتلئة', 'cell is firm'), cx, cy + rad * 1.9);

      // شريط الجهد
      var bx = w * 0.62, by = h * 0.24, bw = w * 0.30;
      var minPsi = -2.5, maxPsi = 2.0;
      function pos(v) { return (v - minPsi) / (maxPsi - minPsi); }
      ctx.fillStyle = 'rgba(255,255,255,0.06)';
      ctx.fillRect(bx, by, bw, 16);
      var zero = bx + bw * pos(0);
      ctx.strokeStyle = 'rgba(160,185,215,0.7)';
      ctx.beginPath(); ctx.moveTo(zero, by - 4); ctx.lineTo(zero, by + 20); ctx.stroke();
      var px = bx + bw * pos(Math.max(minPsi, Math.min(maxPsi, psi)));
      ctx.fillStyle = psi < 0 ? '#ef6472' : '#37d6c2';
      ctx.fillRect(Math.min(zero, px), by + 3, Math.abs(px - zero), 10);
      ctx.fillStyle = 'rgba(160,185,215,0.85)';
      ctx.font = '600 10px "Noto Kufi Arabic",system-ui,sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(api.t('جهد الماء (MPa)', 'water potential (MPa)'), bx, by - 10);
      ctx.fillText('−2.5', bx, by + 34);
      ctx.textAlign = 'right';
      ctx.fillText('+2.0', bx + bw, by + 34);

      mS.set(psiS().toFixed(2));
      mW.set(psi.toFixed(2));
      mF.set(psi < -0.02 ? api.t('للخارج', 'out of the cell') : psi > 0.02 ? api.t('للداخل', 'into the cell') : api.t('متوازن', 'balanced'));
      mF.tone(psi < -0.02 ? '#ef6472' : '#37d6c2');
    }

    api.setTakeaway(api.t(
      '<b>الخلاصة:</b> الماء مش بيتحرك ناحية «التركيز» بشكل سحري — بيتحرك ناحية جهد الماء الأقل. وضغط الامتلاء في الخلية النباتية هو اللي بيوقفها عن فقد الماء.',
      '<b>Takeaway:</b> Water does not move toward concentration by magic: it moves toward lower water potential. Turgor pressure is what stops a plant cell losing its water.'));

    api.anim(function (dt) { draw(); });
    draw();
  }
});
