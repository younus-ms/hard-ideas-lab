LAB.define({
  id: 'periodic', num: 36,
  category: 'chemistry',
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><rect x="3" y="3" width="5" height="5"/><rect x="10" y="3" width="5" height="5"/><rect x="17" y="3" width="4" height="5"/><rect x="3" y="10" width="5" height="5"/><rect x="10" y="10" width="5" height="5"/></svg>',
  title: { ar: 'الجدول الدوري مش قائمة — اتجاهات', en: 'The periodic table is trends, not a list' },
  subtitle: { ar: 'الجدول الدوري', en: 'Periodic table' },
  card: { ar: 'عبر الدورة: الذرة بتصغر وطاقة التأين بتزيد. تحت في المجموعة: الذرة بتكبر وطاقة التأين بتقل. نفس السبب: الشحنة النووية والحجب.', en: 'Across a period atoms shrink and ionisation energy rises; down a group atoms grow and ionisation energy falls. One cause: nuclear charge against shielding.' },
  fact: {
    ar: 'نصف القطر التساهمي (pm) وطاقة التأين الأولى (kJ/mol): H 53/1312، Li 167/520، C 77/1086، F 71/1681، Ne 38/2081، Na 190/496، Cl 79/1251، K 243/419. الصوديوم أكبر من الكلور رغم إنه أخف؟ لأ — الصوديوم في دورة جديدة، فالإلكترون الخارجي بعيد ومحجوب؛ والكلور بيسحب إلكتروناته بقوة أكبر. عشان كده الصوديوم بيدي إلكترون والكلور بياخد.',
    en: 'Covalent radius (pm) and first ionisation energy (kJ/mol): H 53/1312, Li 167/520, C 77/1086, F 71/1681, Ne 38/2081, Na 190/496, Cl 79/1251, K 243/419. Sodium is far larger than chlorine despite being lighter: it starts a new shell, so its outer electron sits far out and shielded, while chlorine pulls its electrons in harder. That is why sodium gives an electron away and chlorine takes one.'
  },
  tryThis: {
    ar: '<b>جرّب:</b> امشي من Na لـ Cl في نفس الدورة وشوف النصف قطر بينزل من 190 لـ 79 بينما طاقة التأين بتطلع.',
    en: '<b>Try this:</b> walk from Na to Cl across one period: the radius falls from 190 to 79 while the ionisation energy climbs.'
  },
  schematic: true,
  source: { label: 'Atomic radii (Cordero covalent) and first ionisation energies (NIST)', url: 'https://en.wikipedia.org/wiki/Periodic_trends' },

  init: function (api) {
    var st = api.stage({ ratio: 0.5 });
    // [الرمز، نصف القطر pm، طاقة التأين الأولى kJ/mol]
    var ELS = [
      ['H', 53, 1312], ['He', 31, 2372],
      ['Li', 167, 520], ['Be', 112, 899], ['B', 87, 801], ['C', 77, 1086], ['N', 75, 1402],
      ['O', 73, 1314], ['F', 71, 1681], ['Ne', 38, 2081],
      ['Na', 190, 496], ['Mg', 145, 738], ['Al', 118, 578], ['Si', 111, 786], ['P', 98, 1012],
      ['S', 88, 1000], ['Cl', 79, 1251], ['Ar', 71, 1521],
      ['K', 243, 419], ['Ca', 194, 590]
    ];
    var idx = 0;

    var mR = api.metric({ label: { ar: 'نصف القطر', en: 'Radius' }, unit: 'pm' });
    var mIE = api.metric({ label: { ar: 'طاقة التأين', en: 'Ionisation energy' }, unit: 'kJ/mol' });
    var mSym = api.metric({ label: { ar: 'العنصر', en: 'Element' } });

    api.ui.slider(api.panel, {
      label: { ar: 'العنصر (العدد الذري)', en: 'Element (atomic number)' }, min: 1, max: 20, step: 1, value: 1,
      format: function (v) { return v + ' — ' + ELS[v - 1][0]; },
      oninput: function (v) { idx = v - 1; draw(); }
    });

    function draw() {
      var ctx = st.ctx, w = st.w, h = st.h;
      ctx.clearRect(0, 0, w, h);
      var bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, '#050a14'); bg.addColorStop(1, '#03060c');
      ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);

      var el = ELS[idx];
      // مخطط مبعثر: نصف القطر أفقي، طاقة التأين رأسي
      var gx0 = w * 0.12, gx1 = w * 0.94, gy0 = h * 0.82, gyT = h * 0.14;
      ctx.strokeStyle = 'rgba(120,160,200,0.3)';
      ctx.beginPath(); ctx.moveTo(gx0, gy0); ctx.lineTo(gx1, gy0); ctx.moveTo(gx0, gy0); ctx.lineTo(gx0, gyT); ctx.stroke();

      var rMax = 260, ieMax = 2500;
      ELS.forEach(function (e, i) {
        var px = gx0 + (e[1] / rMax) * (gx1 - gx0);
        var py = gy0 - (e[2] / ieMax) * (gy0 - gyT);
        var on = i === idx;
        ctx.beginPath(); ctx.arc(px, py, on ? 7 : 3.5, 0, Math.PI * 2);
        ctx.fillStyle = on ? '#37d6c2' : 'rgba(120,160,200,0.55)';
        ctx.fill();
        if (on) {
          ctx.strokeStyle = 'rgba(55,214,194,0.45)';
          ctx.beginPath(); ctx.arc(px, py, 13, 0, Math.PI * 2); ctx.stroke();
        }
        ctx.font = (on ? '700 ' : '500 ') + '10px "Noto Kufi Arabic",system-ui,sans-serif';
        ctx.fillStyle = on ? '#eaf1fa' : 'rgba(150,175,205,0.7)';
        ctx.textAlign = 'center';
        ctx.fillText(e[0], px, py - (on ? 16 : 8));
      });

      ctx.textAlign = 'left';
      ctx.fillStyle = 'rgba(150,175,205,0.8)';
      ctx.font = '600 10.5px "Noto Kufi Arabic",system-ui,sans-serif';
      ctx.fillText(api.t('نصف القطر (pm) ←', 'radius (pm) →'), gx1 - 120, gy0 + 20);
      ctx.save();
      ctx.translate(gx0 - 42, (gy0 + gyT) / 2);
      ctx.rotate(-Math.PI / 2);
      ctx.textAlign = 'center';
      ctx.fillText(api.t('طاقة التأين (kJ/mol)', 'ionisation energy (kJ/mol)'), 0, 0);
      ctx.restore();

      mR.set(String(el[1]));
      mIE.set(String(el[2]));
      mSym.set(el[0]);
    }

    api.setTakeaway(api.t(
      '<b>الخلاصة:</b> الذرة اللي إلكترونها الخارجي قريب من النواة وغير محجوب بتمسكه بقوة: نصف قطر صغير وطاقة تأين عالية. الاتجاهات دي بتفسّر معظم الكيمياء.',
      '<b>Takeaway:</b> An atom whose outer electron sits close to the nucleus and is poorly shielded holds it tightly: small radius, high ionisation energy. Those trends explain most of chemistry.'));

    api.anim(function (dt) { draw(); });
    draw();
  }
});
