LAB.define({
  id: 'moon', num: 62,
  category: 'earth',
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M15 3a9 9 0 1 0 6 15A9 9 0 0 1 15 3z"/></svg>',
  title: { ar: 'أطوار القمر والمد: شهر واحد، دورتان', en: 'Moon phases and tides: one month, two cycles' },
  subtitle: { ar: 'أطوار القمر والمد', en: 'Moon phases and tides' },
  card: { ar: 'القمر بيلف حول الأرض كل 29.5 يوم، واللي بيوصلنا من ضوءه بيتغير مع موقعه. والمد والجزر بيبقى أقوى لما الشمس والقمر على خط واحد.', en: 'The Moon laps Earth every 29.5 days and the lit face we see changes with its position. Tides run highest when Sun and Moon line up.' },
  fact: {
    ar: 'الشهر القمري (من محاق لمحاق) = 29.53 يوم، ودورة القمر حول الأرض بالنسبة للنجوم = 27.32 يوم — الفرق لأن الأرض نفسها بتتحرك في مدارها. نسبة الإضاءة = (1 − cos(2π·t/29.53))/2. المد والجزر أساسًا من القمر (قوة المد ∝ 1/r³): المد الربيعي (spring tide) لما الشمس والقمر والمد المتحدوا (محاق وبدر) وبيبقى أعلى بحوالي 20%، والمد المحاقي (neap) في التربيع وبيبقى أقل بحوالي 20%. المد والجزر بيحصلوا مرتين في اليوم تقريبًا لأن المد بيتبع القمر في دورانه اليومي، وبيرجعوا متأخرين حوالي 50 دقيقة كل يوم.',
    en: 'The lunar month from new moon to new moon is 29.53 days; the Moon\u2019s sidereal orbit is 27.32 days. The difference comes from Earth moving along its own orbit. Illuminated fraction is (1 − cos(2π·t/29.53))/2. Tides are mostly lunar, and tidal force falls as 1/r³: spring tides at new and full moon run about 20% higher, neap tides at the quarters about 20% lower. Two high tides a day follow the Moon around, arriving about 50 minutes later each day.'
  },
  tryThis: {
    ar: '<b>جرّب:</b> حرّك اليوم من محاق (0) لبدر (14.8) وشوف نسبة الإضاءة بترتفع، والمد بيبقى ربيعي عند الطرفين ومحاقي عند 7 و22.',
    en: '<b>Try this:</b> slide from new moon (0) to full (14.8) and watch the lit fraction climb, with spring tides at both ends and neaps at days 7 and 22.'
  },
  schematic: true,
  source: { label: 'Lunar phase — 29.53-day synodic month; spring and neap tides', url: 'https://en.wikipedia.org/wiki/Lunar_phase' },

  init: function (api) {
    var st = api.stage({ ratio: 0.5 });
    var t = 11; // اليوم في الشهر القمري (11 ≈ أحدب متزايد)
    var PERIOD = 29.53;

    var mLit = api.metric({ label: { ar: 'نسبة الإضاءة', en: 'Illuminated' }, unit: '%' });
    var mName = api.metric({ label: { ar: 'الطور', en: 'Phase' } });
    var mTide = api.metric({ label: { ar: 'المد', en: 'Tide' }, unit: '%' });

    api.ui.slider(api.panel, {
      label: { ar: 'اليوم في الشهر القمري', en: 'Day of lunar month' }, min: 0, max: 29.5, step: 0.1, value: t,
      format: function (v) { return v.toFixed(1); }, oninput: function (v) { t = v; draw(); }
    });

    // اسم الطور حسب اليوم
    function phaseName(f) {
      if (f < 0.03 || f > 0.97) return api.t('محاق', 'new moon');
      if (f < 0.22) return api.t('هلال متزايد', 'waxing crescent');
      if (f < 0.28) return api.t('تربيع أول', 'first quarter');
      if (f < 0.47) return api.t('أحدب متزايد', 'waxing gibbous');
      if (f < 0.53) return api.t('بدر', 'full moon');
      if (f < 0.72) return api.t('أحدب متناقص', 'waning gibbous');
      if (f < 0.78) return api.t('تربيع أخير', 'last quarter');
      return api.t('هلال متناقص', 'waning crescent');
    }

    function draw() {
      var ctx = st.ctx, w = st.w, h = st.h;
      ctx.clearRect(0, 0, w, h);
      var bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, '#050a14'); bg.addColorStop(1, '#03060c');
      ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);

      var f = (t / PERIOD) % 1;
      var cx = w * 0.5, cy = h * 0.40, R = Math.min(w * 0.13, h * 0.30);

      // قرص القمر: نرسم قرص مظلم ثم الجزء المضيء بقوس بيضاوي
      ctx.fillStyle = 'rgba(120,140,165,0.22)';
      ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.fill();

      // نسبة الإضاءة: (1 − cos(2π f))/2
      var lit = (1 - Math.cos(2 * Math.PI * f)) / 2;
      // الحد الفاصل بين النور والظل: نصف قطر أفقي = R·cos(2πf) (موجب = متزايد)
      var term = Math.cos(2 * Math.PI * f);
      ctx.save();
      ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.clip();
      ctx.fillStyle = '#e8eef7';
      // النصف المضيء: يمين لو متزايد، شمال لو متناقص
      var dir = (f < 0.5) ? 1 : -1;
      ctx.beginPath();
      ctx.ellipse(cx, cy, Math.abs(R * term), R, 0, 0, Math.PI * 2);
      ctx.fill();
      // النصف المضيء الكامل على الجانب المضيء
      ctx.beginPath();
      ctx.rect(dir > 0 ? cx : cx - R, cy - R, R, R * 2);
      ctx.fill();
      // نطرح الجزء اللي المفروض يبقى ظل (لو term موجب نطرح بيضاوي داكن)
      ctx.globalCompositeOperation = 'destination-out';
      if (term > 0) {
        ctx.beginPath();
        ctx.ellipse(cx, cy, R * term, R, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalCompositeOperation = 'source-over';
      ctx.restore();

      ctx.strokeStyle = 'rgba(200,215,235,0.5)';
      ctx.lineWidth = 1;
      ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.stroke();

      // شريط المد والجزر: 100% عند المحاق/البدر، 80% عند التربيع
      var tide = 100 - 20 * Math.abs(Math.cos(2 * Math.PI * f));
      var bx0 = w * 0.12, bx1 = w * 0.88, by = h * 0.78, bh = h * 0.10;
      ctx.fillStyle = 'rgba(120,150,185,0.15)';
      ctx.fillRect(bx0, by, bx1 - bx0, bh);
      ctx.fillStyle = tide > 95 ? 'rgba(247,178,63,0.75)' : 'rgba(55,214,194,0.55)';
      ctx.fillRect(bx0, by, (bx1 - bx0) * (tide - 70) / 40, bh);
      ctx.strokeStyle = 'rgba(150,175,205,0.5)';
      ctx.strokeRect(bx0, by, bx1 - bx0, bh);

      ctx.font = '600 10.5px "Noto Kufi Arabic",system-ui,sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = 'rgba(200,215,235,0.9)';
      ctx.fillText(phaseName(f), cx, cy + R + 22);
      ctx.fillStyle = 'rgba(160,185,215,0.75)';
      ctx.fillText(api.t('مد ربيعي (شمس + قمر على خط واحد)', 'spring tide (Sun and Moon in line)'), w * 0.5, by - 8);

      mLit.set((lit * 100).toFixed(0));
      mName.set(phaseName(f));
      mTide.set(tide.toFixed(0));
    }

    api.setTakeaway(api.t(
      '<b>الخلاصة:</b> الطور بيعتمد على موقع القمر بالنسبة للشمس، والمد بيعتمد على الاصطفاف — عشان كده البدر والمحاق هما وقت أعلى مد.',
      '<b>Takeaway:</b> The phase depends on the Moon\u2019s angle to the Sun and the tide on their alignment, which is why full and new moon bring the highest tides.'));

    api.anim(function () { draw(); });
    draw();
  }
});
