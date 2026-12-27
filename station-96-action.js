LAB.define({
  id: 'action', num: 96,
  category: 'biology',
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M2 16h5l2-9 3 15 3-11 2 5h5"/></svg>',
  title: { ar: 'النبضة العصبية: كل حاجة أو لا شيء', en: 'A nerve impulse: all or nothing' },
  subtitle: { ar: 'جهد الفعل', en: 'The action potential' },
  card: { ar: 'العصبون مش بيكبر النبضة مع شدة المنبه: لو المنبه عدّى العتبة بتبدأ نبضة كاملة بنفس الحجم، ولو ما عدّهاش مفيش حاجة.', en: 'A neuron does not scale its impulse with stimulus strength: cross the threshold and a full-size spike fires, stay below it and nothing happens.' },
  fact: {
    ar: 'جهد الراحة في العصبون حوالي −70 مللي فولت (الداخل سالب). لو منبه رفع الجهد لحد العتبة (حوالي −55، أي depolarization بـ 15 مللي فولت) قنوات الصوديوم بتتفتح، والصوديوم بيدخل فبيرفع الجهد لحد +30 مللي فولت في أقل من مللي ثانية. بعدها قنوات البوتاسيوم بتفتح فبيرجع الجهد لـ −90 (hyperpolarization) وبعدها يستقر عند −70. المهم: القمة ثابتة تقريبًا مهما زاد المنبه — الشفرة في تردد النبضات مش في حجمها. ومدة النبضة حوالي 1–2 مللي ثانية، وبعدها فترة مقاومة (refractory) بتمنع النبضة ترجع لورا.',
    en: 'A neuron rests near -70 mV with the inside negative. A stimulus that raises the voltage to the threshold, about -55 mV, opens sodium channels; sodium rushes in and drives the voltage to +30 mV in under a millisecond. Potassium channels then open, the voltage falls to -90 mV and settles back at -70. The key point: the peak is roughly fixed however strong the stimulus, so the code is in the firing rate, not the spike height. A spike lasts 1 to 2 ms and the refractory period after it stops the signal running backwards.'
  },
  tryThis: {
    ar: '<b>جرّب:</b> زوّد المنبه شوية بشوية لحد العتبة — تحت العتبة مفيش نبضة خالص، وفوقها النبضة بنفس الحجم بالظبط.',
    en: '<b>Try this:</b> raise the stimulus towards the threshold: below it there is no spike at all, above it the spike is exactly the same size.'
  },
  schematic: true,
  source: { label: 'Action potential — Wikipedia', url: 'https://en.wikipedia.org/wiki/Action_potential' },

  init: function (api) {
    var st = api.stage({ ratio: 0.46 });
    var stim = 20;                 // شدة المنبه بالمللي فولت (الافتراضي فوق العتبة)
    var THRESH = 15;               // العتبة: 15 مللي فولت فوق الراحة
    var REST = -70, PEAK = 30, HYPER = -90;
    var tMs = 0, running = false;

    var mPeak = api.metric({ label: { ar: 'قمة الجهد', en: 'Peak' }, unit: 'mV' });
    var mSize = api.metric({ label: { ar: 'سعة النبضة', en: 'Spike size' }, unit: 'mV' });
    var mVerdict = api.metric({ label: { ar: 'الحكم', en: 'Result' } });

    api.ui.slider(api.panel, {
      label: { ar: 'شدة المنبه (mV)', en: 'Stimulus (mV)' }, min: 0, max: 30, step: 1, value: stim,
      format: function (v) { return String(v); },
      oninput: function (v) { stim = v; tMs = 0; running = true; draw(); }
    });
    api.ui.button(api.panel, {
      label: { ar: 'أطلق النبضة', en: 'Fire' },
      onclick: function () { tMs = 0; running = true; }
    });

    // الجهد كدالة في الزمن (مللي ثانية). فوق العتبة: نبضة كاملة،
    // تحت العتبة: انحراف صغير بيخمد. الموديل مبسّط (مش هودجكن-هكسلي).
    function voltage(t) {
      if (stim < THRESH) return REST + stim * 0.25 * Math.exp(-t / 1.2);
      if (t < 0.35) return REST + (PEAK - REST) * (t / 0.35);
      if (t < 0.8) return PEAK - (PEAK - HYPER) * ((t - 0.35) / 0.45);
      if (t < 2.6) return HYPER + (REST - HYPER) * ((t - 0.8) / 1.8);
      return REST;
    }

    function draw() {
      var ctx = st.ctx, w = st.w, h = st.h;
      ctx.clearRect(0, 0, w, h);
      var bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, '#050a14'); bg.addColorStop(1, '#03060c');
      ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);

      var T = 6; // مدة العرض بالمللي ثانية
      var gx0 = w * 0.10, gx1 = w * 0.94, gyT = h * 0.14, gy0 = h * 0.80;
      function X(t) { return gx0 + (t / T) * (gx1 - gx0); }
      function Y(v) { return gy0 - ((v + 100) / 140) * (gy0 - gyT); } // من −100 لـ +40

      // خطوط مرجعية: الراحة والعتبة والصفر
      var refs = [[REST, 'rgba(120,160,200,0.35)', api.t('الراحة −70', 'rest -70')],
                  [REST + THRESH, 'rgba(247,178,63,0.45)', api.t('العتبة −55', 'threshold -55')]];
      refs.forEach(function (r) {
        ctx.setLineDash([4, 4]); ctx.strokeStyle = r[1]; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(gx0, Y(r[0])); ctx.lineTo(gx1, Y(r[0])); ctx.stroke();
        ctx.setLineDash([]);
        ctx.font = '600 9.5px "Noto Kufi Arabic",system-ui,sans-serif';
        ctx.fillStyle = r[1]; ctx.textAlign = 'left';
        ctx.fillText(r[2], gx0 + 4, Y(r[0]) - 4);
      });

      // المنحنى لحد اللحظة الحالية
      var upto = running ? Math.min(T, tMs) : T;
      ctx.beginPath();
      for (var i = 0; i <= 300; i++) {
        var t = (i / 300) * upto;
        var v = voltage(t);
        if (i === 0) ctx.moveTo(X(t), Y(v)); else ctx.lineTo(X(t), Y(v));
      }
      ctx.strokeStyle = stim >= THRESH ? '#ef6472' : '#37d6c2';
      ctx.lineWidth = 2.4; ctx.lineJoin = 'round'; ctx.stroke();

      // مؤشر اللحظة
      if (running && upto < T) {
        ctx.beginPath(); ctx.arc(X(upto), Y(voltage(upto)), 5, 0, Math.PI * 2);
        ctx.fillStyle = '#f7b23f'; ctx.fill();
      }

      ctx.font = '600 10.5px "Noto Kufi Arabic",system-ui,sans-serif';
      ctx.textAlign = 'left'; ctx.fillStyle = 'rgba(160,185,215,0.7)';
      ctx.fillText(api.t('الزمن (مللي ثانية): 0 ← ' + T, 'time in ms: 0 to ' + T), gx0 + 4, gy0 + 18);
      ctx.textAlign = 'right'; ctx.fillStyle = 'rgba(200,215,235,0.75)';
      ctx.fillText('+30', gx0 - 8, Y(PEAK) + 4); ctx.fillText('−90', gx0 - 8, Y(HYPER) + 4);

      var peakV = stim >= THRESH ? PEAK : REST + stim * 0.25;
      mPeak.set(String(Math.round(peakV)));
      mSize.set(String(Math.round(peakV - REST)));
      mVerdict.set(stim >= THRESH ? api.t('نبضة كاملة', 'full spike') : api.t('تحت العتبة', 'below threshold'));
      mVerdict.tone(stim >= THRESH ? '#ef6472' : '#37d6c2');
    }

    api.setTakeaway(api.t(
      '<b>الخلاصة:</b> النبضة العصبية رقمية: عتبة، وبعدها رد ثابت الحجم. المعلومة في التردد مش في الارتفاع.',
      '<b>Takeaway:</b> The nerve impulse is digital: a threshold, then a fixed-size response. The information is in the firing rate, not the height.'));

    // حركة الرسم: الوقت بيتقدّم لحد نهاية النافذة
    api.anim(function (dt) {
      if (running) {
        tMs += dt * 1000 * 0.35; // 0.35× سرعة العرض
        if (tMs > 6) { tMs = 6; running = false; }
      }
      draw();
    });
    draw();
  }
});
