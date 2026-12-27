LAB.define({
  id: 'benford', num: 58,
  category: 'maths',
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M3 20h18"/><path d="M6 20V8M10 20V14M14 20V17M18 20V18"/></svg>',
  title: { ar: 'قانون بنفورد: الرقم 1 مش زي أي رقم', en: 'Benford\u2019s law: 1 is not like the others' },
  subtitle: { ar: 'قانون بنفورد', en: 'Benford\u2019s law' },
  card: { ar: 'في أرقام الطبيعة والحسابات، أول رقم في 30% من الحالات هو 1 — مش 11%. الرقم 9 بيظهر 4.6% بس.', en: 'In natural and financial numbers the leading digit is 1 about 30% of the time, not 11%. A 9 turns up only 4.6% of the time.' },
  fact: {
    ar: 'قانون بنفورد: احتمال إن أول رقم يكون d هو log₁₀(1 + 1/d). النسب: 1 = 30.1%، 2 = 17.6%، 3 = 12.5%، 4 = 9.7%، 5 = 7.9%، 6 = 6.7%، 7 = 5.8%، 8 = 5.1%، 9 = 4.6%. السبب إن الأرقام بتتوزع بالتساوي على مقياس لوغاريتمي: المسافة من 1 لـ 2 أكبر من المسافة من 8 لـ 9 على المقياس ده. القانون مش بيشتغل على أرقام محدودة المدى (زي طول الناس بالسنتيمتر) لكن بيشتغل على الأرقام اللي بتعدّي مراحل عشرية: مبالغ الفواتير، عدد السكان، مساحات الأنهار. بستخدم في تدقيق الحسابات: لو فواتير شركة موزعة بالتساوي على 9 أرقام، فيه حاجة غلط.',
    en: 'Benford\u2019s law says the chance the leading digit is d is log₁₀(1 + 1/d): 1 = 30.1%, 2 = 17.6%, 3 = 12.5%, 4 = 9.7%, 5 = 7.9%, 6 = 6.7%, 7 = 5.8%, 8 = 5.1%, 9 = 4.6%. The reason is that numbers are spread evenly on a logarithmic scale, and the gap from 1 to 2 is wider there than the gap from 8 to 9. It fails for numbers of a narrow range, such as adult heights in centimetres, but holds for quantities that span decades: invoice amounts, populations, river lengths. Auditors use it: invoices spread evenly across nine digits are a red flag.'
  },
  tryThis: {
    ar: '<b>جرّب:</b> بدّل بين «أرقام موزعة بالتساوي» و«أرقام من الطبيعة» — نفس حجم العيّنة، توزيع مختلف تمامًا.',
    en: '<b>Try this:</b> switch between evenly spread numbers and natural ones: the same sample size, a completely different distribution.'
  },
  schematic: false,
  source: { label: 'Benford\u2019s law — P(d) = log₁₀(1 + 1/d)', url: 'https://en.wikipedia.org/wiki/Benford%27s_law' },

  init: function (api) {
    var st = api.stage({ ratio: 0.5 });
    var n = 1000, mode = 'natural', seed = 12345;

    var mOne = api.metric({ label: { ar: 'نسبة الرقم 1', en: 'Share of 1' }, unit: '%' });
    var mExp = api.metric({ label: { ar: 'المتوقع من بنفورد', en: 'Benford expects' }, unit: '%' });
    var mDev = api.metric({ label: { ar: 'أقصى انحراف', en: 'Largest gap' }, unit: 'نقطة' });

    api.ui.slider(api.panel, {
      label: { ar: 'حجم العيّنة', en: 'Sample size' }, min: 200, max: 5000, step: 100, value: n,
      format: function (v) { return String(v); }, oninput: function (v) { n = v; draw(); }
    });
    api.ui.segmented(api.panel, {
      label: { ar: 'نوع الأرقام', en: 'Kind of numbers' },
      value: 'natural',
      options: [
        { value: 'uniform', label: { ar: 'موزعة بالتساوي', en: 'Evenly spread' } },
        { value: 'natural', label: { ar: 'من الطبيعة', en: 'Natural' } }
      ],
      onchange: function (v) { mode = v; draw(); }
    });

    // مولّد أرقام عشوائية ثابت البذرة (LCG) عشان الرسم ميتغيرش مع كل إطار
    function rnd() {
      seed = (seed * 1664525 + 1013904223) % 4294967296;
      return seed / 4294967296;
    }
    // أول رقم في العدد
    function lead(v) { return Number(String(v).replace(/[^0-9]/g, '').charAt(0)); }

    function draw() {
      var ctx = st.ctx, w = st.w, h = st.h;
      ctx.clearRect(0, 0, w, h);
      var bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, '#050a14'); bg.addColorStop(1, '#03060c');
      ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);

      // نعيد البذرة كل رسم عشان النتيجة تكون ثابتة لنفس الإعدادات
      seed = 12345;
      var counts = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
      for (var i = 0; i < n; i++) {
        var v;
        if (mode === 'uniform') {
          // رقم من 1 لـ 999 موزع بالتساوي — أول رقم بيبقى شبه متساوي
          v = 1 + Math.floor(rnd() * 999);
        } else {
          // رقم موزع لوغاريتميًا من 1 لـ 10⁶ — التوزيع اللي بيطلع قانون بنفورد
          v = Math.pow(10, rnd() * 6);
        }
        var d = lead(Math.round(v));
        if (d >= 1 && d <= 9) counts[d]++;
      }

      var gx0 = w * 0.10, gx1 = w * 0.95, gy0 = h * 0.80, gyT = h * 0.14;
      var bw = (gx1 - gx0) / 9;
      var yMax = 0.35; // المحور الرأسي للنسبة
      function Y(p) { return gy0 - (p / yMax) * (gy0 - gyT); }

      ctx.strokeStyle = 'rgba(120,160,200,0.3)';
      ctx.beginPath(); ctx.moveTo(gx0, gy0); ctx.lineTo(gx1, gy0); ctx.moveTo(gx0, gy0); ctx.lineTo(gx0, gyT); ctx.stroke();

      var maxDev = 0, oneShare = 0;
      ctx.font = '600 10px "Noto Kufi Arabic",system-ui,sans-serif';
      for (var k = 1; k <= 9; k++) {
        var share = counts[k] / n;
        var ben = Math.log(1 + 1 / k) / Math.LN10;
        var x = gx0 + (k - 1) * bw;
        // عمود النتيجة الفعلية
        ctx.fillStyle = 'rgba(55,214,194,0.55)';
        ctx.fillRect(x + bw * 0.18, Y(share), bw * 0.64, gy0 - Y(share));
        ctx.strokeStyle = 'rgba(55,214,194,0.9)';
        ctx.lineWidth = 1;
        ctx.strokeRect(x + bw * 0.18, Y(share), bw * 0.64, gy0 - Y(share));
        // علامة بنفورد المتوقعة
        ctx.fillStyle = '#f7b23f';
        ctx.beginPath();
        ctx.arc(x + bw / 2, Y(ben), 3.4, 0, Math.PI * 2);
        ctx.fill();
        // رقم المحور
        ctx.fillStyle = 'rgba(150,175,205,0.85)';
        ctx.textAlign = 'center';
        ctx.fillText(String(k), x + bw / 2, gy0 + 16);
        if (Math.abs(share - ben) > maxDev) maxDev = Math.abs(share - ben);
        if (k === 1) oneShare = share;
      }

      ctx.textAlign = 'left';
      ctx.fillStyle = 'rgba(55,214,194,0.9)';
      ctx.fillText(api.t('النتيجة', 'measured'), gx0 + 4, gyT + 2);
      ctx.fillStyle = '#f7b23f';
      ctx.fillText(api.t('بنفورد', 'Benford'), gx0 + 70, gyT + 2);

      mOne.set((oneShare * 100).toFixed(1));
      mExp.set('30.1');
      mDev.set((maxDev * 100).toFixed(1));
    }

    api.setTakeaway(api.t(
      '<b>الخلاصة:</b> الرقم الأول مش بيتوزع بالتساوي — القانون بيقول 30.1% للرقم 1 و4.6% للرقم 9، وأي مجموعة أرقام مالية بتخالفه محتاجة تدقيق.',
      '<b>Takeaway:</b> Leading digits are not evenly spread: 30.1% for 1 down to 4.6% for 9. Any set of financial numbers that breaks the pattern deserves a second look.'));

    api.anim(function () { draw(); });
    draw();
  }
});
