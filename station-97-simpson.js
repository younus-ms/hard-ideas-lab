LAB.define({
  id: 'simpson', num: 97,
  category: 'maths',
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M4 18L10 8l4 6 6-10"/><path d="M4 6h6M14 18h6" opacity=".4"/></svg>',
  title: { ar: 'إزاي B بيكسب وإنت أفضل منه في كل مجموعة', en: 'How B wins while you beat it everywhere' },
  subtitle: { ar: 'مفارقة سمبسون', en: "Simpson's paradox" },
  card: { ar: 'لو مجموعة نجحت في الحالات الخفيفة والشديدة، مش شرط تنجح في الإجمالي — لأن توزيع الحالات بين المجموعتين بيقلب النتيجة.', en: 'Winning in both mild and severe cases does not guarantee winning overall, because how the cases are split between groups flips the total.' },
  fact: {
    ar: 'خد مثال حقيقي: علاج A بينجح 90% في الحالات الخفيفة و60% في الشديدة، وعلاج B بينجح 80% و50% — يعني A أحسن في الحالتين. لكن لو A اتعامل مع 100 حالة خفيفة و400 شديدة، وB مع 400 خفيفة و100 شديدة: A = (90 + 240)/500 = 66%، وB = (320 + 50)/500 = 74%. B كسب الإجمالي رغم إنه خسر كل مجموعة. السبب: A أخد نسبة أكبر من الحالات الصعبة. الدرس: الإجمالي بيخفي التوزيع، ولازم تقارن داخل المجموعات المتشابهة (stratify) مش على الإجمالي.',
    en: 'Take a concrete case: treatment A succeeds in 90% of mild and 60% of severe cases, while B succeeds in 80% and 50%, so A is better in both. But if A handled 100 mild and 400 severe cases while B handled 400 mild and 100 severe: A = (90 + 240)/500 = 66%, B = (320 + 50)/500 = 74%. B wins overall while losing every subgroup. The reason is that A took a larger share of the hard cases. The lesson: a total hides the mix, so compare inside similar groups (stratify) rather than on the total.'
  },
  tryThis: {
    ar: '<b>جرّب:</b> حرّك عدد الحالات الشديدة اللي بتروح لـ A — عند نقطة معينة الإجمالي بيتقلب وB بيسبق، مع إن A لسه أحسن في المجموعتين.',
    en: '<b>Try this:</b> move how many severe cases go to A. At some point the totals flip and B leads, even though A still wins both subgroups.'
  },
  schematic: false,
  source: { label: "Simpson's paradox — Wikipedia", url: 'https://en.wikipedia.org/wiki/Simpson%27s_paradox' },

  init: function (api) {
    var st = api.stage({ ratio: 0.46 });
    var severeA = 400; // عدد الحالات الشديدة اللي بتتعالج بـ A من أصل 500

    var mA = api.metric({ label: { ar: 'إجمالي A', en: 'A overall' }, unit: '%' });
    var mB = api.metric({ label: { ar: 'إجمالي B', en: 'B overall' }, unit: '%' });
    var mVerdict = api.metric({ label: { ar: 'الحكم', en: 'Verdict' } });

    api.ui.slider(api.panel, {
      label: { ar: 'الحالات الشديدة اللي أخدها A', en: 'Severe cases given to A' }, min: 0, max: 500, step: 10, value: severeA,
      format: function (v) { return v + ' من 500'; }, oninput: function (v) { severeA = v; draw(); }
    });

    // نسب النجاح داخل كل مجموعة (ثابتة: A أحسن في الحالتين)
    var MILD_A = 0.90, MILD_B = 0.80, SEV_A = 0.60, SEV_B = 0.50;
    var TOTAL = 500;

    function calc() {
      var sA = severeA, mA_ = TOTAL - severeA;   // خفيفة A
      var sB = TOTAL - severeA, mB_ = severeA;   // B بياخد الباقي
      var succA = MILD_A * mA_ + SEV_A * sA;
      var succB = MILD_B * mB_ + SEV_B * sB;
      return {
        sA: sA, mA: mA_, sB: sB, mB: mB_,
        aOverall: succA / TOTAL, bOverall: succB / TOTAL
      };
    }

    function draw() {
      var ctx = st.ctx, w = st.w, h = st.h;
      ctx.clearRect(0, 0, w, h);
      var bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, '#050a14'); bg.addColorStop(1, '#03060c');
      ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);

      var c = calc();
      // أربع مجموعات + إجماليين: كل شريط من 0 لـ 100%
      var bars = [
        { label: api.t('A خفيفة', 'A mild'), v: MILD_A, tone: 'rgba(55,214,194,0.8)' },
        { label: api.t('B خفيفة', 'B mild'), v: MILD_B, tone: 'rgba(120,150,185,0.6)' },
        { label: api.t('A شديدة', 'A severe'), v: SEV_A, tone: 'rgba(55,214,194,0.8)' },
        { label: api.t('B شديدة', 'B severe'), v: SEV_B, tone: 'rgba(120,150,185,0.6)' }
      ];
      var bx0 = w * 0.30, bx1 = w * 0.72;
      var rowH = h * 0.10, top = h * 0.10;
      for (var i = 0; i < bars.length; i++) {
        var y = top + i * rowH, bh = rowH * 0.62;
        ctx.fillStyle = 'rgba(120,150,185,0.10)'; ctx.fillRect(bx0, y, bx1 - bx0, bh);
        ctx.fillStyle = bars[i].tone; ctx.fillRect(bx0, y, (bars[i].v) * (bx1 - bx0), bh);
        ctx.font = '600 10.5px "Noto Kufi Arabic",system-ui,sans-serif';
        ctx.textAlign = 'right'; ctx.fillStyle = 'rgba(200,215,235,0.85)';
        ctx.fillText(bars[i].label, bx0 - 10, y + bh * 0.72);
        ctx.textAlign = 'left'; ctx.fillStyle = 'rgba(230,240,255,0.95)';
        ctx.font = '700 10px ui-monospace,monospace';
        ctx.fillText((bars[i].v * 100).toFixed(0) + '%', bx0 + bars[i].v * (bx1 - bx0) + 6, y + bh * 0.72);
      }

      // الإجماليان في عمود منفصل
      var tx0 = w * 0.78, tw = w * 0.16;
      var totals = [
        { label: 'A', v: c.aOverall, tone: c.aOverall >= c.bOverall ? 'rgba(91,217,122,0.85)' : 'rgba(55,214,194,0.55)' },
        { label: 'B', v: c.bOverall, tone: c.bOverall > c.aOverall ? 'rgba(91,217,122,0.85)' : 'rgba(120,150,185,0.55)' }
      ];
      for (var k = 0; k < totals.length; k++) {
        var ty = top + k * rowH * 2, th = rowH * 1.4;
        ctx.fillStyle = 'rgba(120,150,185,0.10)'; ctx.fillRect(tx0, ty, tw, th);
        ctx.fillStyle = totals[k].tone;
        ctx.fillRect(tx0, ty + th * (1 - totals[k].v), tw, th * totals[k].v);
        ctx.textAlign = 'center'; ctx.fillStyle = 'rgba(230,240,255,0.95)';
        ctx.font = '700 11px ui-monospace,monospace';
        ctx.fillText(totals[k].label + ' ' + (totals[k].v * 100).toFixed(0) + '%', tx0 + tw / 2, ty - 6);
      }
      ctx.font = '600 10px "Noto Kufi Arabic",system-ui,sans-serif';
      ctx.fillStyle = 'rgba(160,185,215,0.7)';
      ctx.fillText(api.t('الإجمالي', 'overall'), tx0 + tw / 2, top + rowH * 4 + 10);

      ctx.textAlign = 'left';
      ctx.fillStyle = 'rgba(160,185,215,0.6)';
      ctx.fillText(api.t('A أخد ' + c.sA + ' شديدة و' + c.mA + ' خفيفة · B أخد ' + c.sB + ' شديدة و' + c.mB + ' خفيفة',
                         'A took ' + c.sA + ' severe and ' + c.mA + ' mild; B took ' + c.sB + ' severe and ' + c.mB + ' mild'),
                   w * 0.10, h * 0.90);

      mA.set((c.aOverall * 100).toFixed(0));
      mB.set((c.bOverall * 100).toFixed(0));
      mVerdict.set(c.bOverall > c.aOverall ? api.t('B كسب الإجمالي', 'B wins overall') : api.t('A كسب الإجمالي', 'A wins overall'));
      mVerdict.tone(c.bOverall > c.aOverall ? '#f7b23f' : '#37d6c2');
    }

    api.setTakeaway(api.t(
      '<b>الخلاصة:</b> الإجمالي بيخفي التوزيع. لو المجموعتين مختلفتين في الخلطة، قارن جوّه كل مجموعة — مش على الرقم الكلي.',
      '<b>Takeaway:</b> A total hides the mix. When two groups differ in composition, compare inside each group, not on the overall number.'));

    api.anim(function () { draw(); });
    draw();
  }
});
