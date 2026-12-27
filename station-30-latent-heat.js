LAB.define({
  id: 'latent-heat', num: 30,
  category: 'physics',
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M8 3h8v13a4 4 0 0 1-8 0z"/><path d="M10 17h4"/><path d="M12 8v5"/></svg>',
  title: { ar: 'الحرارة بتصعد الحرارة… إلا وقت التغيير', en: 'Heat raises temperature — except while it changes state' },
  subtitle: { ar: 'الحرارة الكامنة', en: 'Latent heat' },
  card: { ar: 'وأنا بسيح الثلج، الحرارة بتدخل لكن الحرارة (الدرجة) ثابتة على صفر — الطاقة بتصرف على كسر الروابط.', en: 'While ice melts, heat keeps going in but the temperature stays at 0 °C: the energy is spent breaking bonds.' },
  fact: {
    ar: 'الحرارة اللازمة: Q = m·c·ΔT للتسخين، و Q = m·L للتغيير. للماء: c(ثلج) = 2.09، c(سائل) = 4.18، c(بخار) = 2.01 كيلوجول/كجم·كلفن، وحرارة الانصهار 334 كيلوجول/كجم، والتبخير 2257 كيلوجول/كجم. تسييح كيلو ثلج ياخد 334 كيلوجول — نفس الطاقة اللي ترفع كيلو ماء 80 درجة. وغلي كيلو ماء ياخد 2257 كيلوجول، أي 6.8 أضعاف التسييح.',
    en: 'Heat needed: Q = m·c·ΔT for warming and Q = m·L for a change of state. For water: c(ice) = 2.09, c(liquid) = 4.18, c(steam) = 2.01 kJ/kg·K, latent heat of fusion 334 kJ/kg, of vaporisation 2257 kJ/kg. Melting a kilogram of ice takes 334 kJ, the same energy that raises a kilogram of water by 80 °C. Boiling that kilogram takes 2257 kJ, 6.8 times the melting.'
  },
  tryThis: {
    ar: '<b>جرّب:</b> حرّك مؤشر الطاقة ببطء بين 42 و 376 كيلوجول/كجم — الحرارة ثابتة على صفر والطاقة بتزيد 334 كيلوجول.',
    en: '<b>Try this:</b> sweep the energy slider between 42 and 376 kJ/kg: the temperature sits at 0 °C while 334 kJ/kg goes in.'
  },
  schematic: true,
  source: { label: 'Latent heat — Q = mcΔT and Q = mL; water constants (fusion 334, vaporisation 2257 kJ/kg)', url: 'https://en.wikipedia.org/wiki/Latent_heat' },

  init: function (api) {
    var st = api.stage({ ratio: 0.52 });
    var Q = 0;                                       // كيلوجول لكل كجم

    var C_ICE = 2.09, C_WAT = 4.18, C_STM = 2.01;
    var L_F = 334, L_V = 2257;
    var Q1 = C_ICE * 20;                             // -20 → 0
    var Q2 = Q1 + L_F;                               // الانصهار
    var Q3 = Q2 + C_WAT * 100;                       // 0 → 100
    var Q4 = Q3 + L_V;                               // التبخير
    var QMAX = Q4 + C_STM * 40;                      // بخار لـ 140

    var mT = api.metric({ label: { ar: 'درجة الحرارة', en: 'Temperature' }, unit: '°C' });
    var mPh = api.metric({ label: { ar: 'الحالة', en: 'State' } });
    var mQ = api.metric({ label: { ar: 'الطاقة المدخلة', en: 'Energy added' }, unit: 'kJ/kg' });

    api.ui.slider(api.panel, {
      label: { ar: 'الطاقة المضافة (لكل كجم)', en: 'Energy added (per kg)' }, min: 0, max: Math.round(QMAX), step: 1, value: 0,
      format: function (v) { return v + ' kJ/kg'; }, oninput: function (v) { Q = v; draw(); }
    });

    // درجة الحرارة من الطاقة: دالة متعددة القطع — منحدرات التسخين وأجزاء مسطّحة عند التغيير
    function temp(q) {
      if (q <= Q1) return -20 + q / C_ICE;
      if (q <= Q2) return 0;
      if (q <= Q3) return (q - Q2) / C_WAT;
      if (q <= Q4) return 100;
      return 100 + (q - Q4) / C_STM;
    }
    function phaseName(q) {
      if (q <= Q1) return api.t('ثلج', 'ice');
      if (q <= Q2) return api.t('بيسيح (0 °C)', 'melting (0 °C)');
      if (q <= Q3) return api.t('ماء', 'water');
      if (q <= Q4) return api.t('بيغلي (100 °C)', 'boiling (100 °C)');
      return api.t('بخار', 'steam');
    }

    function draw() {
      var ctx = st.ctx, w = st.w, h = st.h;
      ctx.clearRect(0, 0, w, h);
      var bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, '#050a14'); bg.addColorStop(1, '#03060c');
      ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);

      var gx0 = w * 0.10, gx1 = w * 0.94, gy0 = h * 0.80, gyT = h * 0.18;
      // محاور
      ctx.strokeStyle = 'rgba(120,160,200,0.35)';
      ctx.beginPath(); ctx.moveTo(gx0, gy0); ctx.lineTo(gx1, gy0); ctx.moveTo(gx0, gy0); ctx.lineTo(gx0, gyT); ctx.stroke();

      function X(q) { return gx0 + (q / QMAX) * (gx1 - gx0); }
      function Y(t) { return gy0 - ((t + 20) / 160) * (gy0 - gyT); }

      // منحنى التسخين
      ctx.beginPath();
      for (var q = 0; q <= QMAX; q += 5) {
        var px = X(q), py = Y(temp(q));
        if (q === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.strokeStyle = '#f7b23f'; ctx.lineWidth = 2.2; ctx.stroke();

      // خطوط مساعدة عند 0 و 100
      [0, 100].forEach(function (t) {
        ctx.setLineDash([3, 5]);
        ctx.strokeStyle = 'rgba(150,175,205,0.25)';
        ctx.beginPath(); ctx.moveTo(gx0, Y(t)); ctx.lineTo(gx1, Y(t)); ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = 'rgba(150,175,205,0.7)';
        ctx.textAlign = 'right';
        ctx.font = '600 10px "Noto Kufi Arabic",system-ui,sans-serif';
        ctx.fillText(t + '°C', gx0 - 6, Y(t) + 3);
      });

      // النقطة الحالية
      var cx = X(Math.min(Q, QMAX)), cy = Y(temp(Math.min(Q, QMAX)));
      ctx.beginPath(); ctx.arc(cx, cy, 5, 0, Math.PI * 2);
      ctx.fillStyle = '#37d6c2'; ctx.fill();

      // مؤشرات مراحل التغيير
      [[Q1, Q2, api.t('انصهار', 'melting')], [Q3, Q4, api.t('تبخير', 'boiling')]].forEach(function (p) {
        var x0 = X(p[0]), x1 = X(p[1]);
        ctx.fillStyle = 'rgba(55,214,194,0.10)';
        ctx.fillRect(x0, gyT, x1 - x0, gy0 - gyT);
        ctx.fillStyle = 'rgba(55,214,194,0.85)';
        ctx.textAlign = 'center';
        ctx.font = '600 10px "Noto Kufi Arabic",system-ui,sans-serif';
        ctx.fillText(p[2], (x0 + x1) / 2, gyT - 6);
      });

      ctx.textAlign = 'left';
      ctx.font = '600 10.5px "Noto Kufi Arabic",system-ui,sans-serif';
      ctx.fillStyle = 'rgba(150,175,205,0.8)';
      ctx.fillText(api.t('الطاقة المضافة (kJ/kg)', 'energy added (kJ/kg)'), gx1 - 150, gy0 + 26);
      ctx.save();
      ctx.translate(gx0 - 34, (gy0 + gyT) / 2);
      ctx.rotate(-Math.PI / 2);
      ctx.textAlign = 'center';
      ctx.fillText(api.t('درجة الحرارة', 'temperature'), 0, 0);
      ctx.restore();

      mT.set(temp(Q).toFixed(1));
      mPh.set(phaseName(Q));
      mQ.set(Q.toFixed(0));
    }

    api.setTakeaway(api.t(
      '<b>الخلاصة:</b> الطاقة بتدخل بسرعة ثابتة، لكن الحرارة بتقف عند نقطة التغيير لحد ما الحالة تخلص. غلي الماء أغلى من تسييح الثلج بـ 6.8 مرة.',
      '<b>Takeaway:</b> Energy goes in at a steady rate, but the temperature holds still during a change of state. Boiling water costs 6.8 times what melting ice costs.'));

    api.anim(function (dt) { draw(); });
    draw();
  }
});
