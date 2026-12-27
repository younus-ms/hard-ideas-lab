LAB.define({
  id: 'photoelectric', num: 26,
  category: 'physics',
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M3 6h5"/><path d="M3 6v9"/><path d="M8 6l6 3-6 3z"/><path d="M15 9h6"/><path d="M18 12v6"/></svg>',
  title: { ar: 'الضوء بيطلّع إلكترونات — بس بشرط', en: 'Light knocks out electrons — but only above a threshold' },
  subtitle: { ar: 'ميكانيكا الكم', en: 'Quantum physics' },
  card: { ar: 'طاقة الفوتون = 1240 ÷ الطول الموجي (nm) بالإلكترون-فولت. لو أقل من «دالة الشغل» للمعدن، مفيش إلكترون بيخرج مهما زوّدت الشدة.', en: 'Photon energy = 1240 ÷ wavelength in nm, in electron-volts. Below the metal’s work function nothing is emitted, however bright the light.' },
  fact: {
    ar: 'الطاقة الحركية العظمى للإلكترون = طاقة الفوتون − دالة الشغل: KE = hc/λ − W. وبالوحدات العملية: E(eV) = 1240/λ(nm). دالة شغل السيزيوم 2.1 eV (يشتغل بالضوء الأخضر والأزرق)، الزنك 4.3 eV (محتاج فوق بنفسجي)، الفضة 4.7 eV. الضوء الأحمر 650 nm طاقته 1.91 eV — مش كفاية للزنك مهما كانت شدته، وده اللي أثبت إن الضوء بييجي في حزم (أينشتاين 1905).',
    en: 'Maximum electron kinetic energy = photon energy − work function: KE = hc/λ − W. In practical units E(eV) = 1240/λ(nm). Caesium’s work function is 2.1 eV (green and blue light work), zinc 4.3 eV (needs ultraviolet), silver 4.7 eV. Red light at 650 nm carries 1.91 eV — never enough for zinc at any brightness, which is what proved light arrives in packets (Einstein, 1905).'
  },
  tryThis: {
    ar: '<b>جرّب:</b> اختار الزنك وزوّد الطول الموجي لحد ما الإلكترونات تختفي — عند 288 nm بالظبط.',
    en: '<b>Try this:</b> pick zinc and raise the wavelength until the electrons vanish: exactly at 288 nm.'
  },
  schematic: true,
  source: { label: 'Photoelectric effect — KE_max = hc/λ − W; E(eV) = 1240/λ(nm)', url: 'https://en.wikipedia.org/wiki/Photoelectric_effect' },

  init: function (api) {
    var st = api.stage({ ratio: 0.5 });
    var lam = 400, W = 4.3;                       // nm, eV (zinc)
    var electrons = [];

    var mE = api.metric({ label: { ar: 'طاقة الفوتون', en: 'Photon energy' }, unit: 'eV' });
    var mK = api.metric({ label: { ar: 'طاقة الإلكترون', en: 'Electron KE' }, unit: 'eV' });
    var mOn = api.metric({ label: { ar: 'الانبعاث', en: 'Emission' } });

    api.ui.slider(api.panel, {
      label: { ar: 'الطول الموجي للضوء', en: 'Light wavelength' }, min: 100, max: 800, step: 1, value: lam,
      format: function (v) { return v + ' nm'; }, oninput: function (v) { lam = v; draw(); }
    });
    api.ui.segmented(api.panel, {
      label: { ar: 'المعدن (دالة الشغل)', en: 'Metal (work function)' }, value: 'zinc',
      options: [
        { value: 'cs', label: { ar: 'سيزيوم 2.1', en: 'caesium 2.1' } },
        { value: 'zn', label: { ar: 'زنك 4.3', en: 'zinc 4.3' } },
        { value: 'ag', label: { ar: 'فضة 4.7', en: 'silver 4.7' } }
      ],
      onchange: function (v) {
        W = v === 'cs' ? 2.1 : v === 'ag' ? 4.7 : 4.3;
        electrons = [];
        draw();
      }
    });

    function photonE() { return 1240 / lam; }

    function draw() {
      var ctx = st.ctx, w = st.w, h = st.h;
      ctx.clearRect(0, 0, w, h);
      var bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, '#050a14'); bg.addColorStop(1, '#03060c');
      ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);

      var E = photonE(), KE = E - W, on = KE > 0;

      // metal plate
      var px = w * 0.62, py0 = h * 0.18, py1 = h * 0.86;
      var pg = ctx.createLinearGradient(px, 0, px + 60, 0);
      pg.addColorStop(0, 'rgba(150,175,205,0.45)');
      pg.addColorStop(1, 'rgba(150,175,205,0.12)');
      ctx.fillStyle = pg;
      ctx.fillRect(px, py0, 46, py1 - py0);

      // incoming photons
      var t = (Date.now() / 1000) % 1;
      for (var i = 0; i < 4; i++) {
        var yy = py0 + (py1 - py0) * ((i + 0.5) / 4);
        var xx = w * 0.10 + ((t + i * 0.25) % 1) * (px - w * 0.12);
        ctx.strokeStyle = on ? 'rgba(247,178,63,0.9)' : 'rgba(120,140,170,0.5)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(xx - 12, yy); ctx.lineTo(xx, yy); ctx.stroke();
        ctx.beginPath(); ctx.arc(xx + 3, yy, 3, 0, Math.PI * 2);
        ctx.fillStyle = on ? '#f7b23f' : 'rgba(140,160,190,0.6)'; ctx.fill();
      }

      // emitted electrons
      electrons.forEach(function (e) {
        ctx.beginPath(); ctx.arc(e.x, e.y, 3.2, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(55,214,194,0.95)'; ctx.fill();
      });

      // energy ladder
      var bx = w * 0.10, by = h * 0.16;
      ctx.font = '600 11px "Noto Kufi Arabic",system-ui,sans-serif';
      ctx.textAlign = 'left';
      ctx.fillStyle = 'rgba(160,185,215,0.9)';
      ctx.fillText(api.t('طاقة الفوتون', 'photon energy') + '  ' + E.toFixed(2) + ' eV', bx, by);
      ctx.fillStyle = 'rgba(239,100,114,0.85)';
      ctx.fillText(api.t('دالة الشغل', 'work function') + '  ' + W.toFixed(1) + ' eV', bx, by + 18);

      ctx.textAlign = 'center';
      ctx.font = '700 13px "Noto Kufi Arabic",system-ui,sans-serif';
      ctx.fillStyle = on ? '#37d6c2' : '#ef6472';
      ctx.fillText(on ? api.t('إلكترونات خارجة', 'electrons emitted')
        : api.t('مفيش انبعاث — الطاقة أقل من الحد', 'no emission — below threshold'), px + 23, py0 - 14);

      mE.set(E.toFixed(2));
      mK.set(KE > 0 ? KE.toFixed(2) : '0.00');
      mOn.set(on ? api.t('شغّال', 'on') : api.t('متوقف', 'off'));
      mOn.tone(on ? '#37d6c2' : '#ef6472');
    }

    api.setTakeaway(api.t(
      '<b>الخلاصة:</b> الشدة بتزوّد عدد الفوتونات، لكن الطول الموجي هو اللي بيحدد طاقة كل فوتون. تحت الحد، مليون فوتون مبيعملوش إلكترون واحد.',
      '<b>Takeaway:</b> Brightness adds photons; wavelength sets each photon’s energy. Below the threshold a million photons still free no electron.'));

    api.anim(function (dt) {
      var E = photonE(), KE = E - W;
      if (KE > 0 && Math.random() < 0.6) {
        electrons.push({ x: 0, y: 0, vx: 0 });
        var e = electrons[electrons.length - 1];
        e.x = st.w * 0.62 + 46;
        e.y = st.h * 0.18 + (st.h * 0.68) * Math.random();
        e.vx = 40 + KE * 55;
      }
      electrons.forEach(function (e) { e.x += e.vx * dt; e.y -= 26 * dt; });
      electrons = electrons.filter(function (e) { return e.x < st.w + 10; });
      draw();
    });
    draw();
  }
});
