LAB.define({
  id: 'equilibrium', num: 34,
  category: 'chemistry',
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M4 8h9M4 8l3-3M4 8l3 3"/><path d="M20 16h-9M20 16l-3-3M20 16l-3 3"/></svg>',
  title: { ar: 'الاتزان بيميل، مش بيقف', en: 'Equilibrium leans, it does not stop' },
  subtitle: { ar: 'الاتزان الكيميائي', en: 'Chemical equilibrium' },
  card: { ar: 'عند الاتزان السرعتين متساويتين، والنسبة بين التركيزين ثابتة اسمها K. زوّد مادة، الاتزان بيتزح، لكن K نفسها مبتتغيرش — إلا بالحرارة.', en: 'At equilibrium the two rates are equal and the ratio of concentrations, K, is fixed. Adding a substance shifts the balance, but K itself changes only with temperature.' },
  fact: {
    ar: 'للتفاعل A ⇌ B: K = [B]/[A]. لو K = 4 يبقى 80% من المادة بقت B. مبدأ لو شاتلييه: أي إجهاد (زيادة تركيز، ضغط، حرارة) بيتقاوم بانزياح يقابله. الحرارة هي الوحيدة اللي بتغيّر قيمة K نفسها: التفاعل الطارد للحرارة K بتقل بالحرارة، والماص للحرارة K بتزيد. في جسمك، الهيموجلوبين بيمسك الأكسجين في الرئة (ضغط أكسجين عالي) وبيسيبه في الأنسجة — نفس مبدأ الاتزان.',
    en: 'For A ⇌ B, K = [B]/[A]. With K = 4, 80% has become B. Le Chatelier’s principle: any stress (more concentration, pressure, heat) is met by a shift that opposes it. Temperature is the only one that changes K itself: K falls with heat for an exothermic reaction and rises for an endothermic one. In your body haemoglobin binds oxygen in the lungs at high O₂ pressure and releases it in tissue, the same equilibrium idea.'
  },
  tryThis: {
    ar: '<b>جرّب:</b> خلّي K = 1 (نص ونص) وبعدين زوّد الحرارة لو التفاعل طارد — K بتنزل والنسبة بتتغير.',
    en: '<b>Try this:</b> set K = 1 for a 50/50 mix, then heat an exothermic reaction: K falls and the ratio moves.'
  },
  schematic: true,
  source: { label: 'Chemical equilibrium and Le Chatelier’s principle — K = [B]/[A]', url: 'https://en.wikipedia.org/wiki/Le_Chatelier%27s_principle' },

  init: function (api) {
    var st = api.stage({ ratio: 0.44 });
    var logK = 0, exo = true, T = 298;

    var mK = api.metric({ label: { ar: 'ثابت الاتزان K', en: 'Equilibrium K' } });
    var mB = api.metric({ label: { ar: 'نسبة B', en: 'Share of B' }, unit: '%' });
    var mT = api.metric({ label: { ar: 'الحرارة', en: 'Temperature' }, unit: 'K' });

    api.ui.slider(api.panel, {
      label: { ar: 'ثابت الاتزان (لوغاريتمي)', en: 'Equilibrium constant (log)' }, min: -2, max: 2, step: 0.05, value: 0,
      format: function (v) { return 'K = ' + Math.pow(10, v).toFixed(2); },
      oninput: function (v) { logK = v; draw(); }
    });
    api.ui.slider(api.panel, {
      label: { ar: 'درجة الحرارة', en: 'Temperature' }, min: 273, max: 373, step: 1, value: T,
      format: function (v) { return v + ' K'; }, oninput: function (v) { T = v; draw(); }
    });
    api.ui.segmented(api.panel, {
      label: { ar: 'نوع التفاعل', en: 'Reaction type' }, value: 'exo',
      options: [
        { value: 'exo', label: { ar: 'طارد للحرارة', en: 'exothermic' } },
        { value: 'endo', label: { ar: 'ماص للحرارة', en: 'endothermic' } }
      ],
      onchange: function (v) { exo = v === 'exo'; draw(); }
    });

    // تأثير الحرارة على K: فان هوف — الطارد بيقل بالحرارة، الماص بيزيد
    function K() {
      var base = Math.pow(10, logK);
      var dT = (T - 298) / 50;
      return base * (exo ? Math.pow(0.55, dT) : Math.pow(1.8, dT));
    }

    function draw() {
      var ctx = st.ctx, w = st.w, h = st.h;
      ctx.clearRect(0, 0, w, h);
      var bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, '#050a14'); bg.addColorStop(1, '#03060c');
      ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);

      var k = K();
      var shareB = k / (1 + k);          // نسبة B عند الاتزان من إجمالي 1 مول
      var cx = w * 0.30, cy = h * 0.24, bw = Math.min(w * 0.34, 260), bh = h * 0.46;

      // عمودان: A و B
      function bar(x, frac, color, label, val) {
        ctx.fillStyle = 'rgba(255,255,255,0.06)';
        ctx.fillRect(x, cy, bw * 0.32, bh);
        ctx.fillStyle = color;
        var hh = bh * frac;
        ctx.fillRect(x, cy + bh - hh, bw * 0.32, hh);
        ctx.fillStyle = 'rgba(180,200,225,0.9)';
        ctx.font = '600 11px "Noto Kufi Arabic",system-ui,sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(label, x + bw * 0.16, cy + bh + 18);
        ctx.fillText(val, x + bw * 0.16, cy + bh + 34);
      }
      bar(cx, 1 - shareB, 'rgba(120,160,200,0.75)', 'A', ((1 - shareB) * 100).toFixed(1) + '%');
      bar(cx + bw * 0.52, shareB, 'rgba(55,214,194,0.85)', 'B', (shareB * 100).toFixed(1) + '%');

      // سهم الاتزان
      var ax = cx + bw * 0.36, ay = cy + bh * 0.35;
      ctx.strokeStyle = 'rgba(247,178,63,0.85)';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(ax + bw * 0.14, ay); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(ax + bw * 0.14, ay); ctx.lineTo(ax + bw * 0.10, ay - 5); ctx.lineTo(ax + bw * 0.10, ay + 5); ctx.closePath();
      ctx.fillStyle = 'rgba(247,178,63,0.85)'; ctx.fill();

      ctx.textAlign = 'left';
      ctx.font = '600 11px "Noto Kufi Arabic",system-ui,sans-serif';
      ctx.fillStyle = 'rgba(160,185,215,0.85)';
      ctx.fillText(api.t('A ⇌ B · المجموع ثابت 1 مول', 'A ⇌ B · total fixed at 1 mol'), cx, cy - 12);

      mK.set(k.toFixed(2));
      mB.set((shareB * 100).toFixed(1));
      mT.set(T.toFixed(0));
    }

    api.setTakeaway(api.t(
      '<b>الخلاصة:</b> K بتحكم فين بيقف الاتزان، ولو شاتلييه بيقول إزاي بيتحرك لما تضغط عليه. الحرارة هي اللي بتغيّر K نفسها، مش إضافة مادة.',
      '<b>Takeaway:</b> K sets where equilibrium sits and Le Chatelier says how it moves under stress. Temperature is what changes K itself; adding a substance does not.'));

    api.anim(function (dt) { draw(); });
    draw();
  }
});
