LAB.define({
  id: 'population', num: 44,
  category: 'biology',
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M3 20c6 0 6-14 18-14"/><path d="M3 20h18" opacity=".35"/></svg>',
  title: { ar: 'النمو الأُسّي بيتحوّل لـ S عند الحد', en: 'Exponential growth bends into an S at the limit' },
  subtitle: { ar: 'النمو السكاني', en: 'Population growth' },
  card: { ar: 'بدون قيد: N = N₀·e^(rt). مع قيد الموارد: بيقف عند K — منحنى لوجستي على شكل S.', en: 'Unchecked: N = N₀·e^(rt). With a resource limit it levels off at K, an S-shaped logistic curve.' },
  fact: {
    ar: 'معدل النمو r لكل سنة. زمن التضاعف = ln(2)/r: عند r = 0.1 بيضاعف كل 6.9 سنة، وعند r = 0.03 (البشر في الستينيات) كل 23 سنة. النموذج اللوجستي: dN/dt = r·N·(1 − N/K). البكتيريا في ظروف مثالية بتقسم كل 20 دقيقة، فمن خلية واحدة تبقى بعد 24 ساعة 2^72 ≈ 4.7×10^21 خلية — لكنها بتقف عند K بسبب الغذاء والفضلات. النموذج اللوجستي تقريب: الطبيعة فيها تأخير وتذبذب.',
    en: 'The growth rate r is per year, and the doubling time is ln(2)/r: 6.9 years at r = 0.1, 23 years at r = 0.03 (humanity in the 1960s). The logistic model is dN/dt = r·N·(1 − N/K). Bacteria in ideal conditions divide every 20 minutes, so one cell would become 2^72 ≈ 4.7×10^21 in a day, but food and waste stop it at K. The logistic curve is an approximation: real populations lag and oscillate.'
  },
  tryThis: {
    ar: '<b>جرّب:</b> شغّل النمو اللوجستي وقارن المنحنى الأُسّي — نفس البداية، ومصير مختلف تمامًا.',
    en: '<b>Try this:</b> switch logistic on and compare with the exponential line: the same start, a completely different fate.'
  },
  schematic: true,
  source: { label: 'Logistic growth — dN/dt = rN(1 − N/K); doubling time ln2/r', url: 'https://en.wikipedia.org/wiki/Logistic_function' },

  init: function (api) {
    var st = api.stage({ ratio: 0.5 });
    var r = 0.1, K = 1000, N0 = 50, logistic = true, years = 60;

    var mD = api.metric({ label: { ar: 'زمن التضاعف', en: 'Doubling time' }, unit: 'سنة' });
    var mN = api.metric({ label: { ar: 'العدد بعد 30 سنة', en: 'After 30 years' } });
    var mT = api.metric({ label: { ar: 'زمن الوصول لـ 95% من K', en: 'Years to 95% of K' }, unit: 'سنة' });

    api.ui.slider(api.panel, {
      label: { ar: 'معدل النمو r', en: 'Growth rate r' }, min: 0.01, max: 0.4, step: 0.01, value: r,
      format: function (v) { return v.toFixed(2) + ' /سنة'; }, oninput: function (v) { r = v; draw(); }
    });
    api.ui.slider(api.panel, {
      label: { ar: 'سعة التحمل K', en: 'Carrying capacity K' }, min: 100, max: 2000, step: 50, value: K,
      format: function (v) { return String(v); }, oninput: function (v) { K = v; draw(); }
    });
    api.ui.slider(api.panel, {
      label: { ar: 'العدد الابتدائي N₀', en: 'Starting number N₀' }, min: 5, max: 500, step: 5, value: N0,
      format: function (v) { return String(v); }, oninput: function (v) { N0 = v; draw(); }
    });
    api.ui.toggle(api.panel, {
      label: { ar: 'قيد الموارد (لوجستي)', en: 'Resource limit (logistic)' }, value: true,
      onLabel: { ar: 'مفعّل', en: 'on' }, offLabel: { ar: 'مفتوح', en: 'off' },
      onchange: function (v) { logistic = v; draw(); }
    });

    // الحل اللوجستي المغلق: N(t) = K / (1 + ((K−N₀)/N₀)·e^(−rt))
    function N(t) {
      if (!logistic) return N0 * Math.exp(r * t);
      return K / (1 + ((K - N0) / N0) * Math.exp(-r * t));
    }

    function draw() {
      var ctx = st.ctx, w = st.w, h = st.h;
      ctx.clearRect(0, 0, w, h);
      var bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, '#050a14'); bg.addColorStop(1, '#03060c');
      ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);

      var gx0 = w * 0.12, gx1 = w * 0.94, gy0 = h * 0.82, gyT = h * 0.16;
      var yMax = logistic ? K * 1.15 : Math.max(N(30), K) * 1.15;
      function X(t) { return gx0 + (t / years) * (gx1 - gx0); }
      function Y(v) { return gy0 - (Math.min(v, yMax) / yMax) * (gy0 - gyT); }

      ctx.strokeStyle = 'rgba(120,160,200,0.3)';
      ctx.beginPath(); ctx.moveTo(gx0, gy0); ctx.lineTo(gx1, gy0); ctx.moveTo(gx0, gy0); ctx.lineTo(gx0, gyT); ctx.stroke();

      // خط K
      if (logistic) {
        ctx.setLineDash([4, 5]);
        ctx.strokeStyle = 'rgba(247,178,63,0.5)';
        ctx.beginPath(); ctx.moveTo(gx0, Y(K)); ctx.lineTo(gx1, Y(K)); ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = 'rgba(247,178,63,0.85)';
        ctx.font = '600 10px "Noto Kufi Arabic",system-ui,sans-serif';
        ctx.textAlign = 'left';
        ctx.fillText('K = ' + K, gx0 + 4, Y(K) - 6);
      }

      // المنحنى الحالي
      ctx.beginPath();
      for (var t = 0; t <= years; t += 0.5) {
        var px = X(t), py = Y(N(t));
        if (t === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.strokeStyle = '#37d6c2'; ctx.lineWidth = 2.2; ctx.stroke();

      // المقارنة: الخط الأُسّي داكنًا
      if (logistic) {
        ctx.beginPath();
        for (var t2 = 0; t2 <= years; t2 += 0.5) {
          var v = N0 * Math.exp(r * t2);
          if (v > yMax * 1.2) break;
          var px2 = X(t2), py2 = Y(v);
          if (t2 === 0) ctx.moveTo(px2, py2); else ctx.lineTo(px2, py2);
        }
        ctx.strokeStyle = 'rgba(160,185,215,0.4)';
        ctx.lineWidth = 1.4;
        ctx.stroke();
      }

      ctx.font = '600 10.5px "Noto Kufi Arabic",system-ui,sans-serif';
      ctx.fillStyle = 'rgba(150,175,205,0.8)';
      ctx.textAlign = 'left';
      ctx.fillText(api.t('الزمن (سنة)', 'time (years)'), gx1 - 90, gy0 + 24);
      ctx.fillStyle = 'rgba(160,185,215,0.7)';
      ctx.fillText(api.t('الرمادي: بلا قيد', 'grey: unchecked'), gx0 + 8, gyT + 4);

      mD.set((Math.LN2 / r).toFixed(1));
      mN.set(N(30).toFixed(0));
      var t95 = logistic && N0 < K ? Math.log(((K / (0.95 * K)) - 1) / -(((K - N0) / N0))) / r : NaN;
      // زمن الوصول لـ 95%: حل t من المعادلة اللوجستية
      var t95b = logistic ? Math.log((0.95 / 0.05) * ((K - N0) / N0)) / r : NaN;
      mT.set(logistic && isFinite(t95b) && t95b > 0 ? t95b.toFixed(0) : '—');
    }

    api.setTakeaway(api.t(
      '<b>الخلاصة:</b> الأُسّي بيكبر بلا سقف، واللوجستي بيقف عند K. الفرق مش في البداية — الاتنين متطابقين في الأول — الفرق بيظهر لما الموارد تبقى قيد.',
      '<b>Takeaway:</b> Exponential growth has no ceiling; logistic growth stops at K. The two start identically, and diverge only when resources begin to bind.'));

    api.anim(function (dt) { draw(); });
    draw();
  }
});
