LAB.define({
  id: 'arrhenius', num: 33,
  category: 'chemistry',
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M3 18c5 0 5-12 9-12s4 8 9 8"/><path d="M3 21h18" opacity=".35"/></svg>',
  title: { ar: 'الحرارة بتسرّع التفاعل أُسّيًا', en: 'Heat speeds a reaction exponentially' },
  subtitle: { ar: 'سرعة التفاعل', en: 'Reaction rates' },
  card: { ar: 'معادلة أرهينيوس: k = A·e^(−Ea/RT). كل 10 درجات مئوية بتضاعف السرعة تقريبًا في التفاعلات العادية.', en: 'Arrhenius: k = A·e^(−Ea/RT). In ordinary reactions every 10 °C roughly doubles the rate.' },
  fact: {
    ar: 'k = A·e^(−Ea/RT) حيث Ea طاقة التنشيط و R = 8.314 جول/مول·كلفن. في الثلاجة (4 °م) التفاعل بيبطأ 10–15 مرة عن الغرفة، وعشان كده الأكل بيعيش أطول. قاعدة تقريبية: معامل Q₁₀ ≈ 2 لكل 10 درجات، لكنه بيزيد لو طاقة التنشيط عالية. تفاعل بـ Ea = 75 كيلوجول/مول: من 20 إلى 30 °م يزيد السرعة 3.4 مرة.',
    en: 'k = A·e^(−Ea/RT) with R = 8.314 J/mol·K. In a fridge at 4 °C a reaction runs 10–15 times slower than at room temperature, which is why food keeps. The rough rule is Q₁₀ ≈ 2 per 10 °C, larger when the activation energy is high. With Ea = 75 kJ/mol, going from 20 °C to 30 °C speeds it up 3.4 times.'
  },
  tryThis: {
    ar: '<b>جرّب:</b> خلّي Ea = 75 وزوّد الحرارة 10 درجات — السرعة بتزيد 3.4 مرة، مش 1.03.',
    en: '<b>Try this:</b> set Ea = 75 kJ/mol and add 10 °C: the rate rises 3.4 times, not 1.03 times.'
  },
  schematic: true,
  source: { label: 'Arrhenius equation — k = A·e^(−Ea/RT), R = 8.314 J/mol·K', url: 'https://en.wikipedia.org/wiki/Arrhenius_equation' },

  init: function (api) {
    var st = api.stage({ ratio: 0.48 });
    var Ea = 75, T = 293.15;
    var R = 8.314;

    var mK = api.metric({ label: { ar: 'السرعة النسبية', en: 'Relative rate' }, unit: '×' });
    var mQ = api.metric({ label: { ar: 'معامل Q₁₀', en: 'Q₁₀ factor' }, unit: '×' });
    var mE = api.metric({ label: { ar: 'طاقة التنشيط', en: 'Activation energy' }, unit: 'kJ/mol' });

    api.ui.slider(api.panel, {
      label: { ar: 'طاقة التنشيط', en: 'Activation energy' }, min: 20, max: 150, step: 1, value: Ea,
      format: function (v) { return v + ' kJ/mol'; }, oninput: function (v) { Ea = v; draw(); }
    });
    api.ui.slider(api.panel, {
      label: { ar: 'درجة الحرارة', en: 'Temperature' }, min: 253, max: 373, step: 1, value: 293,
      format: function (v) { return v + ' K (' + (v - 273.15).toFixed(0) + ' °C)'; },
      oninput: function (v) { T = v; draw(); }
    });

    function k(Tk) { return Math.exp(-(Ea * 1000) / (R * Tk)); }

    function draw() {
      var ctx = st.ctx, w = st.w, h = st.h;
      ctx.clearRect(0, 0, w, h);
      var bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, '#050a14'); bg.addColorStop(1, '#03060c');
      ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);

      var gx0 = w * 0.10, gx1 = w * 0.94, gy0 = h * 0.80, gyT = h * 0.18;
      var kRef = k(293.15);
      var maxK = k(373);
      ctx.strokeStyle = 'rgba(120,160,200,0.35)';
      ctx.beginPath(); ctx.moveTo(gx0, gy0); ctx.lineTo(gx1, gy0); ctx.moveTo(gx0, gy0); ctx.lineTo(gx0, gyT); ctx.stroke();

      ctx.beginPath();
      for (var i = 0; i <= 120; i++) {
        var Tk = 253 + (373 - 253) * i / 120;
        var rel = k(Tk) / kRef;
        var px = gx0 + (i / 120) * (gx1 - gx0);
        var py = gy0 - (rel / (maxK / kRef)) * (gy0 - gyT);
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.strokeStyle = '#f7b23f'; ctx.lineWidth = 2.2; ctx.stroke();

      // نقطة الحالة الحالية
      var relNow = k(T) / kRef;
      var cx = gx0 + ((T - 253) / 120) * (gx1 - gx0);
      var cy = gy0 - (relNow / (maxK / kRef)) * (gy0 - gyT);
      ctx.beginPath(); ctx.arc(cx, cy, 5, 0, Math.PI * 2);
      ctx.fillStyle = '#37d6c2'; ctx.fill();

      ctx.font = '600 10.5px "Noto Kufi Arabic",system-ui,sans-serif';
      ctx.fillStyle = 'rgba(150,175,205,0.85)';
      ctx.textAlign = 'left';
      ctx.fillText('253 K (−20 °C)', gx0, gy0 + 18);
      ctx.textAlign = 'right';
      ctx.fillText('373 K (100 °C)', gx1, gy0 + 18);
      ctx.textAlign = 'left';
      ctx.fillText(api.t('السرعة مقارنة بـ 20 °م', 'rate relative to 20 °C'), gx0, gyT - 8);

      mK.set(relNow.toFixed(2));
      mQ.set((k(T + 10) / k(T)).toFixed(2));
      mE.set(Ea.toFixed(0));
    }

    api.setTakeaway(api.t(
      '<b>الخلاصة:</b> السرعة بتعتمد على نسبة Ea إلى الحرارة، فالتأثير أُسّي: 10 درجات مش بتزوّد السرعة 3%، بتضاعفها. وده سبب إن التبريد بيحفظ الأكل.',
      '<b>Takeaway:</b> The rate depends on Ea relative to temperature, so the effect is exponential: ten degrees does not add 3%, it can double the rate. That is why cooling preserves food.'));

    api.anim(function (dt) { draw(); });
    draw();
  }
});
