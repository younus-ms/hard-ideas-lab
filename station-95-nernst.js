LAB.define({
  id: 'nernst', num: 95,
  category: 'chemistry',
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M6 3v8a3 3 0 003 3h6a3 3 0 013 3v4"/><circle cx="18" cy="7" r="3"/><path d="M6 3h4M6 21h4" opacity=".4"/></svg>',
  title: { ar: 'البطارية بتضعف لما التركيز يقل', en: 'A battery weakens as the solution dilutes' },
  subtitle: { ar: 'معادلة نرنست', en: 'The Nernst equation' },
  card: { ar: 'جهد الخلية مش ثابت: بيعتمد على تركيز الأيونات. كل ما الخلية تقترب من الاتزان، الجهد بيقرب من الصفر.', en: 'Cell voltage is not fixed: it depends on ion concentration. As the cell approaches equilibrium its voltage falls toward zero.' },
  fact: {
    ar: 'معادلة نرنست: E = E° − (0.0592 / n) × log₁₀(Q) عند 25 °م، حيث n عدد الإلكترونات و Q حاصل تركيزات النواتج على المتفاعلات. خلية دانيال (زنك/نحاس): E° = 1.10 فولت و n = 2. لو [Zn²⁺] = 1 مولار ورفعنا [Cu²⁺] من 0.001 لـ 1 مولار، الجهد بيتغير من 1.01 لـ 1.10 فولت. وكل 10 أضعاف في النسبة بتغيّر الجهد بحوالي 30 مللي فولت (0.0592/2). لما الخلية توصل للاتزان (Q = K) الجهد بيبقى صفر — البطارية «خلصت» كيميائيًا مش كهربيًا.',
    en: 'The Nernst equation is E = E° - (0.0592 / n) log10(Q) at 25 C, where n is the number of electrons and Q the reaction quotient. The Daniell cell (zinc/copper) has E° = 1.10 V and n = 2. With [Zn2+] at 1 M and [Cu2+] raised from 0.001 to 1 M, the voltage moves from 1.01 V to 1.10 V. Every tenfold change in the ratio shifts the voltage by about 30 mV (0.0592/2). At equilibrium (Q = K) the voltage is zero: the battery is spent chemically, not electrically.'
  },
  tryThis: {
    ar: '<b>جرّب:</b> نزّل تركيز النحاس لـ 0.001 مولار وشوف الجهد نزل — البطارية الفاضية مش «خلص شحنها»، دي اقتربت من الاتزان.',
    en: '<b>Try this:</b> drop the copper concentration to 0.001 M and watch the voltage fall: a flat battery is not out of charge, it has reached equilibrium.'
  },
  schematic: true,
  source: { label: 'Nernst equation — Wikipedia', url: 'https://en.wikipedia.org/wiki/Nernst_equation' },

  init: function (api) {
    var st = api.stage({ ratio: 0.46 });
    var cuLog = 0; // لوغاريتم تركيز النحاس (من 10^−3 لـ 10^0)
    var E0 = 1.10, nEl = 2;

    var mE = api.metric({ label: { ar: 'جهد الخلية', en: 'Cell voltage' }, unit: 'V' });
    var mD = api.metric({ label: { ar: 'الفرق عن المعياري', en: 'Below standard' }, unit: 'mV' });
    var mQ = api.metric({ label: { ar: 'حاصل التفاعل Q', en: 'Reaction quotient Q' } });

    api.ui.slider(api.panel, {
      label: { ar: 'تركيز النحاس (مول/لتر)', en: 'Copper concentration (mol/L)' }, min: -3, max: 0, step: 0.1, value: cuLog,
      format: function (v) { return Math.pow(10, v).toFixed(4).replace(/0+$/, '').replace(/\.$/, '') + ' M'; },
      oninput: function (v) { cuLog = v; draw(); }
    });

    // E = E° − (0.0592/n)·log10(Q)، و Q = [Zn²⁺]/[Cu²⁺] = 1/[Cu²⁺]
    function cellE() {
      var cu = Math.pow(10, cuLog);
      var Q = 1 / cu;
      return { E: E0 - (0.0592 / nEl) * Math.log10(Q), Q: Q, cu: cu };
    }

    function draw() {
      var ctx = st.ctx, w = st.w, h = st.h;
      ctx.clearRect(0, 0, w, h);
      var bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, '#050a14'); bg.addColorStop(1, '#03060c');
      ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);

      var s = cellE();

      // الخلية: كأسين + قنطرة ملحية + فولتميتر
      var yBeak = h * 0.62, halfW = w * 0.16;
      var lx = w * 0.12, rx = w * 0.56;
      [lx, rx].forEach(function (x, i) {
        ctx.strokeStyle = 'rgba(150,175,205,0.5)'; ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(x, h * 0.34); ctx.lineTo(x, yBeak); ctx.lineTo(x + halfW, yBeak); ctx.lineTo(x + halfW, h * 0.34);
        ctx.stroke();
        ctx.fillStyle = i === 0 ? 'rgba(120,150,185,0.25)' : 'rgba(55,214,194,0.20)';
        ctx.fillRect(x + 2, h * 0.40, halfW - 4, yBeak - h * 0.40 - 2);
        // القطب
        ctx.fillStyle = i === 0 ? 'rgba(180,190,205,0.85)' : 'rgba(247,178,63,0.85)';
        ctx.fillRect(x + halfW / 2 - 4, h * 0.20, 8, h * 0.24);
        ctx.font = '600 10px "Noto Kufi Arabic",system-ui,sans-serif';
        ctx.fillStyle = 'rgba(200,215,235,0.85)'; ctx.textAlign = 'center';
        ctx.fillText(i === 0 ? 'Zn' : 'Cu', x + halfW / 2, h * 0.16);
        ctx.fillStyle = 'rgba(160,185,215,0.65)';
        ctx.fillText(i === 0 ? '1 M' : s.cu.toFixed(4).replace(/0+$/, '').replace(/\.$/, '') + ' M', x + halfW / 2, yBeak + 16);
      });

      // القنطرة الملحية بين الكأسين
      ctx.strokeStyle = 'rgba(120,160,200,0.45)'; ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(lx + halfW, h * 0.44);
      ctx.bezierCurveTo(lx + halfW + 20, h * 0.30, rx - 20, h * 0.30, rx, h * 0.44);
      ctx.stroke();

      // الفولتميتر: شريط أفقي بيمثل الجهد من 0 لـ 1.2 فولت
      var bx0 = w * 0.12, bx1 = w * 0.94, by = h * 0.82, bh = h * 0.09;
      ctx.fillStyle = 'rgba(120,150,185,0.15)'; ctx.fillRect(bx0, by, bx1 - bx0, bh);
      ctx.fillStyle = 'rgba(55,214,194,0.8)';
      ctx.fillRect(bx0, by, Math.max(2, (s.E / 1.2) * (bx1 - bx0)), bh);
      ctx.fillStyle = 'rgba(247,178,63,0.9)';
      ctx.fillRect(bx0, by, Math.max(2, (E0 / 1.2) * (bx1 - bx0)), 3);
      ctx.font = '600 10.5px "Noto Kufi Arabic",system-ui,sans-serif';
      ctx.textAlign = 'left'; ctx.fillStyle = 'rgba(160,185,215,0.8)';
      ctx.fillText(api.t('الجهد: ' + s.E.toFixed(3) + ' V (المعياري 1.10 V)', 'voltage ' + s.E.toFixed(3) + ' V (standard 1.10 V)'), bx0, by - 8);
      ctx.fillText('0', bx0 - 4, by + bh + 14);
      ctx.textAlign = 'right'; ctx.fillText('1.2 V', bx1, by + bh + 14);

      mE.set(s.E.toFixed(3));
      mD.set(((E0 - s.E) * 1000).toFixed(0));
      mQ.set(s.Q >= 100 ? s.Q.toFixed(0) : s.Q.toFixed(2));
    }

    api.setTakeaway(api.t(
      '<b>الخلاصة:</b> الجهد مش ثابت — دالة في التركيز. كل 10 أضعاف في النسبة = حوالي 30 مللي فولت، والاتزان معناه صفر فولت.',
      '<b>Takeaway:</b> Voltage is a function of concentration, not a constant. Each tenfold change in the ratio is about 30 mV, and equilibrium means zero volts.'));

    api.anim(function () { draw(); });
    draw();
  }
});
