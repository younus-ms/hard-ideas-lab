LAB.define({
  id: 'bigo', num: 74,
  category: 'computing',
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z" opacity=".5"/><path d="M4 4h16v16"/></svg>',
  title: { ar: 'حلقة جوه حلقة: من 1,000 لـ مليون', en: 'A loop inside a loop: from 1,000 to a million' },
  subtitle: { ar: 'الحلقات و Big-O', en: 'Nested loops and Big-O' },
  card: { ar: 'حلقتان متتاليتان = a + b خطوة. حلقة جوه حلقة = a × b. نفس السطور، فرق مليون عملية.', en: 'Two loops in sequence cost a + b steps. One inside the other costs a × b. Same lines, a million-fold difference.' },
  fact: {
    ar: 'التكلفة: متتاليتان O(a + b)، متداخلتان O(a·b). لو a = b = 1,000: متتاليتان = 2,000 خطوة، متداخلتان = 1,000,000 خطوة (×500). المعالج بياخد حوالي 0.3 نانوثانية للعملية البسيطة، فالمليون عملية = حوالي 0.3 مللي ثانية — وده يبان تافه، لكن لو الحلقة الداخلية فيها استعلام قاعدة بيانات 1 مللي ثانية، المليون عملية = 16 دقيقة. القاعدة العملية: نقل الحساب اللي مبيتغيرش بره الحلقة الداخلية (loop-invariant hoisting) بيحوّل التكلفة من a·b لـ a + b.',
    en: 'Sequential loops are O(a + b); nested loops are O(a·b). With a = b = 1,000 that is 2,000 steps against 1,000,000, a factor of 500. A modern CPU does a simple operation in about 0.3 ns, so a million operations is roughly 0.3 ms, which looks trivial, but if the inner loop makes a 1 ms database call, a million of them is 16 minutes. The practical rule: hoisting work that does not change out of the inner loop turns a·b into a + b.'
  },
  tryThis: {
    ar: '<b>جرّب:</b> خلّي a = b = 1,000 وبدّل بين متداخلة ومتتالية — من مليون عملية لـ 2,000.',
    en: '<b>Try this:</b> set a = b = 1,000 and switch between nested and sequential: a million operations become two thousand.'
  },
  schematic: false,
  source: { label: 'Big-O notation — nested loops multiply', url: 'https://en.wikipedia.org/wiki/Big_O_notation' },

  init: function (api) {
    var st = api.stage({ ratio: 0.46 });
    var a = 1000, b = 1000, nested = true;

    var mOps = api.metric({ label: { ar: 'عدد العمليات', en: 'Operations' } });
    var mTime = api.metric({ label: { ar: 'الزمن', en: 'Time' } });
    var mRatio = api.metric({ label: { ar: 'مقابل المتتالية', en: 'vs sequential' }, unit: '×' });

    // a و b على مقياس لوغاريتمي (10 لـ 10,000)
    api.ui.slider(api.panel, {
      label: { ar: 'عدد التكرارات a', en: 'Iterations a' }, min: 1, max: 4, step: 0.01, value: 3,
      format: function (v) { return Math.round(Math.pow(10, v)).toLocaleString('en-US'); },
      oninput: function (v) { a = Math.round(Math.pow(10, v)); draw(); }
    });
    api.ui.slider(api.panel, {
      label: { ar: 'عدد التكرارات b', en: 'Iterations b' }, min: 1, max: 4, step: 0.01, value: 3,
      format: function (v) { return Math.round(Math.pow(10, v)).toLocaleString('en-US'); },
      oninput: function (v) { b = Math.round(Math.pow(10, v)); draw(); }
    });
    api.ui.toggle(api.panel, {
      label: { ar: 'الحلقات', en: 'Loops' }, value: true,
      onLabel: { ar: 'متداخلة', en: 'nested' }, offLabel: { ar: 'متتالية', en: 'sequential' },
      onchange: function (v) { nested = v; draw(); }
    });

    // عدد العمليات: متداخلة = a·b، متتالية = a + b
    function ops() { return nested ? a * b : a + b; }
    function fmtN(x) {
      if (x >= 1e9) return (x / 1e9).toFixed(2) + ' مليار';
      if (x >= 1e6) return (x / 1e6).toFixed(2) + ' مليون';
      if (x >= 1e3) return (x / 1e3).toFixed(1) + ' ألف';
      return String(x);
    }
    function fmtT(n) {
      var s = n * 0.3e-9; // 0.3 نانوثانية للعملية
      if (s < 1e-6) return (s * 1e9).toFixed(0) + ' ns';
      if (s < 1e-3) return (s * 1e6).toFixed(1) + ' µs';
      if (s < 1) return (s * 1e3).toFixed(1) + ' ms';
      return s.toFixed(2) + ' s';
    }

    function draw() {
      var ctx = st.ctx, w = st.w, h = st.h;
      ctx.clearRect(0, 0, w, h);
      var bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, '#050a14'); bg.addColorStop(1, '#03060c');
      ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);

      // شبكة صغيرة تمثل الحلقة: صفوف a وأعمدة b (بناخد عينة لحد 40×40)
      var rows = Math.min(40, Math.max(2, Math.round(Math.log2(a) * 4)));
      var cols = Math.min(60, Math.max(2, Math.round(Math.log2(b) * 6)));
      var gx = w * 0.08, gy = h * 0.18, gw = w * 0.84, gh = h * 0.46;
      var cw = gw / cols, ch = gh / rows;

      for (var r = 0; r < rows; r++) {
        for (var c = 0; c < cols; c++) {
          var on = nested || r === 0; // متتالية = صف واحد بس
          ctx.fillStyle = on ? 'rgba(55,214,194,0.35)' : 'rgba(120,150,185,0.10)';
          ctx.fillRect(gx + c * cw + 1, gy + r * ch + 1, cw - 2, ch - 2);
        }
      }

      // عمودان للمقارنة
      var bx0 = w * 0.30, by0 = h * 0.90, bh = h * 0.24;
      var lg = Math.log10(Math.max(1, ops()));
      var lg2 = Math.log10(Math.max(1, a + b));
      var lgMax = Math.max(3, lg);
      ctx.fillStyle = nested ? 'rgba(239,100,114,0.75)' : 'rgba(55,214,194,0.75)';
      ctx.fillRect(bx0, by0 - (lg / lgMax) * bh, w * 0.16, (lg / lgMax) * bh);
      ctx.fillStyle = 'rgba(55,214,194,0.55)';
      ctx.fillRect(bx0 + w * 0.22, by0 - (lg2 / lgMax) * bh, w * 0.16, (lg2 / lgMax) * bh);

      ctx.font = '600 10px "Noto Kufi Arabic",system-ui,sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = 'rgba(200,215,235,0.85)';
      ctx.fillText(api.t('الحلقات', 'loops'), bx0 + w * 0.08, by0 + 14);
      ctx.fillText(api.t('متتالية', 'sequential'), bx0 + w * 0.30, by0 + 14);

      ctx.textAlign = 'left';
      ctx.fillStyle = 'rgba(160,185,215,0.8)';
      ctx.fillText(api.t('كل مربع = تكرار واحد في الحلقة الداخلية', 'each square is one pass of the inner loop'), gx, gy - 10);

      mOps.set(fmtN(ops()));
      mTime.set(fmtT(ops()));
      mRatio.set(((a * b) / (a + b)).toFixed(0));
    }

    api.setTakeaway(api.t(
      '<b>الخلاصة:</b> الحلقة المتداخلة بتضرب التكلفة، والمتتالية بتجمعها. لو الحلقة الداخلية فيها شغل تقيل، واحد من الاتنين بيبقى مستحيل.',
      '<b>Takeaway:</b> Nesting multiplies the cost and sequencing adds it. When the inner loop does something expensive, one arrangement becomes impossible.'));

    api.anim(function () { draw(); });
    draw();
  }
});
