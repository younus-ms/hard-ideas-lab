LAB.define({
  id: 'selection', num: 50,
  category: 'biology',
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M3 20c3-2 4-8 6-12 1-2 3-2 4 0 2 4 3 10 8 12"/><path d="M8 14h8" opacity=".4"/></svg>',
  title: { ar: 'الانتقاء الطبيعي: تردّد الأليل بيتغير', en: 'Natural selection shifts allele frequencies' },
  subtitle: { ar: 'التطور', en: 'Evolution' },
  card: { ar: 'لو الأليل المتنحي بيقلل البقاء، تردّده q بينزل جيل ورا جيل — بسرعة في الأول وببطء بعدين.', en: 'If a recessive allele lowers survival, its frequency q falls generation after generation: fast at first, then slowly.' },
  fact: {
    ar: 'الانتقاء ضد المتماثل المتنحي بقوة s: q′ = q(1 − s·q)/(1 − s·q²). مع s = 0.5 وq = 0.5، q بينزل لـ 0.33 في جيل واحد. الأليل المتنحي النادر جدًا (q = 0.01) بيتنظف ببطء شديد لأن أغلب نسخه مستخبية في الحاملين (2pq) — عشان كده الأمراض المتنحية النادرة بتفضل موجودة. ده نموذج تعليمي بسيط: مفيش طفرات ولا انسياب جيني ولا اختيار على الحاملين.',
    en: 'Selection against the recessive homozygote with strength s: q′ = q(1 − s·q)/(1 − s·q²). At s = 0.5 and q = 0.5, q falls to 0.33 in one generation. A very rare recessive (q = 0.01) is cleaned out very slowly because most copies hide in carriers (2pq), which is why rare recessive diseases persist. This is a teaching model: no mutation, no gene flow, no selection on carriers.'
  },
  tryThis: {
    ar: '<b>جرّب:</b> خلّي q = 0.5 و s = 0.5 — التردد بينزل لـ 0.33 في جيل واحد، وبعدين التغيير بيبطأ.',
    en: '<b>Try this:</b> set q = 0.5 and s = 0.5: the frequency drops to 0.33 in one generation, then the change slows down.'
  },
  schematic: true,
  source: { label: 'Selection against a recessive homozygote — q′ = q(1 − sq)/(1 − sq²)', url: 'https://en.wikipedia.org/wiki/Natural_selection' },

  init: function (api) {
    var st = api.stage({ ratio: 0.5 });
    var q0 = 0.5, s = 0.5, gens = 100;

    var mQ = api.metric({ label: { ar: 'q بعد 25 جيل', en: 'q after 25 generations' } });
    var mH = api.metric({ label: { ar: 'جيل لنصف q', en: 'Generations to halve q' }, unit: 'جيل' });
    var mC = api.metric({ label: { ar: 'نسبة الحاملين', en: 'Carriers now' }, unit: '%' });

    api.ui.slider(api.panel, {
      label: { ar: 'التردد الابتدائي q', en: 'Starting frequency q' }, min: 0.01, max: 0.9, step: 0.01, value: q0,
      format: function (v) { return v.toFixed(2); }, oninput: function (v) { q0 = v; draw(); }
    });
    api.ui.slider(api.panel, {
      label: { ar: 'قوة الانتقاء s', en: 'Selection strength s' }, min: 0, max: 0.9, step: 0.05, value: s,
      format: function (v) { return v.toFixed(2); }, oninput: function (v) { s = v; draw(); }
    });

    // تتبّع التردد عبر الأجيال: كل جيل بيطبّق معادلة الانتقاء
    function series() {
      var out = [q0], q = q0;
      for (var g = 0; g < gens; g++) {
        q = q * (1 - s * q) / (1 - s * q * q);
        out.push(q);
      }
      return out;
    }

    function draw() {
      var ctx = st.ctx, w = st.w, h = st.h;
      ctx.clearRect(0, 0, w, h);
      var bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, '#050a14'); bg.addColorStop(1, '#03060c');
      ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);

      var data = series();
      var gx0 = w * 0.12, gx1 = w * 0.94, gy0 = h * 0.82, gyT = h * 0.16;
      ctx.strokeStyle = 'rgba(120,160,200,0.3)';
      ctx.beginPath(); ctx.moveTo(gx0, gy0); ctx.lineTo(gx1, gy0); ctx.moveTo(gx0, gy0); ctx.lineTo(gx0, gyT); ctx.stroke();

      ctx.beginPath();
      data.forEach(function (q, g) {
        var px = gx0 + (g / gens) * (gx1 - gx0);
        var py = gy0 - q * (gy0 - gyT);
        if (g === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      });
      ctx.strokeStyle = '#37d6c2'; ctx.lineWidth = 2.4; ctx.stroke();

      // نصف القيمة الابتدائية
      ctx.setLineDash([3, 4]);
      ctx.strokeStyle = 'rgba(247,178,63,0.5)';
      ctx.beginPath(); ctx.moveTo(gx0, gy0 - (q0 / 2) * (gy0 - gyT)); ctx.lineTo(gx1, gy0 - (q0 / 2) * (gy0 - gyT)); ctx.stroke();
      ctx.setLineDash([]);

      ctx.font = '600 10.5px "Noto Kufi Arabic",system-ui,sans-serif';
      ctx.fillStyle = 'rgba(150,175,205,0.85)';
      ctx.textAlign = 'left';
      ctx.fillText('q = 1', gx0 - 6, gyT - 6);
      ctx.fillText('q = 0', gx0 - 6, gy0 + 14);
      ctx.textAlign = 'right';
      ctx.fillText(api.t('الأجيال', 'generations'), gx1, gy0 + 20);

      // سهم نزول
      ctx.fillStyle = 'rgba(239,100,114,0.85)';
      ctx.textAlign = 'left';
      ctx.fillText(api.t('الانتقاء ضد aa', 'selection against aa'), gx0 + 10, gyT + 6);

      var after25 = data[25];
      mQ.set(after25.toFixed(3));
      var half = data.findIndex(function (q) { return q <= q0 / 2; });
      mH.set(half > 0 ? String(half) : '>100');
      mC.set((2 * q0 * (1 - q0) * 100).toFixed(0));
    }

    api.setTakeaway(api.t(
      '<b>الخلاصة:</b> الانتقاء بيغيّر الترددات مش الأفراد، وأثره بيضعف كل ما الأليل يبقى نادر لأن معظم نسخه مستخبية في الحاملين. ده اللي بيخلّي الأمراض المتنحية النادرة صعبة الإزالة.',
      '<b>Takeaway:</b> Selection changes frequencies, not individuals, and its power fades as an allele becomes rare because most copies hide in carriers. That is what makes rare recessive diseases so hard to remove.'));

    api.anim(function (dt) { draw(); });
    draw();
  }
});
