LAB.define({
  id: 'refraction', num: 24,
  category: 'physics',
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M3 9h18"/><path d="M9 9 7 20M15 9l2 11"/><path d="M9 9 12 3" opacity=".5"/></svg>',
  title: { ar: 'الضوء بينحني عند السطح — وأحيانًا بيرجع كله', en: 'Light bends at a surface — and sometimes turns back entirely' },
  subtitle: { ar: 'البصريات', en: 'Optics' },
  card: { ar: 'الضوء بينحني لما يغيّر الوسط (قانون سنِل)، ولو خرج من وسط كثيف لوسط أخف بزاوية كبيرة بيرجع كله.', en: 'Light bends when it changes medium (Snell’s law), and leaving a dense medium at a steep angle it reflects entirely.' },
  fact: {
    ar: 'قانون سنِل: n₁·sin θ₁ = n₂·sin θ₂، حيث n معامل انكسار الوسط (الهوا 1.00، الماء 1.33، الزجاج 1.5، الألماس 2.42). لما الضوء يخرج من وسط أكثف لوسط أقل، الزاوية بتكبر، وعند زاوية حرجة معينة بيحصل انعكاس كلي — وده أساس الألياف الضوئية. الزاوية الحرجة للماء في الهوا 48.6°، وللزجاج 41.8°، وللألماس 24.4°.',
    en: 'Snell’s law: n₁·sin θ₁ = n₂·sin θ₂, where n is the refractive index (air 1.00, water 1.33, glass 1.5, diamond 2.42). Going from a denser to a lighter medium the angle grows, and past a critical angle all the light reflects — the basis of optical fibre. The critical angle is 48.6° for water in air, 41.8° for glass and 24.4° for diamond.'
  },
  tryThis: {
    ar: '<b>جرّب:</b> اخرج من الماء للهوا وزوّد الزاوية لحد ما الضوء يختفي جوه الماء — الزاوية الحرجة 48.6°.',
    en: '<b>Try this:</b> go from water to air and increase the angle until the refracted ray disappears: the critical angle is 48.6°.'
  },
  schematic: true,
  source: { label: 'Snell’s law — n₁sinθ₁ = n₂sinθ₂, critical angle θc = arcsin(n₂/n₁)', url: 'https://en.wikipedia.org/wiki/Snell%27s_law' },

  init: function (api) {
    var st = api.stage({ ratio: 0.52 });
    var n1 = 1.333, n2 = 1.0, inc = 30;

    var mOut = api.metric({ label: { ar: 'زاوية الانكسار', en: 'Refraction angle' }, unit: '°' });
    var mCrit = api.metric({ label: { ar: 'الزاوية الحرجة', en: 'Critical angle' }, unit: '°' });
    var mState = api.metric({ label: { ar: 'الحالة', en: 'What happens' } });

    api.ui.slider(api.panel, {
      label: { ar: 'زاوية السقوط', en: 'Angle of incidence' }, min: 0, max: 89, step: 1, value: inc,
      format: function (v) { return v + '°'; }, oninput: function (v) { inc = v; draw(); }
    });
    api.ui.segmented(api.panel, {
      label: { ar: 'الوسطان', en: 'Media' }, value: 'water-air',
      options: [
        { value: 'water-air', label: { ar: 'ماء ← هوا', en: 'water → air' } },
        { value: 'glass-air', label: { ar: 'زجاج ← هوا', en: 'glass → air' } },
        { value: 'air-glass', label: { ar: 'هوا ← زجاج', en: 'air → glass' } }
      ],
      onchange: function (v) {
        if (v === 'water-air') { n1 = 1.333; n2 = 1.0; }
        if (v === 'glass-air') { n1 = 1.5; n2 = 1.0; }
        if (v === 'air-glass') { n1 = 1.0; n2 = 1.5; }
        draw();
      }
    });

    function draw() {
      var ctx = st.ctx, w = st.w, h = st.h;
      ctx.clearRect(0, 0, w, h);
      var bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, '#050a14'); bg.addColorStop(1, '#03060c');
      ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);

      var y = h * 0.52;
      // media
      ctx.fillStyle = n1 > 1.05 ? 'rgba(74,168,224,0.12)' : 'rgba(255,255,255,0.03)';
      ctx.fillRect(0, 0, w, y);
      ctx.fillStyle = n2 > 1.05 ? 'rgba(74,168,224,0.12)' : 'rgba(255,255,255,0.03)';
      ctx.fillRect(0, y, w, h - y);
      ctx.strokeStyle = 'rgba(150,180,210,0.4)';
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();

      var ix = w * 0.5;
      var a1 = inc * Math.PI / 180;
      var sin2 = n1 * Math.sin(a1) / n2;
      var tir = sin2 > 1;
      var a2 = tir ? a1 : Math.asin(sin2);

      // normal
      ctx.setLineDash([4, 5]);
      ctx.strokeStyle = 'rgba(150,175,205,0.35)';
      ctx.beginPath(); ctx.moveTo(ix, y - h * 0.4); ctx.lineTo(ix, y + h * 0.4); ctx.stroke();
      ctx.setLineDash([]);

      var L = Math.min(h * 0.40, w * 0.30);
      // incident ray
      ctx.strokeStyle = '#f7b23f'; ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(ix - Math.sin(a1) * L, y - Math.cos(a1) * L);
      ctx.lineTo(ix, y);
      ctx.stroke();
      // refracted ray
      if (!tir) {
        ctx.strokeStyle = '#37d6c2';
        ctx.beginPath();
        ctx.moveTo(ix, y);
        ctx.lineTo(ix + Math.sin(a2) * L, y + Math.cos(a2) * L);
        ctx.stroke();
      }
      // reflected ray (always partly, fully on TIR)
      ctx.strokeStyle = tir ? 'rgba(239,100,114,0.95)' : 'rgba(239,100,114,0.35)';
      ctx.beginPath();
      ctx.moveTo(ix, y);
      ctx.lineTo(ix + Math.sin(a1) * L, y - Math.cos(a1) * L);
      ctx.stroke();

      // labels
      ctx.font = '600 11px "Noto Kufi Arabic",system-ui,sans-serif';
      ctx.fillStyle = 'rgba(160,185,215,0.9)';
      ctx.textAlign = 'left';
      ctx.fillText('n₁ = ' + n1.toFixed(2) + '  (θ₁ = ' + inc + '°)', 14, 22);
      ctx.fillText('n₂ = ' + n2.toFixed(2), 14, h - 16);

      var crit = n1 > n2 ? Math.asin(Math.min(1, n2 / n1)) * 180 / Math.PI : NaN;
      ctx.textAlign = 'right';
      ctx.font = '700 13px "Noto Kufi Arabic",system-ui,sans-serif';
      ctx.fillStyle = tir ? '#ef6472' : '#37d6c2';
      ctx.fillText(tir ? api.t('انعكاس كلي', 'total internal reflection')
        : api.t('انكسار', 'refraction'), w - 14, 22);

      mOut.set(tir ? '—' : (a2 * 180 / Math.PI).toFixed(1));
      mCrit.set(isNaN(crit) ? '—' : crit.toFixed(1));
      mState.set(tir ? api.t('انعكاس كلي', 'total reflection') : api.t('انكسار', 'refraction'));
      mState.tone(tir ? '#ef6472' : '#37d6c2');
    }

    api.setTakeaway(api.t(
      '<b>الخلاصة:</b> الضوء بينحني حسب نسبة معاملي الانكسار، وفيه زاوية حرجة بعدها مفيش خروج خالص — نفس المبدأ اللي بيخلّي الألياف الضوئية تحبس الضوء جواها.',
      '<b>Takeaway:</b> Light bends by the ratio of refractive indices, and past a critical angle nothing escapes — the same principle that traps light inside an optical fibre.'));

    api.anim(function (dt) { draw(); });
    draw();
  }
});
