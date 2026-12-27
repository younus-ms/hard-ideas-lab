LAB.define({
  id: 'greenhouse', num: 68,
  category: 'earth',
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M3 20h18"/><path d="M7 20V8h10v12"/><path d="M7 8l5-4 5 4"/><path d="M4 4l2 3M20 4l-2 3" opacity=".6"/></svg>',
  title: { ar: 'توازن الطاقة: من غير احتباس الأرض بتبقى 18 تحت الصفر', en: 'Energy balance: without a greenhouse Earth sits at −18 °C' },
  subtitle: { ar: 'الاحتباس الحراري', en: 'The greenhouse effect' },
  card: { ar: 'الأرض بتستقبل طاقة من الشمس وترجعها للأشعة تحت الحمراء. الغازات بتحبس جزء منها، والحساب البسيط بيدّي 33 درجة فرق.', en: 'Earth takes sunlight in and radiates infrared out. Greenhouse gases trap part of it, and the arithmetic gives a 33 °C difference.' },
  fact: {
    ar: 'حساب التوازن: T = ((S·(1−a)/4)/σ)^(1/4)، حيث S = 1,361 واط/م² ثابت الشمسي، a البياض (0.3 حاليًا)، σ = 5.67×10⁻⁸. النتيجة 255 كلفن = −18°م. الحرارة الحقيقية عند السطح 288 كلفن = 15°م، والفرق 33 درجة جاي من الغازات الدفيئة الطبيعية (بخار المية وأساسًا CO₂). تحويل بسيط: كل 3.2 واط/م² احتباس إضافي ≈ درجة مئوية واحدة. مضاعفة CO₂ لوحدها بتضيف حوالي 3.7 واط/م² ← حوالي 1.2°م قبل أي تغذيات راجعة. بدون الاحتباس، المية على السطح هتتجمد وأي شكل من أشكال الحياة اللي نعرفه هيتوقف.',
    en: 'The balance is T = ((S(1−a)/4)/σ)^(1/4) with S = 1,361 W/m² for the solar constant, a the albedo (0.3 today) and σ = 5.67×10⁻⁸. That gives 255 K, or −18 °C. The real surface is 288 K, 15 °C, and the 33-degree gap comes from natural greenhouse gases, water vapour and above all CO₂. A handy conversion: every 3.2 W/m² of extra forcing is about 1 °C. Doubling CO₂ alone adds roughly 3.7 W/m², so about 1.2 °C before any feedbacks. With no greenhouse at all the oceans would freeze and life as we know it would stop.'
  },
  tryThis: {
    ar: '<b>جرّب:</b> زوّد الاحتباس الإضافي 3.7 واط/م² (مضاعفة CO₂) — الحرارة بتزيد حوالي 1.2 درجة.',
    en: '<b>Try this:</b> add 3.7 W/m² of forcing, the effect of doubling CO₂, and the surface warms by about 1.2 °C.'
  },
  schematic: false,
  source: { label: 'Planetary energy balance — T = ((S(1−a)/4)/σ)^¼; 3.2 W/m² per °C', url: 'https://en.wikipedia.org/wiki/Planetary_energy_budget' },

  init: function (api) {
    var st = api.stage({ ratio: 0.48 });
    var albedo = 0.30, extra = 0; // البياض، احتباس إضافي واط/م²
    var S = 1361, SIGMA = 5.67e-8, NATURAL = 105.6; // ثابت الشمسي، ثابت ستيفان، احتباس طبيعي

    var mEff = api.metric({ label: { ar: 'الحرارة بدون احتباس', en: 'No-greenhouse temp' }, unit: '°م' });
    var mSurf = api.metric({ label: { ar: 'حرارة السطح', en: 'Surface temp' }, unit: '°م' });
    var mGap = api.metric({ label: { ar: 'فرق الاحتباس', en: 'Greenhouse gain' }, unit: '°' });

    api.ui.slider(api.panel, {
      label: { ar: 'البياض a', en: 'Albedo a' }, min: 0.1, max: 0.8, step: 0.01, value: albedo,
      format: function (v) { return v.toFixed(2); }, oninput: function (v) { albedo = v; draw(); }
    });
    api.ui.slider(api.panel, {
      label: { ar: 'احتباس إضافي', en: 'Extra forcing' }, min: 0, max: 10, step: 0.1, value: extra,
      format: function (v) { return v.toFixed(1) + ' W/m²'; }, oninput: function (v) { extra = v; draw(); }
    });

    // الحرارة الفعّالة: T = ((S(1−a)/4)/σ)^(1/4)
    function tEff() { return Math.pow((S * (1 - albedo) / 4) / SIGMA, 0.25); }
    // حرارة السطح = الفعّالة + (الاحتباس الكلي ÷ 3.2) — كل 3.2 واط/م² ≈ درجة
    function tSurf() { return tEff() + (NATURAL + extra) / 3.2; }

    function draw() {
      var ctx = st.ctx, w = st.w, h = st.h;
      ctx.clearRect(0, 0, w, h);
      var bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, '#050a14'); bg.addColorStop(1, '#03060c');
      ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);

      var cx = w * 0.30, cy = h * 0.50, R = Math.min(w * 0.13, h * 0.30);

      // أشعة الشمس الداخلة
      ctx.strokeStyle = 'rgba(247,178,63,0.75)';
      ctx.lineWidth = 2;
      for (var i = -2; i <= 2; i++) {
        var yy = cy + i * R * 0.36;
        ctx.beginPath(); ctx.moveTo(w * 0.04, yy - 12); ctx.lineTo(cx - R - 8, yy); ctx.stroke();
      }
      // جزء منعكس (بياض)
      ctx.strokeStyle = 'rgba(200,220,240,' + (0.2 + albedo) + ')';
      ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.moveTo(cx - R - 8, cy - R * 0.72); ctx.lineTo(w * 0.04, cy - R * 0.95); ctx.stroke();

      // الأرض
      ctx.fillStyle = 'rgba(55,214,194,0.18)';
      ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#37d6c2'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.stroke();

      // غازات دفيئة: قوس حول الأرض
      ctx.strokeStyle = 'rgba(247,178,63,' + (0.25 + extra * 0.07) + ')';
      ctx.lineWidth = 6;
      ctx.beginPath(); ctx.arc(cx, cy, R + 9, -0.9, 0.9); ctx.stroke();

      // إشعاع خارج (أشعة تحت الحمراء)
      ctx.strokeStyle = 'rgba(239,100,114,0.6)';
      ctx.lineWidth = 1.6;
      for (var j = -1; j <= 1; j++) {
        var y2 = cy + j * R * 0.45;
        ctx.beginPath(); ctx.moveTo(cx + R + 14, y2); ctx.lineTo(cx + R + 60, y2 - 10); ctx.stroke();
      }

      // مقياس الحرارة على اليمين
      var tx = w * 0.72, tyT = h * 0.20, tyB = h * 0.80;
      ctx.fillStyle = 'rgba(120,150,185,0.15)';
      ctx.fillRect(tx, tyT, w * 0.05, tyB - tyT);
      // نطاق من −30 لـ 50 درجة
      function TY(t) { return tyB - ((t + 30) / 80) * (tyB - tyT); }
      var ts = tSurf() - 273.15;
      var te = tEff() - 273.15;
      ctx.fillStyle = 'rgba(239,100,114,0.75)';
      ctx.fillRect(tx, TY(ts), w * 0.05, tyB - TY(ts));
      // علامة الحرارة الفعّالة
      ctx.strokeStyle = '#37d6c2';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(tx - 6, TY(te)); ctx.lineTo(tx + w * 0.05 + 6, TY(te)); ctx.stroke();

      ctx.font = '600 10.5px "Noto Kufi Arabic",system-ui,sans-serif';
      ctx.textAlign = 'left';
      ctx.fillStyle = '#f7b23f';
      ctx.fillText(api.t('شمس', 'sunlight'), w * 0.04, h * 0.14);
      ctx.fillStyle = 'rgba(200,220,240,0.85)';
      ctx.fillText(api.t('انعكاس', 'reflected'), w * 0.04, h * 0.22);
      ctx.fillStyle = 'rgba(239,100,114,0.85)';
      ctx.fillText(api.t('أشعة تحت الحمراء', 'infrared out'), cx + R + 20, cy + R + 22);
      ctx.fillStyle = '#37d6c2';
      ctx.fillText(api.t('بلا احتباس', 'no greenhouse') + ' ' + te.toFixed(0) + '°', tx + w * 0.07, TY(te) + 4);
      ctx.fillStyle = 'rgba(239,100,114,0.95)';
      ctx.fillText(api.t('السطح', 'surface') + ' ' + ts.toFixed(1) + '°', tx + w * 0.07, TY(ts) - 6);

      mEff.set(te.toFixed(0));
      mSurf.set(ts.toFixed(1));
      mGap.set((ts - te).toFixed(0));
    }

    api.setTakeaway(api.t(
      '<b>الخلاصة:</b> الأرض بتتوازن عند 255 كلفن بدون غازات دفيئة — 18 تحت الصفر. الغازات بترفعها 33 درجة، وأي احتباس إضافي بيترجم لدرجات مباشرة.',
      '<b>Takeaway:</b> Earth would balance at 255 K, −18 °C, with no greenhouse gases. They lift it by 33 degrees, and extra forcing converts straight into more.'));

    api.anim(function () { draw(); });
    draw();
  }
});
