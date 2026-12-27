LAB.define({
  id: 'ideal-gas', num: 38,
  category: 'chemistry',
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><rect x="4" y="6" width="12" height="12" rx="1"/><path d="M16 12h4"/><path d="M18 8v8" opacity=".5"/><circle cx="8" cy="10" r="1"/><circle cx="12" cy="14" r="1"/></svg>',
  title: { ar: 'قانون الغاز المثالي: أربع كميات مربوطة', en: 'The ideal gas law ties four quantities together' },
  subtitle: { ar: 'الغازات', en: 'Gases' },
  card: { ar: 'P·V = n·R·T. غيّر أي واحد والتلاتة التانيين بيتظبطوا. نفس عدد الجزيئات في نفس الحجم ونفس الحرارة = نفس الضغط، أيًا كان الغاز.', en: 'P·V = n·R·T. Change any one and the other three follow. Equal particles in equal volume at equal temperature give equal pressure, whatever the gas.' },
  fact: {
    ar: 'R = 8.314 جول/مول·كلفن = 0.08206 لتر·جو/مول·كلفن. عند الظروف القياسية (0 °م، 1 جو): مول واحد بياخد 22.41 لتر. مول في 22.4 لتر عند 273 كلفن = 1.00 جو. سخّن نفس الحجم لـ 373 كلفن والضغط بيطلع 1.37 جو (قانون جاي-لوساك). القانون ده تقريب: بيشتغل حلو عند ضغط منخفض وحرارة عالية، وبيغلط قرب التكثّف.',
    en: 'R = 8.314 J/mol·K = 0.08206 L·atm/mol·K. At standard conditions (0 °C, 1 atm) one mole fills 22.41 L. One mole in 22.4 L at 273 K is 1.00 atm; heat the same volume to 373 K and the pressure rises to 1.37 atm. The law is an approximation: good at low pressure and high temperature, wrong near condensation.'
  },
  tryThis: {
    ar: '<b>جرّب:</b> خلّي 1 مول و22.4 لتر و273 كلفن — الضغط هيطلع 1.00 جو بالظبط.',
    en: '<b>Try this:</b> set 1 mol, 22.4 L and 273 K: the pressure comes out at exactly 1.00 atm.'
  },
  schematic: true,
  source: { label: 'Ideal gas law — PV = nRT, R = 0.08206 L·atm/mol·K', url: 'https://en.wikipedia.org/wiki/Ideal_gas_law' },

  init: function (api) {
    var st = api.stage({ ratio: 0.46 });
    var n = 1, T = 273, V = 22.4;
    var R = 0.08206;

    var mP = api.metric({ label: { ar: 'الضغط', en: 'Pressure' }, unit: 'atm' });
    var mK = api.metric({ label: { ar: 'بالكيلوباسكال', en: 'In kPa' }, unit: 'kPa' });
    var mD = api.metric({ label: { ar: 'الكثافة المولية', en: 'Molar density' }, unit: 'mol/L' });

    api.ui.slider(api.panel, {
      label: { ar: 'عدد المولات', en: 'Moles' }, min: 0.1, max: 5, step: 0.1, value: n,
      format: function (v) { return v.toFixed(1) + ' mol'; }, oninput: function (v) { n = v; draw(); }
    });
    api.ui.slider(api.panel, {
      label: { ar: 'الحرارة', en: 'Temperature' }, min: 200, max: 600, step: 1, value: T,
      format: function (v) { return v + ' K (' + (v - 273.15).toFixed(0) + ' °C)'; }, oninput: function (v) { T = v; draw(); }
    });
    api.ui.slider(api.panel, {
      label: { ar: 'الحجم', en: 'Volume' }, min: 1, max: 50, step: 0.5, value: V,
      format: function (v) { return v.toFixed(1) + ' L'; }, oninput: function (v) { V = v; draw(); }
    });

    function pressure() { return n * R * T / V; }

    function draw() {
      var ctx = st.ctx, w = st.w, h = st.h;
      ctx.clearRect(0, 0, w, h);
      var bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, '#050a14'); bg.addColorStop(1, '#03060c');
      ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);

      var P = pressure();
      // مكبس: حجم الوعاء يتناسب مع V
      var maxW = w * 0.52, boxW = maxW * Math.min(1, V / 50), boxH = h * 0.40;
      var bx = w * 0.14, by = h * 0.26;
      ctx.strokeStyle = 'rgba(150,175,205,0.55)';
      ctx.lineWidth = 2;
      ctx.strokeRect(bx, by, boxW, boxH);
      // مكبس متحرك
      ctx.fillStyle = 'rgba(150,175,205,0.55)';
      ctx.fillRect(bx + boxW - 6, by, 6, boxH);
      ctx.fillRect(bx + boxW, by + boxH / 2 - 4, 30, 8);

      // جزيئات: كثافة بصرية حسب n/V
      var count = Math.round(Math.min(60, 8 + (n / V) * 60));
      for (var i = 0; i < count; i++) {
        var px = bx + 8 + ((i * 37) % Math.max(10, boxW - 20));
        var py = by + 8 + ((i * 53) % Math.max(10, boxH - 16));
        ctx.beginPath(); ctx.arc(px, py, 2.2, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(55,214,194,0.75)'; ctx.fill();
      }

      // سهم الضغط
      var ax = bx + boxW + 6, ay = by + boxH / 2;
      ctx.strokeStyle = 'rgba(247,178,63,0.9)'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(ax + 40, ay); ctx.lineTo(ax + 40 + Math.min(70, P * 26), ay); ctx.stroke();
      ctx.beginPath();
      var tipX = ax + 40 + Math.min(70, P * 26);
      ctx.moveTo(tipX + 8, ay); ctx.lineTo(tipX, ay - 6); ctx.lineTo(tipX, ay + 6); ctx.closePath();
      ctx.fillStyle = 'rgba(247,178,63,0.9)'; ctx.fill();

      ctx.font = '600 11px "Noto Kufi Arabic",system-ui,sans-serif';
      ctx.fillStyle = 'rgba(160,185,215,0.9)';
      ctx.textAlign = 'left';
      ctx.fillText(api.t('P·V = n·R·T', 'P·V = n·R·T'), bx, by - 12);
      ctx.fillStyle = 'rgba(247,178,63,0.95)';
      ctx.fillText(P.toFixed(2) + ' atm', ax + 44, ay - 14);

      mP.set(P.toFixed(2));
      mK.set((P * 101.325).toFixed(1));
      mD.set((n / V).toFixed(3));
    }

    api.setTakeaway(api.t(
      '<b>الخلاصة:</b> الضغط بيزيد بالمولات والحرارة، وبيقل بالحجم. عشان كده الكاوتش بيزيد ضغطه في الصيف، والبالون بيكبر لما تسخنه.',
      '<b>Takeaway:</b> Pressure rises with moles and temperature and falls with volume: why tyre pressure climbs in summer and a balloon swells when warmed.'));

    api.anim(function (dt) { draw(); });
    draw();
  }
});
