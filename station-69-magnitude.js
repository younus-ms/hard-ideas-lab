LAB.define({
  id: 'magnitude', num: 69,
  category: 'earth',
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M12 3l2.2 5.4 5.8.5-4.4 3.8 1.3 5.7L12 15.5 7.1 18.4l1.3-5.7L4 8.9l5.8-.5z"/></svg>',
  title: { ar: 'القدر الظاهري والحقيقي: ليه اللمعان بيخدع', en: 'Apparent and absolute magnitude: why brightness misleads' },
  subtitle: { ar: 'القدر والمسافة', en: 'Magnitude and distance' },
  card: { ar: 'القدر بيقيس اللمعان على مقياس لوغاريتمي مقلوب: كل درجة = ×2.512. والمسافة بتغيّر القدر الظاهري لوحدها.', en: 'Magnitude measures brightness on a reversed log scale: one step is ×2.512. Distance alone changes how bright a star looks.' },
  fact: {
    ar: 'مقياس القدر: فرق درجة واحدة = ×2.512 في اللمعان (10^0.4)، وفرق 5 درجات = ×100. القدر الظاهري m بيقيس اللمعان من الأرض، والحقيقي M هو القدر لو كان النجم على 10 فرسخ (32.6 سنة ضوئية): m − M = 5·log₁₀(d) − 5. المسافة بالفرسخ من زاوية التزيح: d = 1/p (بالثانية القوسية)، وp بالمللي ثانية قوسية ← d بالكيلوفرسخ. الشمس m = −26.7 لكن M = 4.8 — نجمة عادية جدًا. الشعرى اليمانية M = 1.4 و m = −1.46 على بعد 2.64 فرسخ.',
    en: 'Magnitude is logarithmic and reversed: one step is ×2.512 in brightness (10^0.4) and five steps are ×100. Apparent magnitude m is brightness from Earth; absolute magnitude M is the brightness at 10 parsecs (32.6 light-years), with m − M = 5 log₁₀(d) − 5. Distance in parsecs comes from parallax: d = 1/p for p in arcseconds, so p in milliarcseconds gives d in kiloparsecs. The Sun has m = −26.7 but M = 4.8, an utterly ordinary star. Sirius has M = 1.4 and m = −1.46 at 2.64 parsecs.'
  },
  tryThis: {
    ar: '<b>جرّب:</b> خلّي M = 4.8 (زي الشمس) وحرّك المسافة — من 10 فرسخ القدر الظاهري بيبقى 4.8، وكل ما بعد بيزيد.',
    en: '<b>Try this:</b> set M = 4.8, the Sun\u2019s value, and move the distance. At 10 parsecs the apparent magnitude equals 4.8 and it climbs from there.'
  },
  schematic: false,
  source: { label: 'Magnitude — m − M = 5 log₁₀(d) − 5; one step is ×2.512', url: 'https://en.wikipedia.org/wiki/Absolute_magnitude' },

  init: function (api) {
    var st = api.stage({ ratio: 0.46 });
    var dist = 10, Mabs = 4.8; // فرسخ، قدر مطلق

    var mM = api.metric({ label: { ar: 'القدر الظاهري m', en: 'Apparent magnitude m' } });
    var mPx = api.metric({ label: { ar: 'زاوية التزيح', en: 'Parallax' }, unit: 'mas' });
    var mLy = api.metric({ label: { ar: 'المسافة', en: 'Distance' }, unit: 'سنة ضوئية' });

    api.ui.slider(api.panel, {
      label: { ar: 'المسافة', en: 'Distance' }, min: 1, max: 1000, step: 1, value: dist,
      format: function (v) { return v + ' فرسخ'; }, oninput: function (v) { dist = v; draw(); }
    });
    api.ui.slider(api.panel, {
      label: { ar: 'القدر المطلق M', en: 'Absolute magnitude M' }, min: -8, max: 15, step: 0.1, value: Mabs,
      format: function (v) { return v.toFixed(1); }, oninput: function (v) { Mabs = v; draw(); }
    });

    // القدر الظاهري من المسافة: m = M + 5·log10(d) − 5
    function appMag(d) { return Mabs + 5 * Math.log10(d) - 5; }

    function draw() {
      var ctx = st.ctx, w = st.w, h = st.h;
      ctx.clearRect(0, 0, w, h);
      var bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, '#050a14'); bg.addColorStop(1, '#03060c');
      ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);

      // سماء بنجوم، وحجم النجمة الوسطى بيعبّر عن القدر الظاهري
      var seed = 7;
      function rnd() { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; }
      for (var i = 0; i < 90; i++) {
        var sx = rnd() * w, sy = rnd() * h * 0.85;
        ctx.fillStyle = 'rgba(200,215,235,' + (0.10 + rnd() * 0.25) + ')';
        ctx.beginPath(); ctx.arc(sx, sy, 0.8 + rnd() * 0.9, 0, Math.PI * 2); ctx.fill();
      }

      var m = appMag(dist);
      // حجم النجمة على الشاشة: أكبر كل ما القدر أصغر (ألمع)
      var size = Math.max(2, Math.min(30, 30 - m * 2));
      var cx = w * 0.5, cy = h * 0.42;
      var grd = ctx.createRadialGradient(cx, cy, 1, cx, cy, size * 2.2);
      grd.addColorStop(0, 'rgba(255,255,255,0.95)');
      grd.addColorStop(0.4, 'rgba(180,215,255,0.55)');
      grd.addColorStop(1, 'rgba(120,170,255,0)');
      ctx.fillStyle = grd;
      ctx.beginPath(); ctx.arc(cx, cy, size * 2.2, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.beginPath(); ctx.arc(cx, cy, size * 0.45, 0, Math.PI * 2); ctx.fill();

      ctx.font = '600 11px "Noto Kufi Arabic",system-ui,sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = 'rgba(200,215,235,0.9)';
      ctx.fillText(api.t('القدر الظاهري ', 'apparent ') + m.toFixed(1), cx, cy + size * 2.2 + 24);

      // مقياس القدر على اليمين
      var bx = w * 0.90, byT = h * 0.14, byB = h * 0.78;
      ctx.strokeStyle = 'rgba(120,160,200,0.4)';
      ctx.beginPath(); ctx.moveTo(bx, byT); ctx.lineTo(bx, byB); ctx.stroke();
      ctx.font = '600 9.5px "Noto Kufi Arabic",system-ui,sans-serif';
      for (var k = -2; k <= 12; k += 2) {
        var ky = byT + ((k + 2) / 14) * (byB - byT);
        ctx.strokeStyle = 'rgba(120,160,200,0.4)';
        ctx.beginPath(); ctx.moveTo(bx - 4, ky); ctx.lineTo(bx + 4, ky); ctx.stroke();
        ctx.fillStyle = 'rgba(150,175,205,0.7)';
        ctx.textAlign = 'right';
        ctx.fillText(String(k), bx - 8, ky + 3);
      }
      // علامة القدر الحالي
      var my = byT + ((Math.max(-2, Math.min(12, m)) + 2) / 14) * (byB - byT);
      ctx.fillStyle = '#37d6c2';
      ctx.beginPath(); ctx.arc(bx, my, 5, 0, Math.PI * 2); ctx.fill();

      ctx.textAlign = 'left';
      ctx.fillStyle = 'rgba(160,185,215,0.7)';
      ctx.fillText(api.t('القدر المطلق M = ' + Mabs.toFixed(1), 'absolute M = ' + Mabs.toFixed(1)), w * 0.06, h * 0.93);

      mM.set(m.toFixed(2));
      mPx.set((1000 / dist).toFixed(1));
      mLy.set((dist * 3.2616).toFixed(1));
    }

    api.setTakeaway(api.t(
      '<b>الخلاصة:</b> القدر الظاهري بيخلط بين لمعان النجم وبعده. القدر المطلق بيفصل اللمعان الحقيقي — والفرق بينهم هو المسافة.',
      '<b>Takeaway:</b> Apparent magnitude mixes a star\u2019s true brightness with its distance. Absolute magnitude strips the distance away, and the gap between the two is the distance itself.'));

    api.anim(function () { draw(); });
    draw();
  }
});
