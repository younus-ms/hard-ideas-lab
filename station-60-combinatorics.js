LAB.define({
  id: 'combinatorics', num: 60,
  category: 'maths',
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><circle cx="6" cy="7" r="2"/><circle cx="12" cy="7" r="2"/><circle cx="18" cy="7" r="2"/><circle cx="6" cy="16" r="2"/><circle cx="12" cy="16" r="2"/><circle cx="18" cy="16" r="2"/></svg>',
  title: { ar: 'الترتيب ولا الاختيار؟ فرق بين رقم ورقم', en: 'Order or selection? A difference that explodes' },
  subtitle: { ar: 'التباديل والتوافيق', en: 'Permutations and combinations' },
  card: { ar: 'لو الترتيب مهم: nPr = n!/(n−r)!. لو مش مهم: nCr = n!/(r!(n−r)!). نفس الأرقام، فرق كبير جدًا.', en: 'If order matters: nPr = n!/(n−r)!. If it does not: nCr = n!/(r!(n−r)!). The same numbers, a very different count.' },
  fact: {
    ar: 'التبديل nPr بيرتّب r عنصر مختارين من n، والتوفيق nCr بيختار نفس العناصر من غير ترتيب — الفرق بينهم r! (عدد ترتيبات الاختيار الواحد). 6/49 في اليانصيب: C(49,6) = 13,983,816 احتمال، فشراء تذكرة واحدة احتمال الفوز 1 من 14 مليون تقريبًا. رقم سري من 4 خانات: 10⁴ = 10,000 احتمال. لو الباسوورد 8 حروف من 26 (حروف صغيرة فقط) وترتيب مهم: 26⁸ ≈ 2.1×10^11. اختيار 11 لاعب من 16: C(16,11) = 4,368، لكن ترتيبهم في الملعب P(16,11) ≈ 1.6×10^10.',
    en: 'A permutation nPr arranges r items chosen from n; a combination nCr chooses the same items without order, and the two differ by r!, the number of orderings of one selection. A 6/49 lottery has C(49,6) = 13,983,816 outcomes, so one ticket wins about 1 time in 14 million. A four-digit PIN has 10⁴ = 10,000 possibilities. An eight-letter password over 26 letters, order counted, has 26⁸ ≈ 2.1×10^11. Picking 11 players from 16 gives C(16,11) = 4,368 choices, but arranging them on the pitch gives P(16,11) ≈ 1.6×10^10.'
  },
  tryThis: {
    ar: '<b>جرّب:</b> خلّي n = 49 وr = 6 وشوف الفرق بين P وC — ده نفس الفرق اللي بيفصل بين تذكرة يانصيب وشبكة أرقام.',
    en: '<b>Try this:</b> set n = 49 and r = 6 and compare P with C; that gap is the difference between a lottery and a keypad.'
  },
  schematic: false,
  source: { label: 'Permutation and combination — nPr = n!/(n−r)!, nCr = n!/(r!(n−r)!)', url: 'https://en.wikipedia.org/wiki/Combination' },

  init: function (api) {
    var st = api.stage({ ratio: 0.46 });
    var n = 10, r = 3, ordered = true;

    var mP = api.metric({ label: { ar: 'تبديل nPr', en: 'Permutations nPr' } });
    var mC = api.metric({ label: { ar: 'توفيق nCr', en: 'Combinations nCr' } });
    var mOdds = api.metric({ label: { ar: 'الاحتمال', en: 'Odds' } });

    api.ui.slider(api.panel, {
      label: { ar: 'الكل n', en: 'Total n' }, min: 3, max: 49, step: 1, value: n,
      format: function (v) { return String(v); }, oninput: function (v) { n = v; if (r > n) r = n; draw(); }
    });
    api.ui.slider(api.panel, {
      label: { ar: 'المختار r', en: 'Chosen r' }, min: 1, max: 10, step: 1, value: r,
      format: function (v) { return String(v); }, oninput: function (v) { r = Math.min(v, n); draw(); }
    });
    api.ui.toggle(api.panel, {
      label: { ar: 'الترتيب مهم؟', en: 'Order matters?' }, value: true,
      onLabel: { ar: 'مهم (تبديل)', en: 'yes (nPr)' }, offLabel: { ar: 'مش مهم (توفيق)', en: 'no (nCr)' },
      onchange: function (v) { ordered = v; draw(); }
    });

    // مضروب n بأعداد صحيحة آمنة (حتى 49! داخل حدود الدقة التقريبية)
    function fact(k) { var p = 1; for (var i = 2; i <= k; i++) p *= i; return p; }
    // nPr = n!/(n−r)!
    function nPr(a, b) { return fact(a) / fact(a - b); }
    // nCr = n!/(r!(n−r)!) — محسوب بضرب نسبي لتفادي الأعداد الضخمة
    function nCr(a, b) {
      var res = 1;
      for (var i = 0; i < b; i++) res = res * (a - i) / (i + 1);
      return Math.round(res);
    }

    function fmtBig(v) {
      if (!isFinite(v)) return '—';
      if (v >= 1e12) return v.toExponential(2).replace('e+', '×10^');
      return Math.round(v).toLocaleString('en-US');
    }

    function draw() {
      var ctx = st.ctx, w = st.w, h = st.h;
      ctx.clearRect(0, 0, w, h);
      var bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, '#050a14'); bg.addColorStop(1, '#03060c');
      ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);

      var P = nPr(n, r), C = nCr(n, r);

      // صف الدوائر: n عنصر، أول r منهم مختارين
      var padX = w * 0.08, top = h * 0.22;
      var perRow = Math.min(n, 14);
      var rad = Math.min(11, (w - padX * 2) / (perRow * 2.6));
      var gapX = rad * 2.6, gapY = rad * 3.0;
      for (var i = 0; i < n; i++) {
        var row = Math.floor(i / perRow), col = i % perRow;
        var cx = padX + rad + col * gapX;
        var cy = top + row * gapY;
        var chosen = i < r;
        ctx.beginPath();
        ctx.arc(cx, cy, rad, 0, Math.PI * 2);
        ctx.fillStyle = chosen ? 'rgba(247,178,63,0.85)' : 'rgba(120,150,185,0.18)';
        ctx.fill();
        ctx.strokeStyle = chosen ? '#f7b23f' : 'rgba(120,150,185,0.5)';
        ctx.lineWidth = 1;
        ctx.stroke();
      }

      // عمودان: تبديل مقابل توفيق (على مقياس لوغاريتمي لأن الفرق أُسّي)
      var bx0 = w * 0.18, bx1 = w * 0.62, by0 = h * 0.86, byT = h * 0.56;
      var lgP = Math.log10(Math.max(1, P)), lgC = Math.log10(Math.max(1, C));
      var lgMax = Math.max(lgP, 1);
      function Yb(lg) { return by0 - (lg / lgMax) * (by0 - byT); }
      var bw = (bx1 - bx0) * 0.28;

      ctx.fillStyle = 'rgba(239,100,114,0.7)';
      ctx.fillRect(bx0, Yb(lgP), bw, by0 - Yb(lgP));
      ctx.fillStyle = 'rgba(55,214,194,0.75)';
      ctx.fillRect(bx0 + bw * 1.7, Yb(lgC), bw, by0 - Yb(lgC));

      ctx.font = '600 10.5px "Noto Kufi Arabic",system-ui,sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = 'rgba(239,100,114,0.95)';
      ctx.fillText('nPr', bx0 + bw / 2, by0 + 16);
      ctx.fillStyle = 'rgba(55,214,194,0.95)';
      ctx.fillText('nCr', bx0 + bw * 1.7 + bw / 2, by0 + 16);

      ctx.textAlign = 'left';
      ctx.fillStyle = 'rgba(160,185,215,0.7)';
      ctx.fillText(api.t('المقياس اللوغاريتمي', 'log scale'), bx0, byT - 8);

      // النتيجة المختارة
      ctx.font = '700 14px "Noto Kufi Arabic",system-ui,sans-serif';
      ctx.fillStyle = ordered ? 'rgba(239,100,114,0.95)' : 'rgba(55,214,194,0.95)';
      ctx.fillText(api.t(ordered ? 'الترتيب مهم: nPr = ' + fmtBig(P) : 'الترتيب مش مهم: nCr = ' + fmtBig(C),
                         ordered ? 'order matters: nPr = ' + fmtBig(P) : 'order does not matter: nCr = ' + fmtBig(C)),
                   w * 0.08, h * 0.46);

      mP.set(fmtBig(P));
      mC.set(fmtBig(C));
      mOdds.set('1 : ' + fmtBig(ordered ? P : C));
    }

    api.setTakeaway(api.t(
      '<b>الخلاصة:</b> الترتيب بيضرب النتيجة في r! — يعني 6! = 720 ضعف. الفرق بين «أختار 6 أرقام» و«أرتّب 6 أرقام» هو كل حظك في اليانصيب.',
      '<b>Takeaway:</b> Order multiplies the count by r!, so 6! = 720 times. The gap between choosing six numbers and arranging six numbers is your entire lottery odds.'));

    api.anim(function () { draw(); });
    draw();
  }
});
