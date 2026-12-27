LAB.define({
  id: 'electrolysis', num: 35,
  category: 'chemistry',
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M4 6v12M20 6v12"/><path d="M4 12h5l3-3 3 3h5" opacity=".5"/><circle cx="8" cy="16" r="1"/><circle cx="12" cy="18" r="1"/><circle cx="16" cy="15" r="1"/></svg>',
  title: { ar: 'الكهربا بتعدّ الذرات', en: 'Electricity counts atoms' },
  subtitle: { ar: 'الكيمياء الكهربية', en: 'Electrochemistry' },
  card: { ar: 'كتلة المعدن المترسّبة = (التيار × الزمن ÷ فاراداي) × (الكتلة المولية ÷ التكافؤ). الشحنة بتحدد عدد الذرات بالظبط.', en: 'Mass deposited = (current × time ÷ Faraday) × (molar mass ÷ charge). Charge fixes the number of atoms exactly.' },
  fact: {
    ar: 'ثابت فاراداي F = 96,485 كولوم/مول (شحنة مول إلكترونات). قانون فاراداي: m = (I·t/F)·(M/z). تيار 1 أمبير لمدة ساعة = 3600 كولوم = 0.0373 مول إلكترون. للفضة (M = 107.87، z = 1): 4.02 جرام. للنحاس (63.55، z = 2): 1.19 جرام. لنفس الشحنة، الألومنيوم (26.98، z = 3) بيدّي 0.335 جرام فقط. ده أساس الطلاء الكهربي وتنقية النحاس وصناعة الألومنيوم.',
    en: 'Faraday’s constant is 96,485 C/mol, the charge of a mole of electrons. Faraday’s law: m = (I·t/F)·(M/z). One amp for an hour is 3600 C, or 0.0373 mol of electrons: 4.02 g of silver (M = 107.87, z = 1), 1.19 g of copper (63.55, z = 2), and only 0.335 g of aluminium (26.98, z = 3) for the same charge. This is the basis of electroplating, copper refining and aluminium smelting.'
  },
  tryThis: {
    ar: '<b>جرّب:</b> خلّي التيار 1 أمبير والزمن ساعة، وبعدين بدّل بين الفضة والنحاس والألومنيوم — نفس الكهربا، كتل مختلفة.',
    en: '<b>Try this:</b> set 1 A for one hour, then switch silver, copper and aluminium: same charge, very different masses.'
  },
  schematic: true,
  source: { label: 'Faraday’s laws of electrolysis — F = 96,485 C/mol, m = (It/F)(M/z)', url: 'https://en.wikipedia.org/wiki/Faraday%27s_laws_of_electrolysis' },

  init: function (api) {
    var st = api.stage({ ratio: 0.46 });
    var I = 1, t = 3600, M = 107.87, z = 1, label = 'Ag⁺';
    var F = 96485;

    var mMass = api.metric({ label: { ar: 'الكتلة المترسّبة', en: 'Mass deposited' }, unit: 'g' });
    var mEl = api.metric({ label: { ar: 'مولات الإلكترونات', en: 'Moles of electrons' }, unit: 'mol' });
    var mAtoms = api.metric({ label: { ar: 'عدد الذرات', en: 'Atoms' } });

    api.ui.slider(api.panel, {
      label: { ar: 'التيار', en: 'Current' }, min: 0.1, max: 5, step: 0.1, value: I,
      format: function (v) { return v.toFixed(1) + ' A'; }, oninput: function (v) { I = v; draw(); }
    });
    api.ui.slider(api.panel, {
      label: { ar: 'الزمن', en: 'Time' }, min: 60, max: 3600, step: 60, value: t,
      format: function (v) { return (v / 60).toFixed(0) + ' min'; }, oninput: function (v) { t = v; draw(); }
    });
    api.ui.segmented(api.panel, {
      label: { ar: 'المعدن', en: 'Metal' }, value: 'ag',
      options: [
        { value: 'ag', label: { ar: 'فضة', en: 'silver' } },
        { value: 'cu', label: { ar: 'نحاس', en: 'copper' } },
        { value: 'al', label: { ar: 'ألومنيوم', en: 'aluminium' } }
      ],
      onchange: function (v) {
        if (v === 'ag') { M = 107.87; z = 1; label = 'Ag⁺'; }
        if (v === 'cu') { M = 63.55; z = 2; label = 'Cu²⁺'; }
        if (v === 'al') { M = 26.98; z = 3; label = 'Al³⁺'; }
        draw();
      }
    });

    function mass() { return (I * t / F) * (M / z); }
    function molE() { return I * t / F; }

    function draw() {
      var ctx = st.ctx, w = st.w, h = st.h;
      ctx.clearRect(0, 0, w, h);
      var bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, '#050a14'); bg.addColorStop(1, '#03060c');
      ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);

      var bathY = h * 0.30, bathH = h * 0.46, bx = w * 0.14, bw = w * 0.42;
      // حوض المحلول
      ctx.fillStyle = 'rgba(74,168,224,0.10)';
      ctx.fillRect(bx, bathY, bw, bathH);
      ctx.strokeStyle = 'rgba(120,160,200,0.4)';
      ctx.strokeRect(bx, bathY, bw, bathH);

      // القطبان
      var e1 = bx + bw * 0.28, e2 = bx + bw * 0.72;
      ctx.strokeStyle = 'rgba(247,178,63,0.9)'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(e1, bathY - 26); ctx.lineTo(e1, bathY + bathH * 0.8); ctx.stroke();
      ctx.strokeStyle = 'rgba(160,180,205,0.9)';
      ctx.beginPath(); ctx.moveTo(e2, bathY - 26); ctx.lineTo(e2, bathY + bathH * 0.8); ctx.stroke();

      // ترسيب متزايد على المهبط
      var frac = Math.min(1, mass() / 5);
      ctx.fillStyle = 'rgba(55,214,194,0.9)';
      ctx.fillRect(e2 - 5, bathY + bathH * 0.8 - bathH * 0.5 * frac, 10, bathH * 0.5 * frac);

      ctx.font = '600 11px "Noto Kufi Arabic",system-ui,sans-serif';
      ctx.fillStyle = 'rgba(160,185,215,0.9)';
      ctx.textAlign = 'center';
      ctx.fillText(label, bx + bw / 2, bathY + bathH + 20);
      ctx.textAlign = 'left';
      ctx.fillText(api.t('أنود', 'anode'), e1 - 12, bathY - 34);
      ctx.fillText(api.t('مهبط (الترسيب)', 'cathode (deposit)'), e2 - 30, bathY - 34);

      // شريط الكتلة
      var gx = w * 0.64, gy = h * 0.26, gw = w * 0.28;
      ctx.fillStyle = 'rgba(255,255,255,0.06)';
      ctx.fillRect(gx, gy, gw, 14);
      ctx.fillStyle = '#37d6c2';
      ctx.fillRect(gx, gy, gw * frac, 14);
      ctx.fillStyle = 'rgba(160,185,215,0.85)';
      ctx.font = '600 10.5px "Noto Kufi Arabic",system-ui,sans-serif';
      ctx.fillText(api.t('الكتلة المترسّبة', 'mass deposited'), gx, gy - 8);
      ctx.fillText(mass().toFixed(3) + ' g', gx, gy + 32);
      ctx.fillText((I * t).toFixed(0) + ' C', gx, gy + 52);

      mMass.set(mass().toFixed(3));
      mEl.set(molE().toFixed(4));
      mAtoms.set((molE() * 6.022e23).toExponential(2));
    }

    api.setTakeaway(api.t(
      '<b>الخلاصة:</b> الكهربا بتعدّ الإلكترونات، والتكافؤ بيقول كل كام إلكترون تترسّب ذرة. نفس الشحنة، كتل مختلفة حسب الكتلة المولية والتكافؤ.',
      '<b>Takeaway:</b> Current counts electrons, and the ionic charge says how many electrons carry one atom. The same charge deposits different masses depending on molar mass and charge.'));

    api.anim(function (dt) { draw(); });
    draw();
  }
});
