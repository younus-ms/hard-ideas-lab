LAB.define({
  id: 'blackbody', num: 25,
  category: 'physics',
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2"/></svg>',
  title: { ar: 'كل جسم مشعّ بيكشف درجة حرارته', en: 'Every glowing object reveals its temperature' },
  subtitle: { ar: 'الإشعاع الحراري', en: 'Thermal radiation' },
  card: { ar: 'قانون فين: الطول الموجي عند أعلى إشعاع = 2.898 مم ÷ الحرارة بالكلفن — عشان كده الحديد السخن يبقى أحمر وبعدين أبيض.', en: 'Wien’s law: peak wavelength = 2.898 mm ÷ temperature in kelvin — why hot iron glows red, then white.' },
  fact: {
    ar: 'قانون فين: λ_max = b/T حيث b = 2.897771955×10⁻³ m·K. الشمس (5772 K) قمتها عند 502 nm — أخضر-أزرق، والعين بتراها أبيض. جسم الإنسان (310 K) قمته عند 9.35 ميكرومتر (تحت الأحمر). قانون ستيفان-بولتزمان: القدرة الكلية ∝ T⁴، فمضاعفة الحرارة تعطي 16 ضعف الإشعاع.',
    en: 'Wien’s law: λ_max = b/T with b = 2.897771955×10⁻³ m·K. The Sun (5772 K) peaks at 502 nm, green-blue, which the eye sees as white. A human body (310 K) peaks at 9.35 μm, in the infrared. Stefan-Boltzmann: total power ∝ T⁴, so doubling the temperature gives 16 times the radiation.'
  },
  tryThis: {
    ar: '<b>جرّب:</b> ارفع الحرارة لحد 5772 K وشوف القمة عند 502 nm، وبعدين انزلها 310 K — القمة بتطلع بره الضوء المرئي خالص.',
    en: '<b>Try this:</b> raise the temperature to 5772 K and see the peak at 502 nm, then drop it to 310 K: the peak leaves the visible band entirely.'
  },
  schematic: true,
  source: { label: 'Wien’s displacement law — λ_max·T = 2.897771955×10⁻³ m·K', url: 'https://en.wikipedia.org/wiki/Wien%27s_displacement_law' },

  init: function (api) {
    var st = api.stage({ ratio: 0.5 });
    var T = 5772;

    var mPeak = api.metric({ label: { ar: 'الطول الموجي للقمة', en: 'Peak wavelength' }, unit: 'nm' });
    var mBand = api.metric({ label: { ar: 'النطاق', en: 'Band' } });
    var mPower = api.metric({ label: { ar: 'القدرة (نسبة للشمس)', en: 'Power (vs Sun)' } });

    api.ui.slider(api.panel, {
      label: { ar: 'درجة الحرارة', en: 'Temperature' }, min: 300, max: 20000, step: 50, value: T,
      format: function (v) { return v + ' K'; }, oninput: function (v) { T = v; draw(); }
    });

    var B = 2.897771955e-3;

    // منحنى بلانك: الشدة عند كل طول موجي (شكل مبسّط بدون الثوابت الكاملة، القمة صحيحة)
    function planck(lamNm) {
      var lam = lamNm * 1e-9;
      var x = 1.4387769e-2 / (lam * T);          // hc/(λkT)
      if (x > 700) return 0;
      return 1 / (Math.pow(lam, 5) * (Math.exp(x) - 1));
    }

    function wlToRGB(nm) {
      var r = 0, g = 0, b = 0;
      if (nm < 380) return [20, 10, 40];
      if (nm < 440) { r = (440 - nm) / 60; b = 1; }
      else if (nm < 490) { g = (nm - 440) / 50; b = 1; }
      else if (nm < 510) { g = 1; b = (510 - nm) / 20; }
      else if (nm < 580) { r = (nm - 510) / 70; g = 1; }
      else if (nm < 645) { r = 1; g = (645 - nm) / 65; }
      else if (nm <= 780) { r = 1; }
      else return [60, 10, 10];
      return [Math.round(r * 255), Math.round(g * 255), Math.round(b * 255)];
    }

    function draw() {
      var ctx = st.ctx, w = st.w, h = st.h;
      ctx.clearRect(0, 0, w, h);
      var bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, '#050a14'); bg.addColorStop(1, '#03060c');
      ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);

      var peak = B / T * 1e9;                    // nm
      var x0 = w * 0.10, x1 = w * 0.94, y0 = h * 0.80, yTop = h * 0.16;
      var lamMin = 100, lamMax = 3000;

      // visible band
      var vx0 = x0 + (380 - lamMin) / (lamMax - lamMin) * (x1 - x0);
      var vx1 = x0 + (780 - lamMin) / (lamMax - lamMin) * (x1 - x0);
      ctx.fillStyle = 'rgba(255,255,255,0.045)';
      ctx.fillRect(vx0, yTop, vx1 - vx0, y0 - yTop);
      ctx.font = '500 10px "Noto Kufi Arabic",system-ui,sans-serif';
      ctx.fillStyle = 'rgba(150,175,205,0.75)';
      ctx.textAlign = 'center';
      ctx.fillText(api.t('المرئي', 'visible'), (vx0 + vx1) / 2, yTop - 6);

      // curve
      var maxV = 0, pts = [];
      for (var lam = lamMin; lam <= lamMax; lam += 5) {
        var v = planck(lam);
        pts.push([lam, v]);
        if (v > maxV) maxV = v;
      }
      ctx.beginPath();
      pts.forEach(function (p, i) {
        var px = x0 + (p[0] - lamMin) / (lamMax - lamMin) * (x1 - x0);
        var py = y0 - (p[1] / maxV) * (y0 - yTop);
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      });
      var rgb = wlToRGB(peak);
      ctx.strokeStyle = 'rgb(' + rgb.join(',') + ')';
      ctx.lineWidth = 2.2; ctx.stroke();

      // fill under curve
      ctx.lineTo(x1, y0); ctx.lineTo(x0, y0); ctx.closePath();
      ctx.fillStyle = 'rgba(' + rgb.join(',') + ',0.10)'; ctx.fill();

      // peak marker
      var pkx = x0 + (peak - lamMin) / (lamMax - lamMin) * (x1 - x0);
      if (pkx > x0 && pkx < x1) {
        ctx.setLineDash([3, 4]);
        ctx.strokeStyle = 'rgba(247,178,63,0.8)';
        ctx.beginPath(); ctx.moveTo(pkx, y0); ctx.lineTo(pkx, yTop); ctx.stroke();
        ctx.setLineDash([]);
        // بطاقة صغيرة خلف الرقم حتى لا يتعارض مع منحنى بلانك
        var lbl = peak.toFixed(0) + ' nm';
        ctx.font = '700 11px "Noto Kufi Arabic",system-ui,sans-serif';
        var lw = ctx.measureText(lbl).width + 10;
        var lx = Math.max(x0, Math.min(x1 - lw, pkx - lw / 2));
        ctx.fillStyle = 'rgba(5,10,20,0.88)';
        ctx.fillRect(lx, yTop + 2, lw, 17);
        ctx.fillStyle = '#f7b23f';
        ctx.textAlign = 'center';
        ctx.fillText(lbl, lx + lw / 2, yTop + 15);
      }

      ctx.strokeStyle = 'rgba(120,160,200,0.35)';
      ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y0); ctx.stroke();
      ctx.textAlign = 'left';
      ctx.fillStyle = 'rgba(150,175,205,0.8)';
      ctx.fillText('100 nm', x0, y0 + 16);
      ctx.textAlign = 'right';
      ctx.fillText('3000 nm', x1, y0 + 16);

      // glow ball showing colour
      var gx = w * 0.92, gy = h * 0.30, gr = Math.min(26, w * 0.03);
      var gg = ctx.createRadialGradient(gx, gy, 2, gx, gy, gr);
      gg.addColorStop(0, 'rgba(' + rgb.join(',') + ',1)');
      gg.addColorStop(1, 'rgba(' + rgb.join(',') + ',0)');
      ctx.fillStyle = gg;
      ctx.beginPath(); ctx.arc(gx, gy, gr, 0, Math.PI * 2); ctx.fill();

      mPeak.set(peak.toFixed(0));
      var band = peak < 380 ? api.t('فوق بنفسجي', 'ultraviolet')
        : peak > 780 ? api.t('تحت أحمر', 'infrared') : api.t('مرئي', 'visible');
      mBand.set(band);
      mBand.tone(peak < 380 ? '#9b8cff' : peak > 780 ? '#ef6472' : '#37d6c2');
      mPower.set(Math.pow(T / 5772, 4).toFixed(3) + '×');
    }

    api.setTakeaway(api.t(
      '<b>الخلاصة:</b> لون الجسم السخن بيقول درجة حرارته: القمة بتقصر مع الحرارة. نفس القانون بيقرأ حرارة النجوم من لونها.',
      '<b>Takeaway:</b> A hot object’s colour states its temperature: the peak shortens as it heats. The same law reads a star’s temperature from its colour.'));

    api.anim(function (dt) { draw(); });
    draw();
  }
});
