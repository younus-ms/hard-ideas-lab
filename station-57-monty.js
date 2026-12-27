LAB.define({
  id: 'monty', num: 57,
  category: 'maths',
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M4 4h6v16H4zM14 4h6v16h-6z"/><circle cx="7" cy="14" r="1"/><circle cx="17" cy="14" r="1"/></svg>',
  title: { ar: 'مشكلة مونتي هول: التبديل بيكسب ضعف الثبات', en: 'The Monty Hall problem: switching wins twice as often' },
  subtitle: { ar: 'مونتي هول', en: 'Monty Hall' },
  card: { ar: 'اختار باب، المضيف بيفتح باب فاضي، وبعدها تسأل نفسك: تغيّر ولا تثبت؟ التبديل بيكسب 2/3 المرات.', en: 'Pick a door, the host opens an empty one, then you choose: switch or stay? Switching wins two times out of three.' },
  fact: {
    ar: 'الاحتمال الابتدائي إن الباب اللي اخترته فيه الجايزة = 1/3، وإنها في الاثنين التانيين = 2/3. المضيف بيعرف فين الجايزة وبيفتح باب فاضي دايمًا، فالمعلومة الجديدة مش بتغيّر احتمال بابك (1/3) لكنها بتجمّع الـ 2/3 كلها في الباب الفاضي التاني. فلو غيّرت بتكسب 2/3 ولو ثبتّ 1/3. مارلين فوس سافانت نشرتها في Parade سنة 1990 ووصلها حوالي 10,000 رسالة، منها من دكاترة رياضيات، معظمها غلط. المحاكاة الحاسوبية بتأكد 66.7% للتبديل.',
    en: 'The chance your first pick holds the prize is 1/3, and the chance it sits in the other two doors is 2/3. The host knows where the prize is and always opens an empty door, so the new information does not change your door\u2019s 1/3; it piles the whole 2/3 onto the remaining unopened door. Switch and you win 2/3 of the time, stay and you win 1/3. Marilyn vos Savant published this in Parade in 1990 and received about 10,000 letters, many from mathematicians, most of them wrong. Simulation confirms 66.7% for switching.'
  },
  tryThis: {
    ar: '<b>جرّب:</b> العب 10 جولات بالتبديل و10 بالثبات — الأرقام هتقرب من 66.7% و33.3%.',
    en: '<b>Try this:</b> play ten rounds switching and ten staying. The counts converge on 66.7% and 33.3%.'
  },
  schematic: true,
  source: { label: 'Monty Hall problem — switching wins 2/3', url: 'https://en.wikipedia.org/wiki/Monty_Hall_problem' },

  init: function (api) {
    var st = api.stage({ ratio: 0.46 });
    var car = 1 + Math.floor(Math.random() * 3); // الباب اللي فيه الجايزة
    var pick = null, revealed = null, phase = 'choose', lastWin = null, lastSwitched = false;

    // إحصاء جولات المستخدم
    var uSwitchW = 0, uSwitchN = 0, uStayW = 0, uStayN = 0;

    // محاكاة 20,000 جولة عشان الرقم النظري يظهر جنب لعب المستخدم
    var simSwitchW = 0, simStayW = 0, SIM = 20000;
    for (var i = 0; i < SIM; i++) {
      var c = 1 + Math.floor(Math.random() * 3);
      var p = 1 + Math.floor(Math.random() * 3);
      // المضيف بيفتح باب فاضي غير اللي اخترته
      var options = [];
      for (var d = 1; d <= 3; d++) if (d !== p && d !== c) options.push(d);
      var rev = options[Math.floor(Math.random() * options.length)];
      // التبديل: الباب التالت اللي مش اختيارك ومش اللي اتفتح
      var sw = 6 - p - rev;
      if (sw === c) simSwitchW++;
      if (p === c) simStayW++;
    }

    var mSw = api.metric({ label: { ar: 'فوز بالتبديل (محاكاة)', en: 'Switch wins (simulated)' }, unit: '%' });
    var mSt = api.metric({ label: { ar: 'فوز بالثبات (محاكاة)', en: 'Stay wins (simulated)' }, unit: '%' });
    var mYou = api.metric({ label: { ar: 'نتيجتك', en: 'Your record' } });

    // أزرار اختيار الأبواب
    var doorBtns = [];
    for (var k = 1; k <= 3; k++) {
      (function (num) {
        doorBtns.push(api.ui.button(api.panel, {
          label: { ar: 'باب ' + num, en: 'Door ' + num },
          onclick: function () { chooseDoor(num); }
        }));
      })(k);
    }
    var btnSwitch = api.ui.button(api.panel, { label: { ar: 'غيّر الباب', en: 'Switch' }, onclick: function () { decide(true); } });
    var btnStay = api.ui.button(api.panel, { label: { ar: 'اثبت', en: 'Stay' }, onclick: function () { decide(false); } });
    var btnNew = api.ui.button(api.panel, { label: { ar: 'جولة جديدة', en: 'New round' }, onclick: function () { reset(); } });

    // اختيار باب: المضيف بيفتح باب فاضي بعدها
    function chooseDoor(num) {
      if (phase !== 'choose') return;
      pick = num;
      var options = [];
      for (var d = 1; d <= 3; d++) if (d !== pick && d !== car) options.push(d);
      revealed = options[Math.floor(Math.random() * options.length)];
      phase = 'decide';
      lastWin = null;
      draw();
    }
    // القرار: تبديل أو ثبات، وتسجيل النتيجة
    function decide(doSwitch) {
      if (phase !== 'decide') return;
      if (doSwitch) pick = 6 - pick - revealed; // الباب التالت
      lastWin = (pick === car);
      lastSwitched = doSwitch;
      if (doSwitch) { uSwitchN++; if (lastWin) uSwitchW++; }
      else { uStayN++; if (lastWin) uStayW++; }
      phase = 'done';
      draw();
    }
    function reset() {
      car = 1 + Math.floor(Math.random() * 3);
      pick = null; revealed = null; phase = 'choose'; lastWin = null;
      draw();
    }

    function draw() {
      var ctx = st.ctx, w = st.w, h = st.h;
      ctx.clearRect(0, 0, w, h);
      var bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, '#050a14'); bg.addColorStop(1, '#03060c');
      ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);

      var gap = w * 0.04, dw = (w - gap * 4) / 3, dh = h * 0.52, top = h * 0.16;
      for (var d = 1; d <= 3; d++) {
        var x = gap + (d - 1) * (dw + gap);
        var isPick = pick === d, isRev = revealed === d;
        var showPrize = (phase === 'done') || isRev;

        // الباب
        ctx.fillStyle = isPick ? 'rgba(247,178,63,0.20)' : 'rgba(120,150,185,0.10)';
        ctx.fillRect(x, top, dw, dh);
        ctx.strokeStyle = isPick ? '#f7b23f' : 'rgba(120,150,185,0.45)';
        ctx.lineWidth = isPick ? 2 : 1.2;
        ctx.strokeRect(x, top, dw, dh);

        // اللي ورا الباب
        ctx.textAlign = 'center';
        if (showPrize) {
          var hasCar = (d === car);
          ctx.font = '600 ' + Math.round(dh * 0.30) + 'px "Noto Kufi Arabic",system-ui,sans-serif';
          ctx.fillStyle = hasCar ? '#5bd97a' : 'rgba(160,185,215,0.8)';
          ctx.fillText(hasCar ? api.t('سيارة', 'car') : api.t('عنزة', 'goat'), x + dw / 2, top + dh * 0.62);
        } else {
          ctx.font = '600 ' + Math.round(dh * 0.34) + 'px "Noto Kufi Arabic",system-ui,sans-serif';
          ctx.fillStyle = 'rgba(200,215,235,0.85)';
          ctx.fillText(String(d), x + dw / 2, top + dh * 0.64);
        }
        if (isPick) {
          ctx.font = '600 10.5px "Noto Kufi Arabic",system-ui,sans-serif';
          ctx.fillStyle = '#f7b23f';
          ctx.fillText(api.t('اختيارك', 'your pick'), x + dw / 2, top - 8);
        }
      }

      // سطر الحالة
      ctx.textAlign = 'center';
      ctx.font = '600 12px "Noto Kufi Arabic",system-ui,sans-serif';
      ctx.fillStyle = 'rgba(210,225,240,0.92)';
      var msg;
      if (phase === 'choose') msg = api.t('اختار باب من الأزرار تحت', 'Pick a door with the buttons below');
      else if (phase === 'decide') msg = api.t('المضيف فتح باب فيه عنزة — تغيّر ولا تثبت؟', 'The host opened a door with a goat. Switch or stay?');
      else msg = lastWin ? api.t('كسبت! (سيارة)', 'You won the car') : api.t('خسرت (عنزة)', 'You lost, a goat');
      ctx.fillText(msg, w / 2, h * 0.90);

      mSw.set((simSwitchW / SIM * 100).toFixed(1));
      mSt.set((simStayW / SIM * 100).toFixed(1));
      mYou.set(uSwitchN + uStayN === 0 ? '—' :
        api.t('بدّل ' + uSwitchW + '/' + uSwitchN + ' · ثبت ' + uStayW + '/' + uStayN,
              'switch ' + uSwitchW + '/' + uSwitchN + ' · stay ' + uStayW + '/' + uStayN));
    }

    api.setTakeaway(api.t(
      '<b>الخلاصة:</b> بابك فضل 1/3، والبابين التانيين مع بعض 2/3. المضيف مغيرش احتمال بابك — هو نقل الـ 2/3 لباب واحد، فالتبديل بيكسب ضعف الثبات.',
      '<b>Takeaway:</b> Your door stays at 1/3 while the other two share 2/3. The host does not change your door\u2019s odds; he moves the 2/3 onto one door, so switching wins twice as often.'));

    api.anim(function () { draw(); });
    draw();
  }
});
