LAB.define({
  id: 'genetics', num: 45,
  category: 'biology',
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M9 3v18"/></svg>',
  title: { ar: 'مربع بانيت: الاحتمال مش النتيجة', en: 'A Punnett square gives odds, not outcomes' },
  subtitle: { ar: 'الوراثة', en: 'Genetics' },
  card: { ar: 'من Aa × Aa: 25% AA، 50% Aa، 25% aa — يعني 3:1 في الشكل الخارجي، و25% احتمال إن الطفل مصاب.', en: 'From Aa × Aa: 25% AA, 50% Aa, 25% aa, a 3:1 ratio in appearance and a 25% chance of an affected child.' },
  fact: {
    ar: 'كل أب بيدي أليل واحد لكل ابن. Aa × Aa بيدي 1 AA : 2 Aa : 1 aa — النسبة 3:1 في الصفة الظاهرة، لكن نص الأبناء حاملين. Aa × aa بيدي 1:1 (50% مصاب). في الأمراض المتنحية زي التليف الكيسي، الأليل المتنحي نادر (q ≈ 0.02)، فحاملان بدون أعراض بيعملوا طفل مصاب باحتمال 25% لكل حمل — وده اللي بيفاجئ الناس.',
    en: 'Each parent passes one allele. Aa × Aa gives 1 AA : 2 Aa : 1 aa, a 3:1 ratio in appearance with half the children carriers. Aa × aa gives 1:1, so half are affected. For a recessive disease such as cystic fibrosis the allele is rare (q ≈ 0.02), so two unaffected carriers still face a 25% chance per pregnancy, which is what surprises families.'
  },
  tryThis: {
    ar: '<b>جرّب:</b> اختار Aa × aa وشوف النسبة بتبقى 50% — نفس الجينات، احتمال مختلف تمامًا.',
    en: '<b>Try this:</b> pick Aa × aa and watch the ratio become 50%: the same genes, a completely different probability.'
  },
  schematic: true,
  source: { label: 'Monohybrid cross — 1:2:1 genotype, 3:1 phenotype; autosomal recessive inheritance', url: 'https://en.wikipedia.org/wiki/Punnett_square' },

  init: function (api) {
    var st = api.stage({ ratio: 0.5 });
    var p1 = 'Aa', p2 = 'Aa';

    var mG = api.metric({ label: { ar: 'نسبة الأنماط الجينية', en: 'Genotype ratio' } });
    var mP = api.metric({ label: { ar: 'الصفة الظاهرة', en: 'Phenotype' } });
    var mC = api.metric({ label: { ar: 'احتمال حامل', en: 'Carrier chance' }, unit: '%' });

    api.ui.segmented(api.panel, {
      label: { ar: 'الأب الأول', en: 'First parent' }, value: 'Aa',
      options: [
        { value: 'AA', label: { ar: 'AA', en: 'AA' } },
        { value: 'Aa', label: { ar: 'Aa', en: 'Aa' } },
        { value: 'aa', label: { ar: 'aa', en: 'aa' } }
      ],
      onchange: function (v) { p1 = v; draw(); }
    });
    api.ui.segmented(api.panel, {
      label: { ar: 'الأب التاني', en: 'Second parent' }, value: 'Aa',
      options: [
        { value: 'AA', label: { ar: 'AA', en: 'AA' } },
        { value: 'Aa', label: { ar: 'Aa', en: 'Aa' } },
        { value: 'aa', label: { ar: 'aa', en: 'aa' } }
      ],
      onchange: function (v) { p2 = v; draw(); }
    });

    function combos() {
      var out = [];
      [p1[0], p1[1]].forEach(function (a) {
        [p2[0], p2[1]].forEach(function (b) {
          var g = [a, b].sort().join('');
          out.push(g === 'aA' ? 'Aa' : g);
        });
      });
      return out;
    }

    function draw() {
      var ctx = st.ctx, w = st.w, h = st.h;
      ctx.clearRect(0, 0, w, h);
      var bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, '#050a14'); bg.addColorStop(1, '#03060c');
      ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);

      var cs = Math.min(w * 0.16, h * 0.22);
      var ox = w * 0.30, oy = h * 0.20;
      var cs2 = combos();

      // رؤوس الأعمدة والصفوف
      ctx.font = '700 14px "Noto Kufi Arabic",system-ui,sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = 'rgba(160,185,215,0.9)';
      ctx.fillText(p1[0], ox + cs * 0.5, oy - 10);
      ctx.fillText(p1[1], ox + cs * 1.5, oy - 10);
      ctx.textAlign = 'right';
      ctx.fillText(p2[0], ox - 10, oy + cs * 0.5 + 5);
      ctx.fillText(p2[1], ox - 10, oy + cs * 1.5 + 5);

      for (var i = 0; i < 4; i++) {
        var row = Math.floor(i / 2), col = i % 2;
        var x = ox + col * cs, y = oy + row * cs;
        var g = cs2[i];
        var dom = g.indexOf('A') >= 0;
        ctx.fillStyle = dom ? 'rgba(55,214,194,0.16)' : 'rgba(239,100,114,0.18)';
        ctx.fillRect(x, y, cs, cs);
        ctx.strokeStyle = 'rgba(160,185,215,0.35)';
        ctx.strokeRect(x, y, cs, cs);
        ctx.fillStyle = dom ? '#37d6c2' : '#ef6472';
        ctx.font = '700 15px "Noto Kufi Arabic",system-ui,sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(g, x + cs / 2, y + cs / 2 + 5);
      }

      // الإحصاء
      var counts = { AA: 0, Aa: 0, aa: 0 };
      cs2.forEach(function (g) { counts[g] = (counts[g] || 0) + 1; });
      var dominant = counts.AA + counts.Aa;

      var bx = w * 0.68, by = h * 0.24, bw = w * 0.24;
      var rows = [
        { k: 'AA', v: counts.AA / 4, c: 'rgba(55,214,194,0.9)' },
        { k: 'Aa', v: counts.Aa / 4, c: 'rgba(55,214,194,0.55)' },
        { k: 'aa', v: counts.aa / 4, c: 'rgba(239,100,114,0.85)' }
      ];
      rows.forEach(function (row, i) {
        var y = by + i * 46;
        ctx.fillStyle = 'rgba(255,255,255,0.06)';
        ctx.fillRect(bx, y, bw, 14);
        ctx.fillStyle = row.c;
        ctx.fillRect(bx, y, bw * row.v, 14);
        ctx.fillStyle = 'rgba(180,200,225,0.9)';
        ctx.font = '600 11px "Noto Kufi Arabic",system-ui,sans-serif';
        ctx.textAlign = 'left';
        ctx.fillText(row.k + '  ' + (row.v * 100).toFixed(0) + '%', bx, y + 30);
      });

      ctx.textAlign = 'left';
      ctx.fillStyle = 'rgba(160,185,215,0.8)';
      ctx.font = '600 11px "Noto Kufi Arabic",system-ui,sans-serif';
      ctx.fillText(api.t('الصفة السائدة: ' + (dominant / 4 * 100).toFixed(0) + '% · المتنحية: ' + (counts.aa / 4 * 100).toFixed(0) + '%',
        'dominant: ' + (dominant / 4 * 100).toFixed(0) + '% · recessive: ' + (counts.aa / 4 * 100).toFixed(0) + '%'),
        ox, oy + cs * 2 + 26);

      mG.set('AA ' + (counts.AA / 4 * 100).toFixed(0) + '% · Aa ' + (counts.Aa / 4 * 100).toFixed(0) + '% · aa ' + (counts.aa / 4 * 100).toFixed(0) + '%');
      mP.set(dominant / 4 * 100 + ' : ' + counts.aa / 4 * 100);
      mC.set(((counts.Aa / 4) * 100).toFixed(0));
    }

    api.setTakeaway(api.t(
      '<b>الخلاصة:</b> المربع بيدي احتمالات لكل حمل، مش ضمان. حاملان بدون أعراض عندهم 25% لكل طفل — والاحتمال بيتكرر مع كل حمل من جديد.',
      '<b>Takeaway:</b> The square gives odds per pregnancy, not a guarantee. Two unaffected carriers face 25% for each child, and the odds reset with every pregnancy.'));

    api.anim(function (dt) { draw(); });
    draw();
  }
});
