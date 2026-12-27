LAB.define({
  id: 'diffusion', num: 42,
  category: 'biology',
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M3 6h18M3 18h18"/><circle cx="7" cy="12" r="1.2"/><circle cx="12" cy="10" r="1.2"/><circle cx="17" cy="13" r="1.2"/></svg>',
  title: { ar: 'الانتشار: المسافة بتكلّف وقت مربّع', en: 'Diffusion: distance costs the square of the time' },
  subtitle: { ar: 'الانتشار', en: 'Diffusion' },
  card: { ar: 'قانون فيك: معدل الانتشار ∝ المساحة × فرق التركيز ÷ السماكة. عشان كده الرئة فيها 480 مليون حويصل — مساحة 70 متر مربع.', en: 'Fick’s law: flux ∝ area × concentration difference ÷ thickness. That is why lungs hold 480 million alveoli, about 70 m² of surface.' },
  fact: {
    ar: 'قانون فيك: J = D·A·ΔC/Δx، ومعامل انتشار الجلوكوز في الماء D ≈ 6.7×10⁻¹⁰ م²/ث. الزمن اللازم لعبور مسافة L تقريبًا L²/(2D): 10 ميكرومتر (سماكة الحويصلة) ≈ 0.075 ثانية، لكن 1 مليمتر ≈ 750 ثانية، و1 سنتيمتر ≈ 21 ساعة. عشان كده كل خلية لازم تكون قريبة من سطح تبادل أو شعيرة — المسافة هي العدو.',
    en: 'Fick’s law: J = D·A·ΔC/Δx, with glucose in water at D ≈ 6.7×10⁻¹⁰ m²/s. The time to cross a distance L is about L²/(2D): 10 μm, the thickness of an alveolus wall, takes 0.075 s; 1 mm takes 750 s; 1 cm takes about 21 hours. That is why every cell must sit near an exchange surface or a capillary: distance is the enemy.'
  },
  tryThis: {
    ar: '<b>جرّب:</b> خلّي السماكة 10 ميكرومتر وشوف الزمن 0.075 ثانية، وبعدين 1 مم — نفس الشيء، 750 ثانية.',
    en: '<b>Try this:</b> set the thickness to 10 μm and read 0.075 s, then 1 mm: the same thing now takes 750 s.'
  },
  schematic: true,
  source: { label: 'Fick’s laws of diffusion — J = D·A·ΔC/Δx; glucose D ≈ 6.7×10⁻¹⁰ m²/s', url: 'https://en.wikipedia.org/wiki/Fick%27s_laws_of_diffusion' },

  init: function (api) {
    var st = api.stage({ ratio: 0.46 });
    var thickUm = 10, dC = 5, area = 70;   // ميكرومتر، ملي مولار، متر مربع
    var D = 6.7e-10;

    var mJ = api.metric({ label: { ar: 'معدل الانتشار', en: 'Flux' }, unit: 'mmol/s' });
    var mT = api.metric({ label: { ar: 'زمن العبور', en: 'Crossing time' }, unit: 's' });
    var mSc = api.metric({ label: { ar: 'مقياس', en: 'Scale' } });

    api.ui.slider(api.panel, {
      label: { ar: 'السماكة', en: 'Thickness' }, min: 1, max: 5000, step: 1, value: 10,
      format: function (v) { return v < 1000 ? v + ' µm' : (v / 1000).toFixed(1) + ' mm'; },
      oninput: function (v) { thickUm = v; draw(); }
    });
    api.ui.slider(api.panel, {
      label: { ar: 'فرق التركيز', en: 'Concentration difference' }, min: 0.5, max: 20, step: 0.5, value: dC,
      format: function (v) { return v.toFixed(1) + ' mM'; }, oninput: function (v) { dC = v; draw(); }
    });
    api.ui.slider(api.panel, {
      label: { ar: 'المساحة', en: 'Area' }, min: 0.1, max: 70, step: 0.1, value: area,
      format: function (v) { return v.toFixed(1) + ' m²'; }, oninput: function (v) { area = v; draw(); }
    });

    function flux() {
      var dx = thickUm * 1e-6;          // متر
      var dConc = dC * 1;               // ملي مولار = مول/م³
      return D * area * dConc / dx;     // مول/ث
    }

    function draw() {
      var ctx = st.ctx, w = st.w, h = st.h;
      ctx.clearRect(0, 0, w, h);
      var bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, '#050a14'); bg.addColorStop(1, '#03060c');
      ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);

      // حاجز بسماكة نسبية (لوغاريتمي عشان المدى واسع)
      var logT = (Math.log10(thickUm) - 0) / (Math.log10(5000));
      var barW = 8 + logT * (w * 0.22);
      var cx = w * 0.5;
      ctx.fillStyle = 'rgba(160,185,215,0.25)';
      ctx.fillRect(cx - barW / 2, h * 0.18, barW, h * 0.5);
      ctx.strokeStyle = 'rgba(160,185,215,0.5)';
      ctx.strokeRect(cx - barW / 2, h * 0.18, barW, h * 0.5);

      // جزيئات يسار (تركيز عالي) ويمين (منخفض)
      var nLeft = 26, nRight = Math.max(2, Math.round(26 - dC * 1.2));
      for (var i = 0; i < nLeft; i++) {
        ctx.beginPath();
        ctx.arc(w * 0.12 + ((i * 31) % (w * 0.22)), h * 0.22 + ((i * 47) % (h * 0.42)), 2.4, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(55,214,194,0.8)'; ctx.fill();
      }
      for (var j = 0; j < nRight; j++) {
        ctx.beginPath();
        ctx.arc(w * 0.68 + ((j * 37) % (w * 0.22)), h * 0.22 + ((j * 53) % (h * 0.42)), 2.4, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(55,214,194,0.35)'; ctx.fill();
      }

      // سهم الانتشار
      ctx.strokeStyle = 'rgba(247,178,63,0.9)'; ctx.lineWidth = 2;
      var ay = h * 0.74;
      ctx.beginPath(); ctx.moveTo(w * 0.30, ay); ctx.lineTo(w * 0.70, ay); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(w * 0.70, ay); ctx.lineTo(w * 0.66, ay - 6); ctx.lineTo(w * 0.66, ay + 6); ctx.closePath();
      ctx.fillStyle = 'rgba(247,178,63,0.9)'; ctx.fill();

      ctx.font = '600 11px "Noto Kufi Arabic",system-ui,sans-serif';
      ctx.fillStyle = 'rgba(160,185,215,0.85)';
      ctx.textAlign = 'center';
      ctx.fillText(api.t('تركيز عالي', 'high'), w * 0.22, h * 0.14);
      ctx.fillText(api.t('منخفض', 'low'), w * 0.78, h * 0.14);
      ctx.fillStyle = 'rgba(247,178,63,0.9)';
      ctx.fillText(api.t('اتجاه الانتشار', 'direction of diffusion'), w * 0.5, ay + 22);

      mJ.set((flux() * 1000).toFixed(2));
      var tCross = Math.pow(thickUm * 1e-6, 2) / (2 * D);
      mT.set(tCross < 1 ? tCross.toFixed(3) : tCross < 3600 ? tCross.toFixed(1) : (tCross / 3600).toFixed(1) + ' h');
      mSc.set(thickUm <= 50 ? api.t('سماكة حويصلة', 'alveolus scale')
        : thickUm <= 500 ? api.t('سماكة نسيج', 'tissue scale') : api.t('سماكة عضو', 'organ scale'));
    }

    api.setTakeaway(api.t(
      '<b>الخلاصة:</b> الانتشار سريع على المسافات القصيرة وبطيء جدًا على الطويلة (الزمن ∝ المسافة²). كل حلول جسمك — الحويصلات، الأمعاء، الشعيرات — هي حلول مسافة ومساحة.',
      '<b>Takeaway:</b> Diffusion is fast over short distances and hopeless over long ones, because time grows with the square of distance. Every solution in your body, alveoli, gut folds, capillaries, is a solution of distance and area.'));

    api.anim(function (dt) { draw(); });
    draw();
  }
});
