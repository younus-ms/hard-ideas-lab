LAB.define({
  // المحطة 9 — الهيليوم لا يتجمّد (Helium at absolute zero)
  // الفكرة: حركة نقطة الصفر (zero-point motion) أقوى من الترابط، فلا يتبلور الهيليوم
  // عند ضغط جوي واحد، ويحتاج نحو 25 ضغطًا جويًا ليصبح صلبًا.
  // التفاعل: الضغط والحرارة.
  // الرسم: دورق يعرض الحالة (غاز/سائل/سائل فائق/صلب) + مخطط أطوار بمؤشر متحرك.
  id: 'helium', num: 9,
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M9 3h6"/><path d="M10 3v5.5L6.6 17a3 3 0 0 0 2.8 4h5.2a3 3 0 0 0 2.8-4L14 8.5V3"/><path d="M7.6 14h8.8"/></svg>',
  title: { ar: 'الهيليوم مش بيتجمّد عند الصفر المطلق', en: 'Helium will not freeze at absolute zero' },
  subtitle: { ar: 'حركة نقطة الصفر', en: 'Zero-point motion' },
  card: { ar: 'عند الضغط الجوي العادي، الهيليوم يفضل سائل لحد 0 كلفن — لازم حوالي 25 ضغط جوي عشان يتصلّب.', en: 'At ordinary pressure helium stays liquid all the way to 0 K; it needs about 25 atmospheres before it will solidify.' },
  fact: {
    ar: 'في أي بلورة، الذرات بتفضل مهتزة حتى عند الصفر المطلق بسبب مبدأ عدم اليقين (حركة نقطة الصفر). في معظم المواد الطاقة دي صغيرة والترابط بيغلب فبتتجمّد. الهيليوم أخف عنصر وترابطه ضعيف جدًا، فحركة نقطة الصفر عنده أقوى من الترابط: بيفضل سائل عند 1 ضغط جوي لحد 0 K. تحت 25 ضغط جوي تقريبًا، الضغط بيزوّد الترابط كفاية فيتجمّد عند حوالي 1 K. وتحت 2.17 K بيبقى سائل فائق بيطلع على جدران الإناء.',
    en: 'In any crystal the atoms keep vibrating even at absolute zero, because of the uncertainty principle (zero-point motion). In most materials that energy is small and the binding wins, so they freeze. Helium is the lightest element with very weak binding, so its zero-point motion beats the binding: at one atmosphere it stays liquid down to 0 K. Above roughly 25 atmospheres the pressure strengthens the binding enough to freeze it near 1 K, and below 2.17 K it becomes a superfluid that climbs the walls of its container.'
  },
  tryThis: {
    ar: '<b>جرّب:</b> خلّي الضغط 1 وبرّد لـ 0.3 K — هيفضل سائل. بعدين ارفع الضغط لـ 30 وشوفه بيتحوّل لصلب.',
    en: '<b>Try this:</b> keep the pressure at 1 atm and cool to 0.3 K: still liquid. Then raise the pressure to 30 atm and watch it turn solid.'
  },
  schematic: true,
  source: { label: 'Helium: zero-point energy prevents freezing below ~25 atm (2.5 MPa)', url: 'https://en.wikipedia.org/wiki/Helium' },

  init: function (api) {
    var st = api.stage({ ratio: 0.56 });
    var P = 1, T = 4.0;
    var t = 0;

    var mState = api.metric({ label: { ar: 'الحالة', en: 'State' } });
    var mBoil = api.metric({ label: { ar: 'درجة الغليان عند الضغط ده', en: 'Boiling point here' }, unit: 'K' });
    var mMelt = api.metric({ label: { ar: 'الصلب يبدأ عند', en: 'Solid appears at' }, unit: 'atm' });
    var mTemp = api.metric({ label: { ar: 'الحرارة', en: 'Temperature' }, unit: 'K' });

    // حدود الأطوار المستخدمة (تقريب خطي معلن على الشاشة):
    //   درجة الغليان Tb(P) = 4.2 + 0.045·(P−1) كلفن — عند 1 atm تساوي 4.2 K وهي القيمة الحقيقية.
    //   منحنى الانصهار Tm(P) = 1.6 + 0.04·(P−25) كلفن، ولا وجود للصلب تحت 25 atm.
    //   خط اللامبدا عند 2.17 K: تحت هذه الحرارة يصبح الهيليوم سائلًا فائقًا (superfluid).
    // الأرقام (4.2 K و2.17 K و25 atm) حقيقية من المراجع، والخطوط بينها تقريبية.
    function boil(P) { return 4.2 + 0.045 * (P - 1); }
    function meltT(P) { return 1.6 + Math.max(0, P - 25) * 0.04; }
    // تحديد الحالة من الضغط والحرارة: صلب إذا P ≥ 25 و T تحت منحنى الانصهار،
    // وإلا سائل (أو سائل فائق تحت 2.17 K عند ضغط منخفض)، وإلا غاز.
    function phaseOf(P, T) {
      if (P >= 25 && T < meltT(P)) return 'solid';
      if (T < boil(P)) return (T < 2.17 && P < 25) ? 'superfluid' : 'liquid';
      return 'gas';
    }

    api.ui.slider(api.panel, {
      label: { ar: 'الضغط', en: 'Pressure' }, min: 0.1, max: 40, step: 0.1, value: P,
      format: function (v) { return v.toFixed(1) + ' atm'; },
      oninput: function (v) { P = v; draw(); }
    });
    api.ui.slider(api.panel, {
      label: { ar: 'درجة الحرارة', en: 'Temperature' }, min: 0.3, max: 6, step: 0.05, value: T,
      format: function (v) { return v.toFixed(2) + ' K'; },
      oninput: function (v) { T = v; draw(); }
    });

    var atoms = [];
    for (var i = 0; i < 40; i++) atoms.push({ x: Math.random(), y: Math.random(), vx: (Math.random() - 0.5), vy: (Math.random() - 0.5) });

    // الرسم: دورق بجزيئات (سريعة في الغاز، محصورة في السائل، شبكة منتظمة في الصلب،
    // وغشاء يزحف على الجدران في السائل الفائق)، ومخطط أطوار بمناطق ملوّنة ومؤشر.
    function draw() {
      var ctx = st.ctx, w = st.w, h = st.h;
      ctx.clearRect(0, 0, w, h);
      var bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, '#050a14'); bg.addColorStop(1, '#03060c');
      ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);

      var phase = phaseOf(P, T);

      // beaker
      var bx = w * 0.10, by = h * 0.16, bw = w * 0.26, bh = h * 0.66;
      ctx.strokeStyle = 'rgba(150,180,210,0.55)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(bx, by); ctx.lineTo(bx, by + bh); ctx.lineTo(bx + bw, by + bh); ctx.lineTo(bx + bw, by);
      ctx.stroke();

      var level = phase === 'gas' ? by + bh * 0.12 : by + bh * 0.42;
      if (phase !== 'gas') {
        var lg = ctx.createLinearGradient(0, level, 0, by + bh);
        lg.addColorStop(0, 'rgba(90,180,235,0.45)');
        lg.addColorStop(1, 'rgba(40,110,170,0.55)');
        ctx.fillStyle = lg;
        ctx.fillRect(bx + 2, level, bw - 4, bh - (level - by) - 2);
        ctx.strokeStyle = 'rgba(150,220,255,0.8)';
        ctx.beginPath(); ctx.moveTo(bx + 2, level); ctx.lineTo(bx + bw - 2, level); ctx.stroke();
      }

      atoms.forEach(function (a, i) {
        var x, y;
        if (phase === 'solid') {
          var cols = 6, rows = 6;
          var cxi = i % cols, cyi = Math.floor(i / cols) % rows;
          x = bx + bw * 0.14 + cxi * (bw * 0.72 / (cols - 1));
          y = by + bh * 0.60 + cyi * (bh * 0.30 / (rows - 1));
          x += Math.sin(t * 3 + i) * 1.2; y += Math.cos(t * 2.4 + i) * 1.2;
        } else if (phase === 'gas') {
          a.x += a.vx * 0.006; a.y += a.vy * 0.006;
          if (a.x < 0.05 || a.x > 0.95) a.vx *= -1;
          if (a.y < 0.05 || a.y > 0.95) a.vy *= -1;
          x = bx + 4 + a.x * (bw - 8);
          y = by + 4 + a.y * (bh - 8);
        } else {
          a.x += a.vx * 0.0022; a.y += a.vy * 0.0022;
          if (a.x < 0.05 || a.x > 0.95) a.vx *= -1;
          if (a.y < 0.05 || a.y > 0.95) a.vy *= -1;
          x = bx + 4 + a.x * (bw - 8);
          y = level + 4 + a.y * (by + bh - level - 8);
        }
        ctx.fillStyle = phase === 'solid' ? 'rgba(200,230,255,0.95)'
          : phase === 'superfluid' ? 'rgba(140,240,235,0.95)' : 'rgba(150,210,250,0.9)';
        ctx.beginPath(); ctx.arc(x, y, 2.4, 0, Math.PI * 2); ctx.fill();
      });

      if (phase === 'superfluid') {
        ctx.strokeStyle = 'rgba(140,240,235,0.7)';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(bx + 1, level);
        ctx.lineTo(bx + 1, by + 10);
        ctx.moveTo(bx + bw - 1, level);
        ctx.lineTo(bx + bw - 1, by + 10);
        ctx.stroke();
      }

      ctx.font = '600 11px "Noto Kufi Arabic",system-ui,sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = 'rgba(200,225,245,0.95)';
      var names = {
        gas: { ar: 'غاز', en: 'gas' }, liquid: { ar: 'سائل', en: 'liquid' },
        solid: { ar: 'صلب', en: 'solid' }, superfluid: { ar: 'سائل فائق', en: 'superfluid' }
      };
      ctx.fillText(api.pick(names[phase]), bx + bw / 2, by - 10);

      // phase diagram
      var dx = w * 0.46, dy = h * 0.16, dw = w * 0.46, dh = h * 0.66;
      ctx.strokeStyle = 'rgba(120,155,195,0.35)';
      ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(dx, dy); ctx.lineTo(dx, dy + dh); ctx.lineTo(dx + dw, dy + dh); ctx.stroke();
      function X(p) { return dx + (p / 40) * dw; }
      function Y(t2) { return dy + dh - (t2 / 6) * dh; }

      // gas region
      ctx.beginPath();
      ctx.moveTo(X(0), Y(6));
      for (var p = 0; p <= 40; p += 0.5) ctx.lineTo(X(p), Y(boil(p)));
      ctx.lineTo(X(40), Y(6));
      ctx.closePath();
      ctx.fillStyle = 'rgba(90,150,210,0.16)'; ctx.fill();

      // liquid region
      ctx.beginPath();
      ctx.moveTo(X(0), Y(boil(0)));
      for (var p2 = 0; p2 <= 40; p2 += 0.5) ctx.lineTo(X(p2), Y(boil(p2)));
      ctx.lineTo(X(40), Y(0)); ctx.lineTo(X(0), Y(0));
      ctx.closePath();
      ctx.fillStyle = 'rgba(55,214,194,0.16)'; ctx.fill();

      // solid region
      ctx.beginPath();
      ctx.moveTo(X(25), Y(0));
      for (var p3 = 25; p3 <= 40; p3 += 0.5) ctx.lineTo(X(p3), Y(meltT(p3)));
      ctx.lineTo(X(40), Y(0));
      ctx.closePath();
      ctx.fillStyle = 'rgba(200,230,255,0.20)'; ctx.fill();

      // superfluid strip
      ctx.fillStyle = 'rgba(140,240,235,0.14)';
      ctx.fillRect(X(0), Y(2.17), X(25) - X(0), Y(0) - Y(2.17));

      // melting curve
      ctx.beginPath();
      for (var p4 = 25; p4 <= 40; p4 += 0.5) {
        if (p4 === 25) ctx.moveTo(X(p4), Y(meltT(p4))); else ctx.lineTo(X(p4), Y(meltT(p4)));
      }
      ctx.strokeStyle = 'rgba(220,240,255,0.7)'; ctx.lineWidth = 1.6; ctx.stroke();

      // lambda line
      ctx.setLineDash([3, 4]);
      ctx.strokeStyle = 'rgba(140,240,235,0.6)';
      ctx.beginPath(); ctx.moveTo(X(0), Y(2.17)); ctx.lineTo(X(25), Y(2.17)); ctx.stroke();
      ctx.setLineDash([]);

      // marker
      ctx.fillStyle = '#f7b23f';
      ctx.beginPath(); ctx.arc(X(P), Y(T), 5, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(247,178,63,0.4)';
      ctx.beginPath(); ctx.moveTo(X(P), dy); ctx.lineTo(X(P), dy + dh); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(dx, Y(T)); ctx.lineTo(dx + dw, Y(T)); ctx.stroke();

      ctx.font = '500 10px "Noto Kufi Arabic",system-ui,sans-serif';
      ctx.fillStyle = 'rgba(140,165,195,0.85)';
      ctx.textAlign = 'center';
      ctx.fillText(api.t('الضغط (atm)', 'pressure (atm)'), dx + dw / 2, dy + dh + 22);
      ctx.save();
      ctx.translate(dx - 26, dy + dh / 2);
      ctx.rotate(-Math.PI / 2);
      ctx.fillText(api.t('الحرارة (K)', 'temperature (K)'), 0, 0);
      ctx.restore();

      ctx.textAlign = 'left';
      ctx.fillStyle = 'rgba(160,200,240,0.8)';
      ctx.fillText(api.t('غاز', 'gas'), dx + 8, dy + 16);
      ctx.fillStyle = 'rgba(120,230,215,0.85)';
      ctx.fillText(api.t('سائل', 'liquid'), dx + 8, Y(3.0));
      ctx.fillStyle = 'rgba(220,240,255,0.85)';
      ctx.fillText(api.t('صلب', 'solid'), X(34), Y(0.4));

      mState.set(api.pick(names[phase]));
      mBoil.set(boil(P).toFixed(2));
      mMelt.set(P >= 25 ? api.t('متحقق', 'reached') : '25');
      mTemp.set(T.toFixed(2));
    }

    api.setTakeaway(api.t(
      '<b>الخلاصة:</b> التجمّد محتاج الترابط يغلب حركة نقطة الصفر. الهيليوم أخف وأضعف ترابطًا، فمحتاج ~25 ضغط جوي عشان يتصلّب — عند ضغط جوي واحد بيفضل سائل لحد الصفر المطلق.',
      '<b>Takeaway:</b> Freezing needs binding to beat zero-point motion. Helium is the lightest, most weakly bound element, so it needs about 25 atm to solidify; at 1 atm it stays liquid all the way to absolute zero.'));

    api.anim(function (dt) { t += dt; draw(); });
    draw();
  }
});
