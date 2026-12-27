LAB.define({
  id: 'escape', num: 63,
  category: 'earth',
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><circle cx="12" cy="14" r="5"/><path d="M12 9V3M9 5l3-2 3 2"/></svg>',
  title: { ar: 'سرعة الإفلات: ليه القمر بلا هواء', en: 'Escape velocity: why the Moon has no air' },
  subtitle: { ar: 'سرعة الإفلات', en: 'Escape velocity' },
  card: { ar: 'الجسم اللي سرعته أقل من سرعة الإفلات بيرجع للأرض. الغازات الخفيفة سرعتها قريبة من الإفلات فبتتسرّب.', en: 'Anything slower than escape velocity comes back down. Light gases move fast enough to leak away.' },
  fact: {
    ar: 'سرعة الإفلات v = √(2GM/R): الأرض 11.2 كم/ث، القمر 2.38، المريخ 5.03، المشتري 59.5. جزيئات الغاز بتتحرك بسرعة جذر متوسط المربع v_rms = √(3RT/M) — الهيدروجين عند 300 كلفن حوالي 1.9 كم/ث، النيتروجين 0.52، الأكسجين 0.48. الغاز بيفضل في الغلاف الجوي على مدى دهور لو v_esc أكبر من 6–10 أضعاف v_rms تقريبًا. القمر v_esc عنده 2.38 كم/ث، والهيدروجين بيفوتها بسهولة، فمفيش غلاف جوي. الأرض بتحتفظ بالنيتروجين والأكسجين لكن بترمي الهيدروجين والهيليوم.',
    en: 'Escape velocity is v = √(2GM/R): Earth 11.2 km/s, the Moon 2.38, Mars 5.03, Jupiter 59.5. Gas molecules move at v_rms = √(3RT/M): hydrogen at 300 K is about 1.9 km/s, nitrogen 0.52, oxygen 0.48. A gas stays for aeons when v_esc is roughly six times v_rms. The Moon\u2019s 2.38 km/s is easily six times below hydrogen\u2019s speed, so it holds no atmosphere. Earth keeps nitrogen and oxygen but loses hydrogen and helium.'
  },
  tryThis: {
    ar: '<b>جرّب:</b> بدّل بين الأرض والقمر عند نفس الحرارة — شوف نسبة الإفلات للهيدروجين بتنزل تحت 6 على القمر.',
    en: '<b>Try this:</b> switch between Earth and the Moon at the same temperature and watch the escape-to-hydrogen ratio fall below six on the Moon.'
  },
  schematic: false,
  source: { label: 'Escape velocity — v = √(2GM/R); v_rms = √(3RT/M)', url: 'https://en.wikipedia.org/wiki/Escape_velocity' },

  init: function (api) {
    var st = api.stage({ ratio: 0.5 });
    var body = 'earth', T = 300;
    var G = 6.674e-11;

    // كتلة ونصف قطر كل جسم (كجم، متر)
    var BODIES = {
      earth: { m: 5.972e24, r: 6.371e6 },
      moon: { m: 7.342e22, r: 1.737e6 },
      mars: { m: 6.417e23, r: 3.390e6 },
      jupiter: { m: 1.898e27, r: 6.9911e7 }
    };
    // الكتلة المولية للغازات (كجم/مول)
    var GASES = [
      { name: 'H₂', M: 0.002016 },
      { name: 'He', M: 0.004003 },
      { name: 'N₂', M: 0.02801 },
      { name: 'O₂', M: 0.03200 }
    ];

    var mV = api.metric({ label: { ar: 'سرعة الإفلات', en: 'Escape velocity' }, unit: 'كم/ث' });
    var mH = api.metric({ label: { ar: 'سرعة الهيدروجين', en: 'Hydrogen speed' }, unit: 'كم/ث' });
    var mR = api.metric({ label: { ar: 'النسبة v_esc / v_H', en: 'Ratio v_esc / v_H' } });

    api.ui.segmented(api.panel, {
      label: { ar: 'الجسم', en: 'Body' },
      value: 'earth',
      options: [
        { value: 'earth', label: { ar: 'الأرض', en: 'Earth' } },
        { value: 'moon', label: { ar: 'القمر', en: 'Moon' } },
        { value: 'mars', label: { ar: 'المريخ', en: 'Mars' } },
        { value: 'jupiter', label: { ar: 'المشتري', en: 'Jupiter' } }
      ],
      onchange: function (v) { body = v; draw(); }
    });
    api.ui.slider(api.panel, {
      label: { ar: 'درجة الحرارة', en: 'Temperature' }, min: 50, max: 1000, step: 10, value: T,
      format: function (v) { return v + ' K'; }, oninput: function (v) { T = v; draw(); }
    });

    // سرعة الإفلات v = √(2GM/R) بالمتر/ثانية
    function vEsc() { return Math.sqrt(2 * G * BODIES[body].m / BODIES[body].r); }
    // سرعة جذر متوسط المربع للغاز v_rms = √(3RT/M) — R = 8.314
    function vRms(M) { return Math.sqrt(3 * 8.314 * T / M); }

    function draw() {
      var ctx = st.ctx, w = st.w, h = st.h;
      ctx.clearRect(0, 0, w, h);
      var bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, '#050a14'); bg.addColorStop(1, '#03060c');
      ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);

      var ve = vEsc();
      var bx0 = w * 0.20, bx1 = w * 0.94;
      var top = h * 0.16, bot = h * 0.80, rh = (bot - top) / GASES.length;

      // مقياس لوغاريتمي من 0.05 لـ 100 كم/ث
      var lo = Math.log10(0.05), hi = Math.log10(100);
      function X(v) { return bx0 + ((Math.log10(v) - lo) / (hi - lo)) * (bx1 - bx0); }

      ctx.font = '600 10px "Noto Kufi Arabic",system-ui,sans-serif';
      ctx.textAlign = 'center';
      for (var e = -1; e <= 2; e++) {
        var x = X(Math.pow(10, e));
        ctx.strokeStyle = 'rgba(120,160,200,0.16)';
        ctx.beginPath(); ctx.moveTo(x, top); ctx.lineTo(x, bot); ctx.stroke();
        ctx.fillStyle = 'rgba(150,175,205,0.6)';
        ctx.fillText('10' + (e === -1 ? '⁻¹' : (e === 0 ? '⁰' : (e === 1 ? '¹' : '²'))), x, bot + 16);
      }

      // صفوف الغازات: عمود لسرعة كل غاز
      for (var i = 0; i < GASES.length; i++) {
        var y = top + i * rh + rh * 0.2;
        var vr = vRms(GASES[i].M) / 1000; // كم/ث
        var keep = ve / (vr * 1000);
        ctx.fillStyle = keep > 8 ? 'rgba(91,217,122,0.65)' : (keep > 3 ? 'rgba(247,178,63,0.65)' : 'rgba(239,100,114,0.65)');
        ctx.fillRect(bx0, y, Math.max(2, X(vr) - bx0), rh * 0.5);
        ctx.textAlign = 'left';
        ctx.fillStyle = 'rgba(200,215,235,0.9)';
        ctx.fillText(GASES[i].name, bx0 - 42, y + rh * 0.34);
        ctx.textAlign = 'right';
        ctx.fillStyle = 'rgba(160,185,215,0.85)';
        ctx.fillText(vr.toFixed(2) + ' ' + api.t('كم/ث', 'km/s'), bx1, y + rh * 0.34);
      }

      // خط سرعة الإفلات
      var vx = X(ve / 1000);
      ctx.strokeStyle = '#37d6c2';
      ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.moveTo(vx, top - 6); ctx.lineTo(vx, bot); ctx.stroke();
      ctx.textAlign = 'center';
      ctx.fillStyle = '#37d6c2';
      ctx.font = '700 11px "Noto Kufi Arabic",system-ui,sans-serif';
      ctx.fillText(api.t('إفلات ', 'escape ') + (ve / 1000).toFixed(2), vx, top - 12);

      ctx.font = '600 10.5px "Noto Kufi Arabic",system-ui,sans-serif';
      ctx.textAlign = 'left';
      ctx.fillStyle = 'rgba(160,185,215,0.75)';
      ctx.fillText(api.t('أخضر: الغاز بيفضل · أصفر: حدّي · أحمر: بيتسرّب', 'green: retained · amber: borderline · red: lost'), bx0 - 30, h * 0.92);

      mV.set((ve / 1000).toFixed(2));
      mH.set((vRms(GASES[0].M) / 1000).toFixed(2));
      mR.set((ve / vRms(GASES[0].M)).toFixed(1));
    }

    api.setTakeaway(api.t(
      '<b>الخلاصة:</b> الغلاف الجوي بيفضل لو سرعة الإفلات أكبر من سرعة الجزيئات بستة أضعاف. القمر صغير، فحتى الهيدروجين هرب منه.',
      '<b>Takeaway:</b> An atmosphere stays when escape velocity beats molecular speed by about six times. The Moon is too small, so even hydrogen escaped.'));

    api.anim(function () { draw(); });
    draw();
  }
});
