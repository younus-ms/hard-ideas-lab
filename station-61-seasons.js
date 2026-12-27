LAB.define({
  id: 'seasons', num: 61,
  category: 'earth',
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><circle cx="12" cy="12" r="5"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5L19 19M19 5l-1.5 1.5M6.5 17.5L5 19"/></svg>',
  title: { ar: 'الفصول مش من المسافة: من ميل محور الأرض', en: 'Seasons come from the tilt, not the distance' },
  subtitle: { ar: 'الفصول وميل المحور', en: 'Seasons and axial tilt' },
  card: { ar: 'الأرض مائلة 23.44°. الميل هو اللي بيغيّر ارتفاع الشمس وطول النهار — عشان كده الصيف والشتاء بيحصلوا في نفس الوقت في نصفين مختلفين.', en: 'Earth leans 23.44°. That tilt changes the Sun\u2019s height and the day\u2019s length, which is why summer and winter happen at the same time in opposite hemispheres.' },
  fact: {
    ar: 'ميل محور الأرض ε = 23.44°. ميل الشمس (declination) δ = asin(sin ε · sin λ)، حيث λ موقع الأرض في مدارها. ارتفاع الشمس وقت الظهر = 90° − |خط العرض − δ|. طول النهار من زاوية الساعة: cos H = −tan φ · tan δ، وطول النهار = 2H/15 ساعة. القاهرة على خط عرض 30.05° شمالًا: ارتفاع الشمس في الظهر 83.4° في يونيو و36.5° في ديسمبر، والنهار 14 ساعة في يونيو و10 ساعات في ديسمبر. الأرض أقرب للشمس في يناير (147 مليون كم) وأبعد في يوليو (152 مليون كم) — أي عكس ما يتوقعه الناس في نصف الكرة الشمالي. الميل هو السبب، مش المسافة.',
    en: 'Earth\u2019s obliquity is 23.44°. Solar declination is δ = asin(sin ε · sin λ) with λ the planet\u2019s position in orbit. Noon solar elevation is 90° − |latitude − δ|, and day length comes from the hour angle: cos H = −tan φ · tan δ, with the day lasting 2H/15 hours. Cairo at 30.05° N gets 83.4° at noon in June and 36.5° in December, with a 14-hour day in June and 10 hours in December. Earth is closest to the Sun in January (147 million km) and farthest in July (152 million km), the opposite of what northern-hemisphere intuition expects. The tilt is the cause, not the distance.'
  },
  tryThis: {
    ar: '<b>جرّب:</b> خلّي الميل صفر — الشمس بتبقى 12 ساعة نهار طول السنة، ومفيش فصول خالص.',
    en: '<b>Try this:</b> set the tilt to zero. Every day is 12 hours long and the seasons disappear.'
  },
  schematic: true,
  source: { label: 'Solar declination and day length — cos H = −tan φ tan δ', url: 'https://en.wikipedia.org/wiki/Declination_of_the_Sun' },

  init: function (api) {
    var st = api.stage({ ratio: 0.5 });
    var tilt = 23.44, lat = 30.05, day = 172; // يوم 172 ≈ الانقلاب الصيفي

    var mNoon = api.metric({ label: { ar: 'ارتفاع الشمس ظهرًا', en: 'Noon elevation' }, unit: '°' });
    var mDay = api.metric({ label: { ar: 'طول النهار', en: 'Day length' }, unit: 'ساعة' });
    var mDec = api.metric({ label: { ar: 'ميل الشمس δ', en: 'Declination δ' }, unit: '°' });

    api.ui.slider(api.panel, {
      label: { ar: 'ميل المحور ε', en: 'Axial tilt ε' }, min: 0, max: 45, step: 0.5, value: tilt,
      format: function (v) { return v.toFixed(1) + '°'; }, oninput: function (v) { tilt = v; draw(); }
    });
    api.ui.slider(api.panel, {
      label: { ar: 'خط العرض φ', en: 'Latitude φ' }, min: -66, max: 66, step: 1, value: lat,
      format: function (v) { return Math.abs(v) + '° ' + (v >= 0 ? 'ش' : 'ج'); }, oninput: function (v) { lat = v; draw(); }
    });
    // اليوم في السنة: 1..365 (172 = انقلاب يونيو، 355 = انقلاب ديسمبر)
    api.ui.slider(api.panel, {
      label: { ar: 'اليوم في السنة', en: 'Day of year' }, min: 1, max: 365, step: 1, value: day,
      format: function (v) { return String(v); }, oninput: function (v) { day = v; draw(); }
    });

    var D2R = Math.PI / 180, R2D = 180 / Math.PI;
    // ميل الشمس: λ = 360·(اليوم − 80)/365 (يبدأ من الاعتدال الربيعي تقريبًا)
    function decl() {
      var lam = 2 * Math.PI * (day - 80) / 365;
      return Math.asin(Math.sin(tilt * D2R) * Math.sin(lam)) * R2D;
    }
    // طول النهار بالساعات من cos H = −tan φ tan δ
    function dayLength(d) {
      var cosH = -Math.tan(lat * D2R) * Math.tan(d * D2R);
      if (cosH <= -1) return 24;   // شمس منتصف الليل
      if (cosH >= 1) return 0;     // ليل قطبي
      return 2 * Math.acos(cosH) * R2D / 15;
    }

    function draw() {
      var ctx = st.ctx, w = st.w, h = st.h;
      ctx.clearRect(0, 0, w, h);
      var bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, '#050a14'); bg.addColorStop(1, '#03060c');
      ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);

      var d = decl();
      var noon = 90 - Math.abs(lat - d);

      // نصف الدائرة السماوية: القبة من الأفق (يمين) للسمت (شمال) للأفق (يسار)
      var cx = w * 0.5, cy = h * 0.82, R = Math.min(w * 0.42, h * 0.62);
      ctx.strokeStyle = 'rgba(120,160,200,0.35)';
      ctx.beginPath(); ctx.arc(cx, cy, R, Math.PI, 0); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(cx - R, cy); ctx.lineTo(cx + R, cy); ctx.stroke();

      // خطوط الارتفاع 30° و60°
      ctx.strokeStyle = 'rgba(120,160,200,0.16)';
      ctx.setLineDash([3, 5]);
      for (var e = 30; e <= 60; e += 30) {
        var rr = R * Math.cos(e * D2R), yy = cy - R * Math.sin(e * D2R);
        ctx.beginPath(); ctx.moveTo(cx - rr, yy); ctx.lineTo(cx + rr, yy); ctx.stroke();
      }
      ctx.setLineDash([]);

      // موضع الشمس عند الظهر على القبة
      var ang = Math.max(-90, Math.min(90, noon)) * D2R;
      // نرسم الشمس على القوس: x = cx + R·cos(الارتفاع)، y = cy − R·sin(الارتفاع)
      var ax = cx + R * Math.cos(ang);
      var ay = cy - R * Math.sin(ang);
      var grd = ctx.createRadialGradient(ax, ay, 2, ax, ay, 26);
      grd.addColorStop(0, 'rgba(247,178,63,0.95)');
      grd.addColorStop(1, 'rgba(247,178,63,0)');
      ctx.fillStyle = grd;
      ctx.beginPath(); ctx.arc(ax, ay, 26, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#f7b23f';
      ctx.beginPath(); ctx.arc(ax, ay, 6, 0, Math.PI * 2); ctx.fill();

      // شعاع من الشمس للأرض (مركز القبة)
      ctx.strokeStyle = 'rgba(247,178,63,0.45)';
      ctx.setLineDash([4, 4]);
      ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(cx, cy); ctx.stroke();
      ctx.setLineDash([]);

      // الأرض عند المركز + خط الأفق المائل بمقدار خط العرض
      ctx.fillStyle = '#37d6c2';
      ctx.beginPath(); ctx.arc(cx, cy, 7, 0, Math.PI * 2); ctx.fill();

      ctx.font = '600 10.5px "Noto Kufi Arabic",system-ui,sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#f7b23f';
      ctx.fillText(api.t('ارتفاع ' + noon.toFixed(1) + '°', 'elevation ' + noon.toFixed(1) + '°'), ax, ay - 14);
      ctx.fillStyle = 'rgba(150,175,205,0.8)';
      ctx.textAlign = 'left';
      ctx.fillText(api.t('الأفق', 'horizon'), cx + R - 30, cy + 16);
      ctx.fillStyle = 'rgba(160,185,215,0.75)';
      ctx.fillText(api.t('ظل الأرض', 'ground'), cx - R + 4, cy + 16);

      mNoon.set(noon.toFixed(1));
      mDay.set(dayLength(d).toFixed(1));
      mDec.set(d.toFixed(1));
    }

    api.setTakeaway(api.t(
      '<b>الخلاصة:</b> الفصول من ميل المحور: نفس المسافة تقريبًا، لكن زاوية سقوط الضوء وطول النهار بيتغيروا — والنصفين الشمالي والجنوبي دايماً متعاكسين.',
      '<b>Takeaway:</b> The seasons come from the tilt: the distance barely changes, but the angle of sunlight and the length of the day do, and the two hemispheres always run opposite.'));

    api.anim(function () { draw(); });
    draw();
  }
});
