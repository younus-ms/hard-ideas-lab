LAB.define({
  id: 'cardiac', num: 48,
  category: 'biology',
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M12 20s-7-4.5-7-9a4 4 0 0 1 7-2.6A4 4 0 0 1 19 11c0 4.5-7 9-7 9z"/></svg>',
  title: { ar: 'نتاج القلب = نبضات × حجم الضربة', en: 'Cardiac output = beats × stroke volume' },
  subtitle: { ar: 'الدورة الدموية', en: 'Circulation' },
  card: { ar: 'النتاج القلبي = معدل النبض × حجم الضربة. راحة: 70 × 70 مل ≈ 4.9 لتر/دقيقة — كل الدم تقريبًا كل دقيقة.', en: 'Cardiac output = heart rate × stroke volume. At rest, 70 × 70 mL ≈ 4.9 L/min, roughly all your blood every minute.' },
  fact: {
    ar: 'النتاج القلبي CO = HR × SV. في الراحة: 60–80 نبضة و60–80 مل = 4.9–6.4 لتر/دقيقة، والجسم فيه حوالي 5 لتر دم. أثناء المجهود الشديد: 180 نبضة × 130 مل = 23 لتر/دقيقة عند الرياضي. الدورة القلبية: الانقباض (systole) حوالي 0.3 ثانية والانبساط 0.5 ثانية عند 70 نبضة؛ عند 180 النبضة، الانبساط بيقصر أكتر من الانقباض — وده اللي بيحدد أقصى معدل ممكن.',
    en: 'Cardiac output is CO = HR × SV. At rest 60–80 beats and 60–80 mL give 4.9–6.4 L/min against about 5 L of blood. At hard effort 180 beats × 130 mL reaches 23 L/min in an athlete. The cardiac cycle has about 0.3 s of systole and 0.5 s of diastole at 70 bpm; at 180 bpm diastole shortens far more than systole, which is what caps the maximum rate.'
  },
  tryThis: {
    ar: '<b>جرّب:</b> خلّي النبض 180 والحجم 130 مل — 23 لتر في الدقيقة، خمسة أضعاف الراحة.',
    en: '<b>Try this:</b> set 180 bpm and 130 mL: 23 L/min, five times resting output.'
  },
  schematic: true,
  source: { label: 'Cardiac output — CO = HR × SV; cycle timing at rest and during exercise', url: 'https://en.wikipedia.org/wiki/Cardiac_output' },

  init: function (api) {
    var st = api.stage({ ratio: 0.46 });
    var hr = 70, sv = 70, t = 0;

    var mCO = api.metric({ label: { ar: 'النتاج القلبي', en: 'Cardiac output' }, unit: 'L/min' });
    var mCy = api.metric({ label: { ar: 'طول الدورة', en: 'Cycle length' }, unit: 's' });
    var mSy = api.metric({ label: { ar: 'زمن الانقباض', en: 'Systole' }, unit: 's' });

    api.ui.slider(api.panel, {
      label: { ar: 'معدل النبض', en: 'Heart rate' }, min: 40, max: 200, step: 1, value: hr,
      format: function (v) { return v + ' /دقيقة'; }, oninput: function (v) { hr = v; draw(); }
    });
    api.ui.slider(api.panel, {
      label: { ar: 'حجم الضربة', en: 'Stroke volume' }, min: 40, max: 200, step: 5, value: sv,
      format: function (v) { return v + ' mL'; }, oninput: function (v) { sv = v; draw(); }
    });

    // زمن الانقباض شبه ثابت (~0.3 ثانية) عشان كده بياخد نسبة أكبر من الدورة عند النبض العالي
    function cycleLen() { return 60 / hr; }
    function systole() { return Math.min(0.32, cycleLen() * 0.45); }

    function draw() {
      var ctx = st.ctx, w = st.w, h = st.h;
      ctx.clearRect(0, 0, w, h);
      var bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, '#050a14'); bg.addColorStop(1, '#03060c');
      ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);

      var cy = h * 0.34, cx = w * 0.22;
      var beat = (t % cycleLen()) / cycleLen();
      var squeeze = beat < systole() / cycleLen() ? 1 - 0.18 * Math.sin(beat / (systole() / cycleLen()) * Math.PI) : 1;

      // قلب مبسّط
      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(squeeze, squeeze);
      ctx.beginPath();
      ctx.moveTo(0, 46);
      ctx.bezierCurveTo(-56, 4, -34, -44, 0, -18);
      ctx.bezierCurveTo(34, -44, 56, 4, 0, 46);
      ctx.fillStyle = 'rgba(239,100,114,0.85)';
      ctx.fill();
      ctx.restore();

      // شريط الدورة
      var bx = w * 0.46, by = h * 0.22, bw = w * 0.46, bh = 26;
      var sysFrac = systole() / cycleLen();
      ctx.fillStyle = 'rgba(239,100,114,0.55)';
      ctx.fillRect(bx, by, bw * sysFrac, bh);
      ctx.fillStyle = 'rgba(55,214,194,0.35)';
      ctx.fillRect(bx + bw * sysFrac, by, bw * (1 - sysFrac), bh);
      ctx.strokeStyle = 'rgba(255,255,255,0.2)';
      ctx.strokeRect(bx, by, bw, bh);
      // مؤشر
      ctx.fillStyle = '#eaf1fa';
      ctx.fillRect(bx + bw * beat - 1, by - 5, 2.5, bh + 10);

      ctx.font = '600 10.5px "Noto Kufi Arabic",system-ui,sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = 'rgba(239,140,150,0.95)';
      ctx.fillText(api.t('انقباض', 'systole'), bx + bw * sysFrac / 2, by + bh + 16);
      ctx.fillStyle = 'rgba(120,220,205,0.95)';
      ctx.fillText(api.t('انبساط', 'diastole'), bx + bw * (sysFrac + (1 - sysFrac) / 2), by + bh + 16);

      // حجم الدم في الدقيقة
      var co = hr * sv / 1000;
      ctx.textAlign = 'left';
      ctx.fillStyle = 'rgba(160,185,215,0.85)';
      ctx.font = '600 11px "Noto Kufi Arabic",system-ui,sans-serif';
      ctx.fillText(api.t('النتاج = ' + hr + ' × ' + sv + ' مل', 'output = ' + hr + ' × ' + sv + ' mL'), bx, by - 14);

      // أعمدة مقارنة
      var rows = [
        { l: api.t('راحة (5 لتر)', 'rest (5 L)'), v: 5 },
        { l: api.t('مجهود (20 لتر)', 'hard effort (20 L)'), v: 20 },
        { l: api.t('الحالي', 'current'), v: co }
      ];
      rows.forEach(function (row, i) {
        var y = h * 0.56 + i * 34;
        ctx.fillStyle = 'rgba(255,255,255,0.06)';
        ctx.fillRect(bx, y, bw, 12);
        ctx.fillStyle = i === 2 ? '#37d6c2' : 'rgba(120,160,200,0.45)';
        ctx.fillRect(bx, y, bw * Math.min(1, row.v / 25), 12);
        ctx.fillStyle = 'rgba(180,200,225,0.9)';
        ctx.font = '600 10.5px "Noto Kufi Arabic",system-ui,sans-serif';
        ctx.textAlign = 'left';
        ctx.fillText(row.l + '  ' + row.v.toFixed(1), bx, y + 28);
      });

      mCO.set(co.toFixed(1));
      mCy.set(cycleLen().toFixed(2));
      mSy.set(systole().toFixed(2));
    }

    api.setTakeaway(api.t(
      '<b>الخلاصة:</b> النتاج بيزيد بالطريقتين: نبض أسرع أو ضربة أكبر. لكن عند النبضات العالية الانبساط (وقت امتلاء القلب) بيقصر، فالحجم بيمتنع إنه يزيد أكتر — ده سقف الجسم.',
      '<b>Takeaway:</b> Output rises two ways: faster beats or bigger strokes. At high rates the filling phase shortens, so stroke volume cannot keep growing: that is the body’s ceiling.'));

    api.anim(function (dt) { t += dt; draw(); });
    draw();
  }
});
