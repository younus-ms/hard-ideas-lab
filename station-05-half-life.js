LAB.define({
  // المحطة 5 — التحلّل الأُسّي ونصف العمر (Exponential decay)
  // الفكرة: الحدس يتوقع خطًا مستقيمًا، والحقيقة منحنى: كل نصف عمر يأخذ نصف المتبقي.
  // التفاعل: شريط الزمن بأنصاف العمر + سؤال توقّع قبل الكشف.
  // الرسم: 200 ذرة تختفي كل واحدة بوقتها العشوائي، ومنحنى N = N₀·2^(−t/t½).
  id: 'half-life', num: 5,
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M3 19h18"/><path d="M3 19C7 19 9 5 21 5"/><path d="M9 19v-4M14 19v-7" opacity=".5"/></svg>',
  title: { ar: 'التحلّل الأُسّي: الحدس بيغلط هنا', en: 'Exponential decay: where intuition fails' },
  subtitle: { ar: 'نصف العمر', en: 'Half-life' },
  card: { ar: 'بعد كل نصف عمر بيفضل نص اللي فاضل، مش نص الأصل — بعد 5 أنصاف عمر يفضل 3% بس.', en: 'Each half-life leaves half of what is left, not half of the original: after five half-lives only 3% remains.' },
  fact: {
    ar: 'التحلّل عشوائي لكل ذرة، لكن على مجموعة كبيرة النتيجة منتظمة: بعد زمن t يفضل N = N₀ × 2^(−t/t½). بعد نصف عمر: 50%، بعد اتنين: 25%، بعد خمسة: 3.1%، وبعد عشرة: أقل من 0.1%. الناس بتتوقع خط مستقيم، والحقيقة منحنى بيسطّح — عشان كده التأريخ بالكربون-14 (نصف عمره 5,730 سنة) بيشتغل على مدى آلاف السنين مش ملايين.',
    en: 'Each atom decays at random, but across a large sample the total is regular: after time t, N = N₀ × 2^(−t/t½). One half-life leaves 50%, two leave 25%, five leave 3.1%, ten leave under 0.1%. People expect a straight line; the truth is a curve that flattens, which is why carbon-14 dating (half-life 5,730 years) works over thousands of years, not millions.'
  },
  tryThis: {
    ar: '<b>جرّب:</b> جاوب سؤال التوقّع الأول قبل ما تحرّك الشريط، وبعدين اسحب لـ 5 أنصاف عمر وشوف الفرق بين حدسك والرقم.',
    en: '<b>Try this:</b> answer the prediction before touching the slider, then drag to five half-lives and compare your guess with the number.'
  },
  schematic: true,
  source: { label: 'Encyclopaedia Britannica — half-life', url: 'https://www.britannica.com/science/half-life-radioactivity' },

  init: function (api) {
    var st = api.stage({ ratio: 0.54 });
    var N0 = 200;
    var t = 0;
    var HALF_C14 = 5730;
    // توليد أعمار الذرات: لكل ذرة وقت تحلّل عشوائي T = −ln(U)/ln2 (بوحدات نصف العمر)،
    // حيث U موزّع منتظم على (0,1]. هذا يعطي بالضبط احتمال بقاء 2^(−t) عند الزمن t،
    // أي أن النقاط تختفي كما تختفي الذرات الحقيقية: فرديًا وعشوائيًا، لا بمنحنى مرسوم.
    var atoms = [];
    for (var i = 0; i < N0; i++) {
      var u = Math.max(1e-6, Math.random());
      atoms.push(-Math.log(u) / Math.LN2);
    }

    var mT = api.metric({ label: { ar: 'أنصاف العمر', en: 'Half-lives' } });
    var mLeft = api.metric({ label: { ar: 'الباقي', en: 'Remaining' } });
    var mCount = api.metric({ label: { ar: 'من 200 ذرة', en: 'Of 200 atoms' } });
    var mC14 = api.metric({ label: { ar: 'لو كان كربون-14', en: 'If it were carbon-14' }, unit: 'yr' });

    // سؤال التوقّع (predict-then-reveal): يُسأل الطالب عن نسبة الباقي بعد 5 أنصاف عمر
    // قبل أن يحرّك الشريط. الهدف تعليمي: كشف التوقع الخطأ (50% أو 25%) مقابل 3.1% الصحيحة.
    var predictBox = document.createElement('div');
    predictBox.className = 'ctl';
    predictBox.innerHTML = '<div class="ctl-head"><span class="ctl-label">' + api.t(
      'توقّع الأول: بعد 5 أنصاف عمر يفضل كام؟', 'Predict first: after 5 half-lives, how much is left?') + '</span></div>';
    var seg = document.createElement('div');
    seg.className = 'seg';
    var opts = [
      { v: 50, label: '50%' }, { v: 25, label: '25%' }, { v: 12.5, label: '12.5%' }, { v: 3.1, label: '3.1%' }
    ];
    var feedback = document.createElement('div');
    feedback.className = 'hint';
    feedback.style.marginTop = '10px';
    feedback.innerHTML = api.t('اختار رقم، وبعدها حرّك الشريط للتحقق.', 'Pick a number, then move the slider to check.');
    opts.forEach(function (o) {
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'seg-btn'; b.textContent = o.label;
      b.addEventListener('click', function () {
        seg.querySelectorAll('.seg-btn').forEach(function (x) { x.classList.remove('on'); });
        b.classList.add('on');
        var ok = (o.v === 3.1);
        feedback.innerHTML = ok
          ? api.t('<b style="color:#5bd97a">صح.</b> بعد 5 أنصاف عمر يفضل 1/32 = 3.1% بالظبط.', '<b style="color:#5bd97a">Correct.</b> Five half-lives leave exactly 1/32 = 3.1%.')
          : api.t('<b style="color:#f7b23f">مش دقيق.</b> الإجابة 3.1%: 1/2 خمس مرات = 1/32. اسحب الشريط وشوف.', '<b style="color:#f7b23f">Not quite.</b> The answer is 3.1%: halving five times gives 1/32. Drag the slider to see it.');
      });
      seg.appendChild(b);
    });
    predictBox.appendChild(seg);
    predictBox.appendChild(feedback);
    api.panel.appendChild(predictBox);

    api.ui.slider(api.panel, {
      label: { ar: 'الزمن (بوحدات نصف العمر)', en: 'Time (in half-lives)' }, min: 0, max: 8, step: 0.05, value: 0,
      format: function (v) { return v.toFixed(2) + ' × t½'; },
      oninput: function (v) { t = v; draw(); }
    });

    // الرسم: شبكة 20×10 ذرات (كل نقطة ذرة واحدة)، ومنحنى النقص النظري مع خطوط
    // عند كل نصف عمر، ونسبة الباقي مكتوبة فوق مؤشر الزمن.
    function draw() {
      var ctx = st.ctx, w = st.w, h = st.h;
      ctx.clearRect(0, 0, w, h);
      var bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, '#050a14'); bg.addColorStop(1, '#03060c');
      ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);

      var cols = 20, rows = 10;
      var gx = w * 0.06, gy = h * 0.14;
      var cellW = (w * 0.42) / cols, cellH = (h * 0.62) / rows;
      for (var i = 0; i < N0; i++) {
        var c = i % cols, r = Math.floor(i / cols);
        var x = gx + c * cellW + cellW / 2;
        var y = gy + r * cellH + cellH / 2;
        var live = atoms[i] > t;
        ctx.beginPath();
        ctx.arc(x, y, Math.min(cellW, cellH) * 0.30, 0, Math.PI * 2);
        ctx.fillStyle = live ? 'rgba(55,214,194,0.95)' : 'rgba(120,140,165,0.16)';
        ctx.fill();
      }

      var chX = w * 0.56, chY = h * 0.18, chW = w * 0.38, chH = h * 0.58;
      ctx.strokeStyle = 'rgba(120,155,195,0.32)';
      ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(chX, chY); ctx.lineTo(chX, chY + chH); ctx.lineTo(chX + chW, chY + chH); ctx.stroke();
      ctx.font = '500 10px "Noto Kufi Arabic",system-ui,sans-serif';
      ctx.fillStyle = 'rgba(140,165,195,0.8)';
      ctx.textAlign = 'left';
      ctx.fillText(api.t('أنصاف العمر', 'half-lives'), chX + chW - 58, chY + chH + 24);
      ctx.fillText('100%', chX - 36, chY + 4);
      ctx.fillText('0%', chX - 22, chY + chH);

      function px(v) { return chX + (v / 8) * chW; }
      function py(v) { return chY + chH - v * chH; }

      ctx.beginPath();
      for (var tt = 0; tt <= 8; tt += 0.1) {
        var val = Math.pow(2, -tt);
        if (tt === 0) ctx.moveTo(px(tt), py(val)); else ctx.lineTo(px(tt), py(val));
      }
      ctx.strokeStyle = 'rgba(247,178,63,0.9)'; ctx.lineWidth = 1.8; ctx.stroke();

      for (var k = 1; k <= 8; k++) {
        ctx.setLineDash([2, 4]);
        ctx.strokeStyle = 'rgba(120,155,195,0.25)';
        ctx.beginPath(); ctx.moveTo(px(k), chY); ctx.lineTo(px(k), chY + chH); ctx.stroke();
        ctx.setLineDash([]);
      }

      ctx.fillStyle = 'rgba(234,241,250,0.9)';
      ctx.beginPath(); ctx.arc(px(t), py(Math.pow(2, -t)), 3.6, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(234,241,250,0.45)';
      ctx.beginPath(); ctx.moveTo(px(t), chY); ctx.lineTo(px(t), chY + chH); ctx.stroke();

      var frac = Math.pow(2, -t);
      ctx.textAlign = 'center';
      ctx.font = '700 13px "Noto Kufi Arabic",system-ui,sans-serif';
      ctx.fillStyle = '#f7b23f';
      ctx.fillText((frac * 100).toFixed(frac < 0.1 ? 2 : 1) + '%', px(t), py(frac) - 12);

      mT.set(t.toFixed(2));
      mLeft.set((frac * 100).toFixed(1), '%');
      mCount.set(String(Math.round(frac * N0)));
      mC14.set(api.fmt(Math.round(t * HALF_C14)));
    }

    api.setTakeaway(api.t(
      '<b>الخلاصة:</b> النقص مش خط مستقيم: كل نصف عمر بياخد نص اللي فاضل. عشان كده بعد 5 أنصاف عمر يفضل 3.1% مش 50% ولا صفر.',
      '<b>Takeaway:</b> The fall is not a straight line: every half-life takes half of what is left. Five half-lives leave 3.1%, not 50% and not zero.'));

    api.anim(function (dt) { draw(); });
    draw();
  }
});
