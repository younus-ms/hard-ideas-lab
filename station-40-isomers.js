LAB.define({
  id: 'isomers', num: 40,
  category: 'chemistry',
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M3 16l4-6 4 6 4-6 4 6"/><path d="M7 10V6M15 10V6" opacity=".5"/></svg>',
  title: { ar: 'نفس المعادلة، شكل مختلف، سلوك مختلف', en: 'Same formula, different shape, different behaviour' },
  subtitle: { ar: 'الأيزومرات', en: 'Isomers' },
  card: { ar: 'C₅H₁₂ له ثلاثة أيزومرات، ودرجات غليانهم مختلفة: كل ما التفرّع يزيد، السطح الملامس يقل ودرجة الغليان تنزل.', en: 'C₅H₁₂ has three isomers with different boiling points: more branching means less surface contact and a lower boiling point.' },
  fact: {
    ar: 'بيوتان C₄H₁₀: عادي −0.5 °م، ومتفرّع (2-ميثيل بروبان) −11.7 °م. بنتان C₅H₁₂: عادي 36.1 °م، 2-ميثيل بيوتان 27.8، نيوبنتان 9.5. هكسان C₆H₁₄: عادي 68.7 °م، و2,2-ثنائي ميثيل بيوتان 49.7. السبب: الجزيء المتفرّع أقرب للكرة، فمساحة التلامس أقل وقوى لندن أضعف — مع إن نفس عدد الذرات ونفس الكتلة بالظبط.',
    en: 'Butane C₄H₁₀: straight −0.5 °C, branched (2-methylpropane) −11.7 °C. Pentane C₅H₁₂: straight 36.1 °C, 2-methylbutane 27.8, neopentane 9.5. Hexane C₆H₁₄: straight 68.7 °C, 2,2-dimethylbutane 49.7. The reason: a branched molecule is closer to a ball, so less surface touches its neighbours and the London forces are weaker, though the atom count and mass are identical.'
  },
  tryThis: {
    ar: '<b>جرّب:</b> اختار C₅H₁₂ وقارن العادي (36.1 °م) بالنيوبنتان (9.5 °م) — نفس الصيغة بالظبط.',
    en: '<b>Try this:</b> pick C₅H₁₂ and compare straight pentane (36.1 °C) with neopentane (9.5 °C): the same formula exactly.'
  },
  schematic: true,
  source: { label: 'Structural isomers of butane, pentane and hexane with their boiling points', url: 'https://en.wikipedia.org/wiki/Structural_isomer' },

  init: function (api) {
    var st = api.stage({ ratio: 0.46 });
    // كل أيزومر: الاسم، درجة الغليان، ومسار الرسم (إحداثيات نسبية 0..1)
    var SETS = {
      c4: [
        { name: { ar: 'بيوتان عادي', en: 'n-butane' }, bp: -0.5, path: [[0.15, 0.5], [0.35, 0.35], [0.55, 0.5], [0.75, 0.35]] },
        { name: { ar: '2-ميثيل بروبان', en: '2-methylpropane' }, bp: -11.7, path: [[0.30, 0.5], [0.50, 0.5], [0.70, 0.5]], branch: [[0.50, 0.5], [0.50, 0.28]] }
      ],
      c5: [
        { name: { ar: 'بنتان عادي', en: 'n-pentane' }, bp: 36.1, path: [[0.12, 0.5], [0.30, 0.36], [0.48, 0.5], [0.66, 0.36], [0.84, 0.5]] },
        { name: { ar: '2-ميثيل بيوتان', en: '2-methylbutane' }, bp: 27.8, path: [[0.15, 0.52], [0.34, 0.4], [0.53, 0.52], [0.72, 0.4]], branch: [[0.34, 0.4], [0.34, 0.2]] },
        { name: { ar: 'نيوبنتان', en: 'neopentane' }, bp: 9.5, path: [[0.32, 0.5], [0.52, 0.5], [0.72, 0.5]], branch: [[0.52, 0.5], [0.52, 0.24]] }
      ],
      c6: [
        { name: { ar: 'هكسان عادي', en: 'n-hexane' }, bp: 68.7, path: [[0.10, 0.5], [0.26, 0.36], [0.42, 0.5], [0.58, 0.36], [0.74, 0.5], [0.90, 0.36]] },
        { name: { ar: '2,2-ثنائي ميثيل بيوتان', en: '2,2-dimethylbutane' }, bp: 49.7, path: [[0.18, 0.54], [0.38, 0.42], [0.58, 0.54], [0.78, 0.42]], branch: [[0.38, 0.42], [0.38, 0.2]], branch2: [[0.38, 0.42], [0.24, 0.26]] }
      ]
    };
    var group = 'c5', pick = 0;

    var mBP = api.metric({ label: { ar: 'درجة الغليان', en: 'Boiling point' }, unit: '°C' });
    var mF = api.metric({ label: { ar: 'الصيغة', en: 'Formula' } });
    var mN = api.metric({ label: { ar: 'عدد الأيزومرات', en: 'Isomers' } });

    api.ui.segmented(api.panel, {
      label: { ar: 'الصيغة', en: 'Formula' }, value: 'c5',
      options: [
        { value: 'c4', label: { ar: 'C₄H₁₀', en: 'C₄H₁₀' } },
        { value: 'c5', label: { ar: 'C₅H₁₂', en: 'C₅H₁₂' } },
        { value: 'c6', label: { ar: 'C₆H₁₄', en: 'C₆H₁₄' } }
      ],
      onchange: function (v) { group = v; pick = 0; if (isoSlider) isoSlider.set(0); draw(); }
    });
    var isoSlider = api.ui.slider(api.panel, {
      label: { ar: 'الأيزومر', en: 'Isomer' }, min: 0, max: 2, step: 1, value: 0,
      format: function (v) { return String(v + 1); },
      oninput: function (v) {
        var last = SETS[group].length - 1;
        pick = Math.min(v, last);
        if (v > last) isoSlider.set(last);
        draw();
      }
    });

    function draw() {
      var ctx = st.ctx, w = st.w, h = st.h;
      ctx.clearRect(0, 0, w, h);
      var bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, '#050a14'); bg.addColorStop(1, '#03060c');
      ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);

      var list = SETS[group];
      var iso = list[Math.min(pick, list.length - 1)];

      // رسم البنية الكربونية
      var ox = w * 0.10, oy = h * 0.12, ow = w * 0.80, oh = h * 0.44;
      function P(p) { return { x: ox + p[0] * ow, y: oy + p[1] * oh }; }
      ctx.strokeStyle = '#37d6c2'; ctx.lineWidth = 3; ctx.lineJoin = 'round';
      ctx.beginPath();
      iso.path.forEach(function (p, i) { var q = P(p); if (i === 0) ctx.moveTo(q.x, q.y); else ctx.lineTo(q.x, q.y); });
      ctx.stroke();
      [iso.branch, iso.branch2].forEach(function (br) {
        if (!br) return;
        ctx.beginPath();
        br.forEach(function (p, i) { var q = P(p); if (i === 0) ctx.moveTo(q.x, q.y); else ctx.lineTo(q.x, q.y); });
        ctx.stroke();
      });
      // ذرات الكربون
      iso.path.forEach(function (p) {
        var q = P(p);
        ctx.beginPath(); ctx.arc(q.x, q.y, 5, 0, Math.PI * 2);
        ctx.fillStyle = '#0a1420'; ctx.fill();
        ctx.strokeStyle = '#37d6c2'; ctx.lineWidth = 2; ctx.stroke();
      });

      // قائمة الأيزومرات مع درجات الغليان
      var lx = w * 0.12, ly = h * 0.66;
      list.forEach(function (it, i) {
        var on = i === pick;
        ctx.fillStyle = on ? 'rgba(55,214,194,0.12)' : 'rgba(255,255,255,0.03)';
        ctx.fillRect(lx, ly + i * 30, w * 0.76, 26);
        ctx.font = (on ? '700 ' : '500 ') + '11.5px "Noto Kufi Arabic",system-ui,sans-serif';
        ctx.fillStyle = on ? '#eaf1fa' : 'rgba(160,185,215,0.8)';
        ctx.textAlign = 'left';
        ctx.fillText(LAB.pick(it.name), lx + 8, ly + i * 30 + 17);
        ctx.textAlign = 'right';
        ctx.fillStyle = on ? '#37d6c2' : 'rgba(160,185,215,0.7)';
        ctx.fillText(it.bp.toFixed(1) + ' °C', lx + w * 0.76 - 8, ly + i * 30 + 17);
      });

      mBP.set(iso.bp.toFixed(1));
      mF.set(group === 'c4' ? 'C₄H₁₀' : group === 'c5' ? 'C₅H₁₂' : 'C₆H₁₄');
      mN.set(String(list.length));
    }

    api.setTakeaway(api.t(
      '<b>الخلاصة:</b> الصيغة الجزيئية مش بتحدد المادة لوحدها. الشكل بيحدد التلامس بين الجزيئات، وده بيحدد درجة الغليان — وده فرق كيميائي حقيقي بنفس الذرات.',
      '<b>Takeaway:</b> A molecular formula does not fix the substance. Shape sets how molecules touch, and that sets the boiling point: a real chemical difference from identical atoms.'));

    api.anim(function (dt) { draw(); });
    draw();
  }
});
