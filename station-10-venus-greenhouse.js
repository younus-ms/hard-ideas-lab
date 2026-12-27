LAB.define({
  // المحطة 10 — الزهرة أحرّ من عطارد (Runaway greenhouse)
  // الفكرة: الزهرة أبعد عن الشمس من عطارد لكنها أحرّ، لأن غلافها الكثيف يحتجز الحرارة.
  // التفاعل: البعد عن الشمس + قوة الاحتباس.
  // الرسم: شمس وكوكب بهالة غلاف، مقياس حرارة بعلامات عطارد والأرض والزهرة الحقيقية.
  id: 'venus-greenhouse', num: 10,
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><circle cx="12" cy="12" r="5"/><ellipse cx="12" cy="12" rx="9.4" ry="4" transform="rotate(-20 12 12)" opacity=".6"/><path d="M17.5 4.5 20 2M20.5 7.5h3"/></svg>',
  title: { ar: 'الزهرة أحرّ من عطارد رغم إنها أبعد', en: 'Venus is hotter than Mercury, though it is farther from the Sun' },
  subtitle: { ar: 'الاحتباس الحراري الجامح', en: 'Runaway greenhouse' },
  card: { ar: 'عطارد أقرب للشمس لكنه بلا غلاف جوي؛ الزهرة أبعد ومعاها غلاف كثيف يخنق الحرارة.', en: 'Mercury is closer to the Sun but has almost no atmosphere. Venus is farther out with a thick atmosphere that traps the heat.' },
  fact: {
    ar: 'درجة حرارة الكوكب بلا غلاف جوي بتتحسب من توازن الطاقة: T = [(S(1−A)) / 4σ]^(1/4)، وS بتقل مع مربع المسافة. بالحساب ده، الزهرة عند 0.72 وحدة فلكية وألبيدو 0.77 درجة توازنها −46°م تقريبًا، لكن سطحها الحقيقي 464°م — الفرق كله من الغلاف: 96% ثاني أكسيد كربون بيحجز الحرارة في احتباس حراري جامح. عطارد أقرب (0.39 وحدة) لكن ألبيدوه منخفض ومفيش غلاف، فمتوسطه 167°م بس.',
    en: 'A planet without an atmosphere settles at the energy-balance temperature T = [(S(1−A)) / 4σ]^(1/4), where S falls with the square of distance. For Venus at 0.72 AU with albedo 0.77 that gives about −46 °C, yet its surface is 464 °C. The whole gap is the atmosphere: 96% carbon dioxide trapping heat in a runaway greenhouse. Mercury is closer (0.39 AU) but dark and airless, so its mean is only 167 °C.'
  },
  tryThis: {
    ar: '<b>جرّب:</b> حطّ المسافة 0.72 والاحتباس صفر — هتلاقي الكوكب متجمّد. زوّد الاحتباس لـ 510 كلفن وشوف السطح بيوصل لدرجة الزهرة الحقيقية.',
    en: '<b>Try this:</b> set the distance to 0.72 AU with zero greenhouse: the planet freezes. Add about 510 K of greenhouse and watch the surface reach the real Venus value.'
  },
  schematic: true,
  source: { label: 'NASA NSSDC — Venus and Mercury fact sheets (albedo, solar flux, surface temperature)', url: 'https://nssdc.gsfc.nasa.gov/planetary/factsheet/venusfact.html' },

  init: function (api) {
    var st = api.stage({ ratio: 0.56 });
    var d = 0.72, G = 0;
    var S0 = 1361, A = 0.77, SIGMA = 5.670374419e-8;

    var mFlux = api.metric({ label: { ar: 'شدة الشمس عند الكوكب', en: 'Solar flux at the planet' }, unit: 'W/m²' });
    var mTeq = api.metric({ label: { ar: 'درجة التوازن (بدون غلاف)', en: 'Equilibrium temperature' }, unit: '°C' });
    var mTsurf = api.metric({ label: { ar: 'درجة السطح', en: 'Surface temperature' }, unit: '°C' });
    var mG = api.metric({ label: { ar: 'إضافة الغلاف', en: 'Greenhouse adds' }, unit: 'K' });

    api.ui.slider(api.panel, {
      label: { ar: 'البعد عن الشمس', en: 'Distance from the Sun' }, min: 0.3, max: 1.5, step: 0.01, value: d,
      format: function (v) { return v.toFixed(2) + ' AU'; },
      oninput: function (v) { d = v; draw(); }
    });
    api.ui.slider(api.panel, {
      label: { ar: 'قوة الاحتباس الحراري', en: 'Greenhouse strength' }, min: 0, max: 600, step: 5, value: G,
      format: function (v) { return '+' + v + ' K'; },
      oninput: function (v) { G = v; draw(); }
    });

    // درجة التوازن الإشعاعي للكوكب بدون غلاف جوي:
    //     T = [ S(1−A) / (4σ) ]^(1/4)     حيث  S = 1361 / d² واط/م²
    //   A = 0.77 ألبيدو الزهرة (NASA)، σ = 5.670374419×10⁻⁸ (ثابت ستيفان-بولتزمان).
    // عند d = 0.72 AU نحصل على 226 K ≈ −46 °م، بينما السطح الحقيقي 737 K = 464 °م،
    // فالفرق ≈ 510 K هو ما يضيفه الغلاف — وهو ما يحرّكه المنزلق الثاني.
    // عطارد للمقارنة: d = 0.387 AU، A = 0.088، متوسط سطحه 167 °م لأن غلافه شبه معدوم.
    function teqK() { return Math.pow((S0 / (d * d)) * (1 - A) / (4 * SIGMA), 0.25); }
    function toC(k) { return k - 273.15; }

    // الرسم: الشمس، خط البعد، الكوكب بلون يتغير مع الحرارة، سماكة هالة الغلاف مع قوة الاحتباس،
    // ومقياس حرارة من −120 إلى 620 °م عليه علامات عطارد (167) والأرض (15) والزهرة (464).
    function draw() {
      var ctx = st.ctx, w = st.w, h = st.h;
      ctx.clearRect(0, 0, w, h);
      var bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, '#050a14'); bg.addColorStop(1, '#03060c');
      ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);

      var cy = h * 0.46;
      // sun
      var sunX = 70;
      var sg = ctx.createRadialGradient(sunX, cy, 4, sunX, cy, 90);
      sg.addColorStop(0, 'rgba(255,214,120,0.95)');
      sg.addColorStop(0.3, 'rgba(255,168,60,0.35)');
      sg.addColorStop(1, 'rgba(255,140,40,0)');
      ctx.fillStyle = sg;
      ctx.beginPath(); ctx.arc(sunX, cy, 90, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ffd071';
      ctx.beginPath(); ctx.arc(sunX, cy, 20, 0, Math.PI * 2); ctx.fill();

      var px = w * 0.56;
      var R = 52;
      var tK = teqK() + G;
      var tC = toC(tK);
      var hot = Math.max(0, Math.min(1, (tC + 60) / 520));

      // atmosphere
      if (G > 0) {
        var atmR = R + 8 + (G / 600) * 34;
        var ag = ctx.createRadialGradient(px, cy, R, px, cy, atmR);
        ag.addColorStop(0, 'rgba(255,170,90,0.30)');
        ag.addColorStop(1, 'rgba(255,120,60,0)');
        ctx.fillStyle = ag;
        ctx.beginPath(); ctx.arc(px, cy, atmR, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = 'rgba(255,180,110,' + (0.15 + 0.5 * (G / 600)) + ')';
        ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.arc(px, cy, atmR, 0, Math.PI * 2); ctx.stroke();
      }

      var pg = ctx.createRadialGradient(px - R * 0.35, cy - R * 0.4, R * 0.1, px, cy, R);
      var cold = [140, 175, 205], warm = [235, 120, 70];
      var mix = cold.map(function (c, i) { return Math.round(c + (warm[i] - c) * hot); });
      pg.addColorStop(0, 'rgb(' + Math.min(255, mix[0] + 40) + ',' + Math.min(255, mix[1] + 40) + ',' + Math.min(255, mix[2] + 40) + ')');
      pg.addColorStop(1, 'rgb(' + Math.round(mix[0] * 0.55) + ',' + Math.round(mix[1] * 0.5) + ',' + Math.round(mix[2] * 0.5) + ')');
      ctx.fillStyle = pg;
      ctx.beginPath(); ctx.arc(px, cy, R, 0, Math.PI * 2); ctx.fill();

      // distance line
      ctx.setLineDash([4, 6]);
      ctx.strokeStyle = 'rgba(150,180,210,0.35)';
      ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(sunX + 24, cy); ctx.lineTo(px - R - 40, cy); ctx.stroke();
      ctx.setLineDash([]);
      ctx.font = '600 11px "Noto Kufi Arabic",system-ui,sans-serif';
      ctx.fillStyle = 'rgba(170,195,220,0.9)';
      ctx.textAlign = 'center';
      ctx.fillText(d.toFixed(2) + ' AU', (sunX + px - R) / 2, cy - 10);

      // thermometer
      var tx = w * 0.86, ty = h * 0.12, tw = 26, th = h * 0.72;
      var minC = -120, maxC = 620;
      function Y(c) { return ty + th - ((Math.max(minC, Math.min(maxC, c)) - minC) / (maxC - minC)) * th; }
      ctx.fillStyle = 'rgba(255,255,255,0.06)';
      ctx.fillRect(tx, ty, tw, th);
      var fillH = ty + th - Y(tC);
      var tg = ctx.createLinearGradient(0, ty + th, 0, ty);
      tg.addColorStop(0, '#4aa8e0'); tg.addColorStop(0.45, '#f7b23f'); tg.addColorStop(1, '#ef6472');
      ctx.fillStyle = tg;
      ctx.fillRect(tx, Y(tC), tw, fillH);

      var marks = [
        { c: 167, label: { ar: 'عطارد', en: 'Mercury' }, color: 'rgba(200,210,225,0.9)' },
        { c: 15, label: { ar: 'الأرض', en: 'Earth' }, color: 'rgba(91,217,122,0.9)' },
        { c: 464, label: { ar: 'الزهرة', en: 'Venus' }, color: 'rgba(247,178,63,0.95)' }
      ];
      marks.forEach(function (mk) {
        var y = Y(mk.c);
        ctx.strokeStyle = mk.color;
        ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.moveTo(tx - 8, y); ctx.lineTo(tx + tw + 8, y); ctx.stroke();
        ctx.fillStyle = mk.color;
        ctx.textAlign = 'left';
        ctx.font = '500 9.5px "Noto Kufi Arabic",system-ui,sans-serif';
        ctx.fillText(api.pick(mk.label) + ' ' + mk.c + '°', tx + tw + 12, y + 3);
      });

      ctx.textAlign = 'center';
      ctx.font = '700 13px "Noto Kufi Arabic",system-ui,sans-serif';
      ctx.fillStyle = '#eaf1fa';
      ctx.fillText('\u2066' + Math.round(tC) + ' °C\u2069', tx + tw / 2, ty - 10);

      mFlux.set(Math.round(S0 / (d * d)).toLocaleString('en-US'));
      mTeq.set(Math.round(toC(teqK())));
      mTsurf.set(Math.round(tC));
      mTsurf.tone(tC > 200 ? '#ef6472' : tC < 0 ? '#4aa8e0' : '');
      mG.set('+' + G);
    }

    api.setTakeaway(api.t(
      '<b>الخلاصة:</b> القرب من الشمس مش كل حاجة. الزهرة بدون غلافها كانت هتبقى −46°م؛ غلافها الكثيف بيضيف حوالي 510 كلفن، فهو أحرّ من عطارد اللي أقرب للشمس.',
      '<b>Takeaway:</b> Distance is not the whole story. Without its atmosphere Venus would sit at −46 °C; its thick atmosphere adds about 510 K, which makes it hotter than Mercury, a planet closer to the Sun.'));

    api.anim(function (dt) { draw(); });
    draw();
  }
});
