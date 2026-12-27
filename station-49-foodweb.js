LAB.define({
  id: 'foodweb', num: 49,
  category: 'biology',
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M12 21V15M12 15L6 9M12 15l6-6"/><circle cx="12" cy="4" r="2"/><circle cx="5" cy="9" r="2"/><circle cx="19" cy="9" r="2"/></svg>',
  title: { ar: 'كل مستوى بياكل 10% من اللي قبله', en: 'Each level keeps about 10% of the one below' },
  subtitle: { ar: 'السلاسل الغذائية', en: 'Food webs' },
  card: { ar: 'قاعدة الـ 10%: 90% من الطاقة بتضيع في كل خطوة. عشان كده السلاسل الغذائية قصيرة، والقمة محتاجة مساحة ضخمة.', en: 'The 10% rule: nine tenths of the energy is lost at each step. That is why food chains are short and top predators need huge ranges.' },
  fact: {
    ar: 'من الطاقة اللي بتوصل لمستوى، حوالي 10% بس بتتحول لكتلة حية في المستوى اللي بعده (الباقي تنفّس وحرارة وفضلات). 10,000 كيلوجول من العشب بتدي 1,000 للحشائش، 100 للضفادع، 10 للثعابين، 1 للصقر. عشان كده الصقور أقل عددًا من العشب بآلاف المرات، واللحوم مكلفة بيئيًا أكثر من النبات.',
    en: 'Of the energy reaching a level, only about 10% becomes biomass in the next: the rest leaves as respiration, heat and waste. 10,000 kJ of grass gives 1,000 to grazers, 100 to frogs, 10 to snakes and 1 to a hawk. That is why hawks are thousands of times rarer than grass, and why meat costs far more land than plants.'
  },
  tryThis: {
    ar: '<b>جرّب:</b> نزّل الكفاءة لـ 5% وشوف المستوى الخامس بيبقى كام — السلسلة بتقف عند 3 أو 4 مستويات.',
    en: '<b>Try this:</b> drop efficiency to 5% and watch the fifth level: the chain stops at three or four.'
  },
  schematic: true,
  source: { label: 'Ecological efficiency — roughly 10% energy transfer between trophic levels', url: 'https://en.wikipedia.org/wiki/Ecological_efficiency' },

  init: function (api) {
    var st = api.stage({ ratio: 0.5 });
    var start = 100000, eff = 0.10;

    var mTop = api.metric({ label: { ar: 'طاقة المستوى الخامس', en: 'Energy at level 5' }, unit: 'kJ' });
    var mLev = api.metric({ label: { ar: 'مستويات فوق 1 kJ', en: 'Levels above 1 kJ' } });
    var mPct = api.metric({ label: { ar: 'المتبقي عند القمة', en: 'Left at the top' }, unit: '%' });

    api.ui.slider(api.panel, {
      label: { ar: 'طاقة المستوى الأول', en: 'Energy at level 1' }, min: 1000, max: 1000000, step: 1000, value: start,
      format: function (v) { return (v / 1000).toFixed(0) + ' ألف kJ'; }, oninput: function (v) { start = v; draw(); }
    });
    api.ui.slider(api.panel, {
      label: { ar: 'كفاءة النقل', en: 'Transfer efficiency' }, min: 0.03, max: 0.25, step: 0.01, value: eff,
      format: function (v) { return (v * 100).toFixed(0) + '%'; }, oninput: function (v) { eff = v; draw(); }
    });

    function level(n) { return start * Math.pow(eff, n - 1); }

    function draw() {
      var ctx = st.ctx, w = st.w, h = st.h;
      ctx.clearRect(0, 0, w, h);
      var bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, '#050a14'); bg.addColorStop(1, '#03060c');
      ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);

      var names = [api.t('نبات', 'plants'), api.t('حشائش', 'grazers'), api.t('ضفادع', 'frogs'),
        api.t('ثعابين', 'snakes'), api.t('صقر', 'hawk')];
      var colors = ['rgba(90,200,120,0.85)', 'rgba(160,210,110,0.85)', 'rgba(247,178,63,0.85)',
        'rgba(220,140,90,0.85)', 'rgba(239,100,114,0.9)'];

      var baseY = h * 0.80, maxH = h * 0.52;
      var bw = Math.min(w * 0.12, 90), gap = bw * 0.35;
      var totalW = 5 * bw + 4 * gap;
      var ox = (w - totalW) / 2;

      for (var i = 1; i <= 5; i++) {
        var e = level(i);
        var frac = e / start;
        var bh = Math.max(3, maxH * frac);
        var x = ox + (i - 1) * (bw + gap);
        ctx.fillStyle = colors[i - 1];
        ctx.fillRect(x, baseY - bh, bw, bh);
        ctx.strokeStyle = 'rgba(255,255,255,0.12)';
        ctx.strokeRect(x, baseY - bh, bw, bh);

        ctx.fillStyle = 'rgba(190,210,235,0.9)';
        ctx.font = '600 10.5px "Noto Kufi Arabic",system-ui,sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(names[i - 1], x + bw / 2, baseY + 16);
        ctx.fillStyle = 'rgba(160,185,215,0.8)';
        ctx.font = '500 9.5px "Noto Kufi Arabic",system-ui,sans-serif';
        ctx.fillText(e >= 1000 ? (e / 1000).toFixed(1) + 'k' : e.toFixed(1), x + bw / 2, baseY + 30);
      }

      ctx.strokeStyle = 'rgba(120,160,200,0.3)';
      ctx.beginPath(); ctx.moveTo(ox - 10, baseY); ctx.lineTo(ox + totalW + 10, baseY); ctx.stroke();

      // شريط الفقد
      ctx.textAlign = 'left';
      ctx.fillStyle = 'rgba(160,185,215,0.85)';
      ctx.font = '600 11px "Noto Kufi Arabic",system-ui,sans-serif';
      ctx.fillText(api.t('كل خطوة: ' + (eff * 100).toFixed(0) + '% بيمر · ' + ((1 - eff) * 100).toFixed(0) + '% بيتحوّل حرارة وفضلات',
        'each step: ' + (eff * 100).toFixed(0) + '% passes · ' + ((1 - eff) * 100).toFixed(0) + '% leaves as heat and waste'),
        ox, h * 0.16);

      mTop.set(level(5).toFixed(2));
      var levels = 0;
      for (var k = 1; k <= 8; k++) if (level(k) >= 1) levels = k;
      mLev.set(String(levels));
      mPct.set((level(5) / start * 100).toFixed(3));
    }

    api.setTakeaway(api.t(
      '<b>الخلاصة:</b> الطاقة بتتضاءل بسرعة أُسّية عبر المستويات، فالسلسلة الغذائية بتبقى قصيرة والقمة نادرة. أكل مستوى أدنى بيوفّر أرض وطاقة أكتر بكتير.',
      '<b>Takeaway:</b> Energy shrinks exponentially up the levels, so food chains stay short and top predators stay rare. Eating lower on the chain saves land and energy by orders of magnitude.'));

    api.anim(function (dt) { draw(); });
    draw();
  }
});
