LAB.define({
  id: 'rc-discharge', num: 28,
  category: 'physics',
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M3 7h5v10H3z"/><path d="M8 12h3"/><path d="M14 9v6M17 9v6"/><path d="M17 12h4"/></svg>',
  title: { ar: 'المكثّف بيفضى بسرعة بتقل مع الوقت', en: 'A capacitor drains fast, then ever slower' },
  subtitle: { ar: 'الدوائر', en: 'Circuits' },
  card: { ar: 'تفريغ المكثّف عبر مقاومة: V = V₀·e^(−t/RC). الثابت الزمني RC هو الوقت اللي بيوصل فيه الجهد لـ 37%.', en: 'Discharging a capacitor through a resistor: V = V₀·e^(−t/RC). The time constant RC is when it falls to 37%.' },
  fact: {
    ar: 'ثابت الزمن τ = R·C. بعد τ واحد الجهد بيبقى 36.8%، بعد 3τ 4.98%، بعد 5τ 0.67% (اعتُبر «مفرّغًا»). مقاومة 10 كيلو أوم ومكثف 100 ميكروفراد: τ = 1 ثانية بالظبط. المكثف 1000 ميكروفراد مع نفس المقاومة: 10 ثوانٍ. نفس المعادلة بتحكم وميض إشارات المرور وسرعة الاستجابة في الدوائر الرقمية.',
    en: 'The time constant is τ = R·C. After one τ the voltage is 36.8%, after 3τ 4.98%, after 5τ 0.67% (treated as empty). 10 kΩ with 100 μF gives τ = 1.00 s exactly; 1000 μF with the same resistor gives 10 s. The same equation sets traffic-light blinkers and digital response times.'
  },
  tryThis: {
    ar: '<b>جرّب:</b> خلّي R = 10 كيلو أوم و C = 100 ميكروفراد، وشوف الجهد بينزل لـ 37% عند ثانية واحدة بالظبط.',
    en: '<b>Try this:</b> set R = 10 kΩ and C = 100 μF and watch the voltage hit 37% at exactly one second.'
  },
  schematic: true,
  source: { label: 'RC discharge — V = V₀e^(−t/RC), τ = RC', url: 'https://en.wikipedia.org/wiki/RC_circuit' },

  init: function (api) {
    var st = api.stage({ ratio: 0.5 });
    var R = 10000, C = 100e-6, V0 = 9, t = 0, running = true;

    var mV = api.metric({ label: { ar: 'الجهد الحالي', en: 'Voltage now' }, unit: 'V' });
    var mTau = api.metric({ label: { ar: 'ثابت الزمن τ', en: 'Time constant τ' }, unit: 's' });
    var mPct = api.metric({ label: { ar: 'النسبة المتبقية', en: 'Charge left' }, unit: '%' });

    api.ui.slider(api.panel, {
      label: { ar: 'المقاومة', en: 'Resistance' }, min: 1, max: 100, step: 1, value: 10,
      format: function (v) { return v + ' kΩ'; }, oninput: function (v) { R = v * 1000; reset(); }
    });
    api.ui.slider(api.panel, {
      label: { ar: 'السعة', en: 'Capacitance' }, min: 10, max: 1000, step: 10, value: 100,
      format: function (v) { return v + ' µF'; }, oninput: function (v) { C = v * 1e-6; reset(); }
    });
    api.ui.button(api.panel, {
      label: { ar: 'إعادة الشحن', en: 'Recharge' },
      onclick: function () { reset(); }
    });

    // ثابت الزمن: حاصل ضرب المقاومة في السعة (ثوانٍ)
    function tau() { return R * C; }
    function reset() { t = 0; running = true; draw(); }

    function draw() {
      var ctx = st.ctx, w = st.w, h = st.h;
      ctx.clearRect(0, 0, w, h);
      var bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, '#050a14'); bg.addColorStop(1, '#03060c');
      ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);

      var v = V0 * Math.exp(-t / tau());

      // رسم الدائرة: مستطيل مفتوح عند المقاومة (أعلى) والمكثف (يسار) حتى تظهر الرموز في مكانها
      var cx = w * 0.18, cy = h * 0.22, bw = Math.min(w * 0.34, 220), bh = Math.min(h * 0.32, 104);
      var rz0 = cx + bw * 0.28, rz1 = rz0 + 66;
      var capY = cy + bh / 2;
      ctx.strokeStyle = 'rgba(150,175,205,0.55)';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(cx, capY - 12); ctx.lineTo(cx, cy);
      ctx.moveTo(cx, capY + 12); ctx.lineTo(cx, cy + bh);
      ctx.moveTo(cx, cy + bh); ctx.lineTo(cx + bw, cy + bh);
      ctx.moveTo(cx + bw, cy + bh); ctx.lineTo(cx + bw, cy);
      ctx.moveTo(cx + bw, cy); ctx.lineTo(rz1, cy);
      ctx.moveTo(cx, cy); ctx.lineTo(rz0, cy);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(rz0, cy);
      var segs = 6, segW = (rz1 - rz0) / segs;
      for (var i = 1; i <= segs; i++) ctx.lineTo(rz0 + segW * (i - 0.5), cy + (i % 2 ? -7 : 7));
      ctx.lineTo(rz1, cy);
      ctx.stroke();
      ctx.beginPath(); ctx.moveTo(cx - 9, capY - 12); ctx.lineTo(cx + 9, capY - 12); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(cx - 9, capY + 12); ctx.lineTo(cx + 9, capY + 12); ctx.stroke();

      ctx.font = '600 11px "Noto Kufi Arabic",system-ui,sans-serif';
      ctx.fillStyle = 'rgba(150,175,205,0.85)';
      ctx.textAlign = 'left';
      ctx.fillText('R = ' + (R / 1000).toFixed(0) + ' kΩ', rz0 - 6, cy - 16);
      ctx.textAlign = 'right';
      ctx.fillText('C = ' + (C * 1e6).toFixed(0) + ' µF', cx - 16, capY + 4);

      var pct = v / V0;
      var by = cy + bh + 30, bwd = bw, bht = 14;
      ctx.fillStyle = 'rgba(255,255,255,0.07)';
      ctx.fillRect(cx, by, bwd, bht);
      ctx.fillStyle = '#37d6c2';
      ctx.fillRect(cx, by, bwd * pct, bht);
      ctx.strokeStyle = 'rgba(255,255,255,0.15)';
      ctx.strokeRect(cx, by, bwd, bht);

      var gx0 = w * 0.56, gx1 = w * 0.94, gy0 = h * 0.78, gyT = h * 0.16;
      var tMax = tau() * 5;
      ctx.strokeStyle = 'rgba(120,160,200,0.35)';
      ctx.beginPath(); ctx.moveTo(gx0, gy0); ctx.lineTo(gx1, gy0); ctx.moveTo(gx0, gy0); ctx.lineTo(gx0, gyT); ctx.stroke();
      ctx.beginPath();
      for (var k = 0; k <= 120; k++) {
        var tt = tMax * k / 120;
        var vv = Math.exp(-tt / tau());
        var px = gx0 + (tt / tMax) * (gx1 - gx0);
        var py = gy0 - vv * (gy0 - gyT);
        if (k === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.strokeStyle = '#f7b23f'; ctx.lineWidth = 2; ctx.stroke();

      [1, 2, 3, 4, 5].forEach(function (m) {
        var px2 = gx0 + ((m * tau()) / tMax) * (gx1 - gx0);
        ctx.setLineDash([3, 4]);
        ctx.strokeStyle = 'rgba(239,100,114,0.45)';
        ctx.beginPath(); ctx.moveTo(px2, gy0); ctx.lineTo(px2, gyT); ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = 'rgba(239,100,114,0.85)';
        ctx.textAlign = 'center';
        ctx.font = '600 10px "Noto Kufi Arabic",system-ui,sans-serif';
        ctx.fillText(m + 'τ', px2, gy0 + 15);
      });

      var cpx = gx0 + (Math.min(t, tMax) / tMax) * (gx1 - gx0);
      var cpy = gy0 - (v / V0) * (gy0 - gyT);
      ctx.beginPath(); ctx.arc(cpx, cpy, 4.5, 0, Math.PI * 2);
      ctx.fillStyle = '#eaf1fa'; ctx.fill();

      ctx.textAlign = 'left';
      ctx.fillStyle = 'rgba(150,175,205,0.85)';
      ctx.font = '600 10.5px "Noto Kufi Arabic",system-ui,sans-serif';
      ctx.fillText(api.t('الجهد', 'voltage'), gx0 + 4, gyT - 6);
      ctx.textAlign = 'center';
      ctx.fillText(api.t('الزمن', 'time'), (gx0 + gx1) / 2, gy0 + 34);

      mV.set(v.toFixed(2));
      mTau.set(tau().toFixed(2));
      mPct.set((pct * 100).toFixed(1));
    }

    api.setTakeaway(api.t(
      '<b>الخلاصة:</b> كل ما يمر ثابت زمني، الجهد بيقل بنفس النسبة (×0.368)، فالنزول أُسّي: سريع في الأول وبطيء بعدين. نفس الشكل في كل دائرة RC.',
      '<b>Takeaway:</b> Each time constant that passes, the voltage falls by the same factor (×0.368), so the drop is exponential: fast first, slow later. Every RC circuit behaves the same.'));

    api.anim(function (dt) {
      if (running) { t += dt; if (t > tau() * 6) { t = tau() * 6; running = false; } }
      draw();
    });
    draw();
  }
});
