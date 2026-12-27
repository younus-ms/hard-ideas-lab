LAB.define({
  // المحطة 8 — الإنتروبيا (Entropy)
  // الفكرة: سهم الزمن إحصائي: حالات «متوزّع» أكثر بكثير من حالات «مجتمع في ناحية».
  // التفاعل: عدد الجزيئات، فتح الصمام، عكس الزمن.
  // الرسم: صندوق بناحيتين وجزيئات متحركة، شريط إنتروبيا، واحتمال الرجوع الكامل.
  id: 'entropy', num: 8,
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M12 5v14" stroke-dasharray="2 3"/><circle cx="7" cy="10" r="1"/><circle cx="8.6" cy="15" r="1"/><circle cx="16" cy="11" r="1"/></svg>',
  title: { ar: 'الإنتروبيا: ليه الحرارة بتمشي في اتجاه واحد', en: 'Entropy: why heat flows one way' },
  subtitle: { ar: 'الإحصاء', en: 'Statistical mechanics' },
  card: { ar: 'الجزيئات بتتحرك عشوائي، والوصول لحالة «كلهم في ناحية» احتمال ضئيل جدًا — فالتوزيع المتساوي هو اللي بيفوز.', en: 'Molecules move at random, and the chance of every one collecting on one side is vanishingly small, so the even spread wins.' },
  fact: {
    ar: 'لو فتحت صمام بين ناحيتين، الغاز بيملأ الاتنين ومش بيرجع لوحده. مش لأن القوانين بتمنع الرجوع — قوانين الحركة قابلة للعكس — لكن لأن حالات «متوزّع» أكتر بكتير من حالات «كله في ناحية». الإنتروبيا S = k_B ln Ω بتقيس عدد الحالات المتاحة، والاحتمال إن N جزيء يتجمّعوا في ناحية واحدة تاني هو 2^−N، اللي عند N=60 بيبقى واحد في 10^18.',
    en: 'Open a valve between two chambers and the gas fills both, and it does not come back on its own. Not because the laws forbid it — the equations of motion are reversible — but because there are vastly more spread-out arrangements than collected ones. Entropy S = k_B ln Ω counts the arrangements, and the chance that N molecules all return to one side is 2^−N, which at N = 60 is one in 10^18.'
  },
  tryThis: {
    ar: '<b>جرّب:</b> افتح الصمام واستنى التوزيع يتساوى، وبعدين اضغط «ارجع الزمن» وشوف الفيلم بيتعكس — وافهم ليه ده مستحيل يحصل لوحده.',
    en: '<b>Try this:</b> open the valve until the spread evens out, then press "reverse time" and watch the film run backwards — and see why that never happens by itself.'
  },
  schematic: true,
  source: { label: 'NIST CODATA — Boltzmann constant k = 1.380649×10⁻²³ J/K', url: 'https://physics.nist.gov/cgi-bin/cuu/Value?k' },

  init: function (api) {
    var st = api.stage({ ratio: 0.54 });
    var N = 60;
    var open = false;
    var parts = [];
    var kB = 1.380649e-23;

    var mN = api.metric({ label: { ar: 'عدد الجزيئات', en: 'Molecules' } });
    var mLeft = api.metric({ label: { ar: 'في الناحية الشمال', en: 'On the left' } });
    var mS = api.metric({ label: { ar: 'الإنتروبيا S / k_B', en: 'Entropy S / k_B' } });
    var mSreal = api.metric({ label: { ar: 'S الحقيقية', en: 'Actual S' }, unit: 'J/K' });
    var mP = api.metric({ label: { ar: 'احتمال الرجوع كله', en: 'Chance of full return' } });

    // لوغاريتم المضروب لحساب عدد الحالات Ω = C(N, n_left) بدون أرقام فلكية:
    //   ln C = ln N! − ln k! − ln(N−k)!   ثم S = k_B · ln Ω
    // حيث k_B = 1.380649×10⁻²³ J/K (قيمة NIST CODATA المعتمدة في النظام الدولي).
    // الإنتروبيا هنا تُعرض بوحدتين: S/k_B (رقم بلا وحدة يسهل قراءته) و S الحقيقية بالجول/كلفن.
    function lnFact(n) {
      var s = 0;
      for (var i = 2; i <= n; i++) s += Math.log(i);
      return s;
    }
    function lnC(n, k) { return lnFact(n) - lnFact(k) - lnFact(n - k); }

    function reset() {
      parts = [];
      var box = boxRect();
      for (var i = 0; i < N; i++) {
        parts.push({
          x: box.x + 8 + Math.random() * (box.w / 2 - 16),
          y: box.y + 8 + Math.random() * (box.h - 16),
          vx: (Math.random() * 2 - 1) * 70,
          vy: (Math.random() * 2 - 1) * 70
        });
      }
      open = false;
    }

    function boxRect() {
      var w = st.w, h = st.h;
      var bw = Math.min(w * 0.62, 620), bh = Math.min(h * 0.62, 340);
      return { x: (w - bw) / 2, y: h * 0.16, w: bw, h: bh };
    }

    api.ui.slider(api.panel, {
      label: { ar: 'عدد الجزيئات', en: 'Number of molecules' }, min: 10, max: 200, step: 5, value: N,
      format: function (v) { return String(v); },
      oninput: function (v) { N = v; reset(); draw(); }
    });
    api.ui.button(api.panel, {
      label: { ar: 'افتح الصمام', en: 'Open the valve' },
      onclick: function () { open = true; draw(); }
    });
    api.ui.button(api.panel, {
      label: { ar: 'ارجع الزمن', en: 'Reverse time' },
      onclick: function () { parts.forEach(function (p) { p.vx *= -1; p.vy *= -1; }); draw(); }
    });
    api.ui.button(api.panel, {
      label: { ar: 'إعادة', en: 'Reset' },
      onclick: function () { reset(); draw(); }
    });

    // حركة الجزيئات: ارتداد مرن عن الجدران، وحاجز في المنتصف به فتحة.
    // طالما الصمام مقفول، الجزيء يرتد عن الحاجز إلا إذا كان أمام الفتحة.
    // عكس الزمن يقلب كل السرعات فقط — وهذا يكفي لعودة النظام كما كان، لأن قوانين
    // الحركة قابلة للعكس؛ المفارقة أن أحدًا في الطبيعة لا يستطيع قلب كل السرعات.
    function step(dt) {
      var b = boxRect();
      var midX = b.x + b.w / 2;
      var gap = b.h * 0.22;
      parts.forEach(function (p) {
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        if (p.x < b.x + 4) { p.x = b.x + 4; p.vx = Math.abs(p.vx); }
        if (p.x > b.x + b.w - 4) { p.x = b.x + b.w - 4; p.vx = -Math.abs(p.vx); }
        if (p.y < b.y + 4) { p.y = b.y + 4; p.vy = Math.abs(p.vy); }
        if (p.y > b.y + b.h - 4) { p.y = b.y + b.h - 4; p.vy = -Math.abs(p.vy); }
        if (!open) {
          var inGap = Math.abs(p.y - (b.y + b.h / 2)) < gap / 2;
          if (!inGap) {
            if (p.x < midX && p.x > midX - 6) { p.x = midX - 6; p.vx = -Math.abs(p.vx); }
            if (p.x > midX && p.x < midX + 6) { p.x = midX + 6; p.vx = Math.abs(p.vx); }
          }
        }
      });
    }

    // الرسم: الصندوق والحاجز، الجزيئات، شريط الإنتروبيا نسبةً لأقصى قيمة،
    // وبطاقات: عدد الجزيئات، عدد الجهة اليسرى، S/k_B، S الحقيقية، واحتمال الرجوع 2^−N.
    function draw() {
      var ctx = st.ctx, w = st.w, h = st.h;
      ctx.clearRect(0, 0, w, h);
      var bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, '#050a14'); bg.addColorStop(1, '#03060c');
      ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);

      var b = boxRect();
      ctx.fillStyle = 'rgba(10,20,32,0.85)';
      ctx.strokeStyle = 'rgba(120,160,200,0.35)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.roundRect ? ctx.roundRect(b.x, b.y, b.w, b.h, 10) : ctx.rect(b.x, b.y, b.w, b.h);
      ctx.fill(); ctx.stroke();

      var midX = b.x + b.w / 2;
      var gap = b.h * 0.22;
      ctx.strokeStyle = open ? 'rgba(55,214,194,0.45)' : 'rgba(160,190,220,0.7)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(midX, b.y + 4); ctx.lineTo(midX, b.y + b.h / 2 - gap / 2);
      ctx.moveTo(midX, b.y + b.h / 2 + gap / 2); ctx.lineTo(midX, b.y + b.h - 4);
      ctx.stroke();

      var leftCount = 0;
      parts.forEach(function (p) {
        if (p.x < midX) leftCount++;
        ctx.fillStyle = 'rgba(55,214,194,0.9)';
        ctx.beginPath(); ctx.arc(p.x, p.y, 2.3, 0, Math.PI * 2); ctx.fill();
      });

      // entropy bar
      var lnW = lnC(N, Math.max(1, Math.min(N - 1, leftCount)));
      var lnWmax = lnC(N, Math.round(N / 2));
      var frac = lnWmax > 0 ? lnW / lnWmax : 0;
      var barW = b.w, barY = b.y + b.h + 26;
      ctx.fillStyle = 'rgba(255,255,255,0.06)';
      ctx.fillRect(b.x, barY, barW, 10);
      var eg = ctx.createLinearGradient(b.x, 0, b.x + barW, 0);
      eg.addColorStop(0, '#37d6c2'); eg.addColorStop(1, '#f7b23f');
      ctx.fillStyle = eg;
      ctx.fillRect(b.x, barY, Math.max(2, barW * Math.max(0, frac)), 10);
      ctx.font = '500 10.5px "Noto Kufi Arabic",system-ui,sans-serif';
      ctx.fillStyle = 'rgba(160,185,215,0.9)';
      ctx.textAlign = 'left';
      ctx.fillText(api.t('الإنتروبيا من أقصى قيمة', 'entropy relative to maximum'), b.x, barY + 26);

      mN.set(String(N));
      mLeft.set(leftCount + ' / ' + N);
      mS.set(lnW.toFixed(1));
      mSreal.set((kB * lnW).toExponential(2));
      var log10p = -N * Math.log10(2);
      mP.set('1 : 10^' + Math.abs(log10p).toFixed(0));
    }

    api.setTakeaway(api.t(
      '<b>الخلاصة:</b> الاتجاه الواحد مش قانون فيزياء أساسي، ده إحصاء: حالات التوزيع المتساوي أكتر بمليارات المرات من حالات التجمّع، فالاحتمال بيحسم.',
      '<b>Takeaway:</b> The one-way arrow is not a fundamental law but statistics: spread-out arrangements vastly outnumber collected ones, so probability decides.'));

    reset();
    api.anim(function (dt) {
      if (open || true) {
        var n = Math.min(3, Math.max(1, Math.round(dt * 60)));
        for (var i = 0; i < n; i++) step(dt / n);
      }
      draw();
    });
    draw();
  }
});
