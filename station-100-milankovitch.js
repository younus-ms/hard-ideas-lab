LAB.define({
  id: 'milankovitch', num: 100,
  category: 'earth',
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><ellipse cx="12" cy="12" rx="9" ry="5" transform="rotate(-20 12 12)"/><circle cx="12" cy="12" r="2.2"/><path d="M12 2.5v2M12 19.5v2" opacity=".5"/></svg>',
  title: { ar: 'إزاي ميل الأرض بيرسم العصور الجليدية', en: 'How the tilt of the Earth draws the ice ages' },
  subtitle: { ar: 'دورات ميلانكوفيتش', en: 'Milankovitch cycles' },
  card: { ar: 'ثلاث دورات بطيئة في مدار الأرض ومحورها بتجمّع وتفرّق كمية شمس الصيف اللي بتوصل لخط عرض 65° شمال — والرقم ده بيرتبط ببدء العصور الجليدية.', en: 'Three slow cycles in the Earth orbit and axis add up to raise and lower the summer sunlight reaching 65°N, and that number tracks the start of ice ages.' },
  fact: {
    ar: 'شكل المدار بيتموج بين دائري وأكثر بيضاوية كل 100 ألف سنة، وميل المحور بيتحرك بين 22.1° و24.5° كل 41 ألف سنة، والمحور نفسه بيرنّح (precession) كل 23 ألف سنة. مجموع التلاتة بيحدد إشعاع يوليو عند خط عرض 65° شمال — حوالى 480 واط/م² في المتوسط، وبيتحرك بين 400 و560 تقريبًا. لما الصيف هناك يبرد، الجليد اللي نزل في الشتا ما بيدوبش، فبيتراكم سنة ورا سنة. الدورات دي مش بتعمل العصور الجليدية لوحدها (لازم CO₂ وتيارات المحيط)، لكنها بتحدد التوقيت. الرسم هنا موديل تقريبي بثلاث موجات جيبية — الحساب الفلكي الحقيقي (حل لاسكار) بيستخدم معادلات المدار بدقة عالية.',
    en: 'The shape of the orbit swings between round and more elliptical every 100,000 years, the axis tilt moves between 22.1 and 24.5 degrees every 41,000 years, and the axis itself precesses every 23,000 years. Together they set the July insolation at 65°N: about 480 W/m² on average, moving roughly between 400 and 560. When that summer cools, the winter snow does not fully melt and ice builds up year after year. These cycles do not act alone (CO₂ and ocean currents are needed too), but they set the timing. The curve here is a schematic model built from three sine waves; the real astronomical solution (Laskar) uses precise orbital equations.'
  },
  tryThis: {
    ar: '<b>جرّب:</b> حرّك المؤشر على الـ 800 ألف سنة وشوف الأجزاء اللي تحت الخط الأحمر — كل مرة الإشعاع ينزل تحته، الصيف مش قادر يسيح جليد الشتا اللي قبله.',
    en: '<b>Try this:</b> drag the marker across the 800,000 years and watch the stretches below the red line: whenever insolation drops under it, that summer cannot melt the previous winter snow.'
  },
  schematic: true,
  source: { label: 'Milankovitch cycles — Wikipedia', url: 'https://en.wikipedia.org/wiki/Milankovitch_cycles' },

  init: function (api) {
    var st = api.stage({ ratio: 0.46 });
    var t = 21;          // السنة المختارة (بالآلاف السنين مضت)
    var MAXT = 800;      // مدى الرسم: 800 ألف سنة
    var THRESH = 470;    // تحت الرقم ده: صيف بارد → نمو جليد

    var mI = api.metric({ label: { ar: 'الإشعاع في يوليو (65° شمال)', en: 'July insolation (65°N)' }, unit: 'W/m²' });
    var mDelta = api.metric({ label: { ar: 'الفرق عن المتوسط', en: 'Gap from the average' }, unit: 'W/m²' });
    var mState = api.metric({ label: { ar: 'حالة المناخ', en: 'Climate state' } });

    api.ui.slider(api.panel, {
      label: { ar: 'السنة (ألف سنة مضت)', en: 'Year (thousand years ago)' }, min: 0, max: MAXT, step: 1, value: t,
      format: function (v) { return v + 'k'; }, oninput: function (v) { t = v; draw(); }
    });

    // موديل تقريبي: المتوسط 480 + ثلاث موجات بدورات 100k و41k و23k
    var BASE = 480;
    function insol(k) {
      return BASE
        + 40 * Math.sin(2 * Math.PI * k / 100 + 0.6)
        + 25 * Math.sin(2 * Math.PI * k / 41)
        + 15 * Math.sin(2 * Math.PI * k / 23);
    }

    function draw() {
      var ctx = st.ctx, w = st.w, h = st.h;
      ctx.clearRect(0, 0, w, h);
      var bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, '#050a14'); bg.addColorStop(1, '#03060c');
      ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);
      ctx.direction = 'ltr';

      var gx0 = w * 0.09, gx1 = w * 0.96, gy0 = h * 0.16, gy1 = h * 0.76;
      var LO = 395, HI = 565;
      function X(k) { return gx0 + (k / MAXT) * (gx1 - gx0); }
      function Y(v) { return gy1 - ((v - LO) / (HI - LO)) * (gy1 - gy0); }

      // منطقة تحت العتبة (احتمال نمو جليد)
      ctx.fillStyle = 'rgba(91,155,217,0.10)';
      ctx.fillRect(gx0, Y(THRESH), gx1 - gx0, gy1 - Y(THRESH));

      // المنحنى
      ctx.beginPath();
      for (var k = 0; k <= MAXT; k++) {
        var px = X(k), py = Y(insol(k));
        if (k === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.strokeStyle = '#37d6c2'; ctx.lineWidth = 1.8; ctx.stroke();

      // عتبة نمو الجليد
      ctx.setLineDash([5, 5]); ctx.strokeStyle = 'rgba(232,96,96,0.85)'; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(gx0, Y(THRESH)); ctx.lineTo(gx1, Y(THRESH)); ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = 'rgba(232,96,96,0.95)'; ctx.font = '600 10px "Noto Kufi Arabic",system-ui,sans-serif';
      ctx.textAlign = 'right';
      ctx.fillText(api.t('عتبة نمو الجليد ' + THRESH, 'ice-growth threshold ' + THRESH), gx1, Y(THRESH) - 6);

      // المؤشر
      var xm = X(t), ym = Y(insol(t));
      ctx.setLineDash([3, 4]); ctx.strokeStyle = 'rgba(230,240,255,0.45)'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(xm, gy0); ctx.lineTo(xm, gy1); ctx.stroke();
      ctx.setLineDash([]);
      ctx.beginPath(); ctx.arc(xm, ym, 5, 0, Math.PI * 2);
      ctx.fillStyle = '#f7b23f'; ctx.fill();
      ctx.strokeStyle = '#050a14'; ctx.lineWidth = 1.5; ctx.stroke();
      ctx.fillStyle = '#f7b23f'; ctx.font = '700 11px ui-monospace,monospace';
      var nearRight = xm > (gx0 + gx1) / 2;
      ctx.textAlign = nearRight ? 'right' : 'left';
      ctx.fillText(insol(t).toFixed(0) + ' W/m²', xm + (nearRight ? -9 : 9), ym - 10);

      // محاور
      ctx.font = '600 9.5px ui-monospace,monospace'; ctx.fillStyle = 'rgba(160,185,215,0.7)';
      for (var g = 0; g <= MAXT; g += 200) {
        ctx.fillText(String(g) + 'k', X(g), gy1 + 16);
      }
      ctx.textAlign = 'left';
      ctx.fillText('565', gx0 - 34, gy0 + 4);
      ctx.fillText('395', gx0 - 34, gy1 + 4);
      ctx.font = '600 10px "Noto Kufi Arabic",system-ui,sans-serif';
      ctx.textAlign = 'right';
      ctx.fillText(api.t('سنة مضت', 'years ago'), gx1, gy1 + 32);

      // مفتاح الدورات الثلاث
      ctx.textAlign = 'left'; ctx.font = '600 10px "Noto Kufi Arabic",system-ui,sans-serif';
      ctx.fillStyle = 'rgba(160,185,215,0.85)';
      ctx.fillText(api.t('الدورات: شكل المدار 100k · ميل المحور 41k · ترنّح المحور 23k',
                         'Cycles: orbit shape 100k · tilt 41k · precession 23k'), gx0, gy0 - 14);

      var val = insol(t);
      mI.set(val.toFixed(0));
      var dv = val - BASE;
      mDelta.set((dv >= 0 ? '+' : '') + dv.toFixed(0));
      mDelta.tone(dv >= 0 ? '#5bd97a' : '#f7b23f');
      var icy = val < THRESH;
      mState.set(icy ? api.t('صيف بارد: الجليد بيتراكم', 'cool summer: ice builds') : api.t('صيف دافي: الجليد بيسيح', 'warm summer: ice melts'));
      mState.tone(icy ? '#5b9bd9' : '#5bd97a');
    }

    api.setTakeaway(api.t(
      '<b>الخلاصة:</b> العصور الجليدية بتيجي في إيقاع فلكي — ثلاث دورات في المدار والمحور بتحدد كمية شمس الصيف عند 65° شمال، والرقم ده بيرسم خريطة الجليد.',
      '<b>Takeaway:</b> Ice ages keep an astronomical rhythm: three cycles of orbit and axis set the summer sunlight at 65°N, and that number maps the ice.'));

    api.anim(function () { draw(); });
    draw();
  }
});
