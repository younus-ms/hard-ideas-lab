LAB.define({
  id: 'solubility', num: 37,
  category: 'chemistry',
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M6 3h12l-2 9a4 4 0 0 1-8 0z"/><path d="M8 16h8"/><path d="M9 20h6"/></svg>',
  title: { ar: 'الذوبانية بتزيد بالحرارة — مش لكل حاجة', en: 'Solubility rises with heat — not for everything' },
  subtitle: { ar: 'المحاليل', en: 'Solutions' },
  card: { ar: 'نترات البوتاسيوم بتدوب 13 جم في 100 جم ماء عند 0 °م، و246 جم عند 100 °م. زوّد أكتر من الحد، الباقي بيترسّب.', en: 'Potassium nitrate dissolves 13 g per 100 g of water at 0 °C and 246 g at 100 °C. Add more than the limit and the rest settles out.' },
  fact: {
    ar: 'ذوبانية نترات البوتاسيوم في 100 جم ماء: 13.3 جم عند 0 °م، 31.6 عند 20، 63.9 عند 40، 110 عند 60، 169 عند 80، 246 عند 100. الغازات بالعكس: ذوبانية الأكسجين في الماء بتقل بالحرارة، وعشان كده الأسماك بتتعرض لخطر نقص الأكسجين في الماء الساخن. البلورات اللي بتترسّب عند التبريد هي أساس تنقية المواد بالتبلور.',
    en: 'Potassium nitrate solubility per 100 g of water: 13.3 g at 0 °C, 31.6 at 20, 63.9 at 40, 110 at 60, 169 at 80, 246 at 100. Gases go the other way: oxygen is less soluble in warm water, which is why fish risk suffocation in hot water. Crystals that settle on cooling are the basis of purification by recrystallisation.'
  },
  tryThis: {
    ar: '<b>جرّب:</b> حرارة 20 °م وأضف 60 جم — الحد 31.6 جم، فالباقي بيترسّب في القاع.',
    en: '<b>Try this:</b> at 20 °C add 60 g: the limit is 31.6 g, so the rest settles on the bottom.'
  },
  schematic: true,
  source: { label: 'Potassium nitrate solubility table (g per 100 g water, 0–100 °C)', url: 'https://en.wikipedia.org/wiki/Potassium_nitrate' },

  init: function (api) {
    var st = api.stage({ ratio: 0.48 });
    var T = 20, added = 30;
    // نقاط حقيقية: [حرارة °م، ذوبانية جم/100 جم ماء]
    var CURVE = [[0, 13.3], [20, 31.6], [40, 63.9], [60, 110], [80, 169], [100, 246]];

    var mLim = api.metric({ label: { ar: 'حد الذوبان', en: 'Solubility limit' }, unit: 'g' });
    var mDis = api.metric({ label: { ar: 'المذاب', en: 'Dissolved' }, unit: 'g' });
    var mState = api.metric({ label: { ar: 'الحالة', en: 'State' } });

    api.ui.slider(api.panel, {
      label: { ar: 'درجة الحرارة', en: 'Temperature' }, min: 0, max: 100, step: 1, value: T,
      format: function (v) { return v + ' °C'; }, oninput: function (v) { T = v; draw(); }
    });
    api.ui.slider(api.panel, {
      label: { ar: 'الكمية المضافة', en: 'Amount added' }, min: 5, max: 250, step: 5, value: added,
      format: function (v) { return v + ' g / 100 g ماء'; }, oninput: function (v) { added = v; draw(); }
    });

    // استيفاء خطي بين نقاط الجدول الحقيقية
    function limit(t) {
      for (var i = 0; i < CURVE.length - 1; i++) {
        if (t <= CURVE[i + 1][0]) {
          var a = CURVE[i], b = CURVE[i + 1];
          var f = (t - a[0]) / (b[0] - a[0]);
          return a[1] + f * (b[1] - a[1]);
        }
      }
      return CURVE[CURVE.length - 1][1];
    }

    function draw() {
      var ctx = st.ctx, w = st.w, h = st.h;
      ctx.clearRect(0, 0, w, h);
      var bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, '#050a14'); bg.addColorStop(1, '#03060c');
      ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);

      var lim = limit(T);
      var gx0 = w * 0.10, gx1 = w * 0.58, gy0 = h * 0.82, gyT = h * 0.16;
      ctx.strokeStyle = 'rgba(120,160,200,0.3)';
      ctx.beginPath(); ctx.moveTo(gx0, gy0); ctx.lineTo(gx1, gy0); ctx.moveTo(gx0, gy0); ctx.lineTo(gx0, gyT); ctx.stroke();

      ctx.beginPath();
      for (var t = 0; t <= 100; t += 1) {
        var px = gx0 + (t / 100) * (gx1 - gx0);
        var py = gy0 - (limit(t) / 250) * (gy0 - gyT);
        if (t === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.strokeStyle = '#f7b23f'; ctx.lineWidth = 2; ctx.stroke();

      // نقطة الحالة
      var cx = gx0 + (T / 100) * (gx1 - gx0);
      var cy = gy0 - (Math.min(added, 250) / 250) * (gy0 - gyT);
      ctx.beginPath(); ctx.arc(cx, cy, 5, 0, Math.PI * 2);
      ctx.fillStyle = added > lim ? '#ef6472' : '#37d6c2'; ctx.fill();

      ctx.font = '600 10.5px "Noto Kufi Arabic",system-ui,sans-serif';
      ctx.fillStyle = 'rgba(150,175,205,0.85)';
      ctx.textAlign = 'left';
      ctx.fillText('0 °C', gx0, gy0 + 18);
      ctx.textAlign = 'right';
      ctx.fillText('100 °C', gx1, gy0 + 18);
      ctx.fillText(api.t('الذوبانية جم/100 جم', 'solubility g/100 g'), gx1, gyT - 8);

      // كأس على اليمين
      var bx = w * 0.70, by = h * 0.28, bw = Math.min(w * 0.18, 110), bh = h * 0.44;
      ctx.strokeStyle = 'rgba(150,175,205,0.5)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(bx, by + bh); ctx.lineTo(bx + bw, by + bh); ctx.lineTo(bx + bw, by); ctx.stroke();
      var fillFrac = Math.min(1, added / 250);
      ctx.fillStyle = 'rgba(74,168,224,0.25)';
      ctx.fillRect(bx + 2, by + bh - (bh - 4) * fillFrac, bw - 4, (bh - 4) * fillFrac);
      var undissolved = Math.max(0, added - lim);
      if (undissolved > 0.5) {
        var layerH = Math.min(bh * 0.4, undissolved / 250 * bh);
        ctx.fillStyle = 'rgba(247,178,63,0.75)';
        ctx.fillRect(bx + 3, by + bh - layerH - 2, bw - 6, layerH);
      }
      ctx.fillStyle = 'rgba(160,185,215,0.9)';
      ctx.textAlign = 'center';
      ctx.fillText(api.t('مذاب', 'dissolved'), bx + bw / 2, by + bh + 18);
      if (undissolved > 0.5) ctx.fillText(api.t('راسب', 'settled'), bx + bw / 2, by + bh + 34);

      mLim.set(lim.toFixed(1));
      mDis.set(Math.min(added, lim).toFixed(1));
      var stt = undissolved > 0.5 ? api.t('مشبع براسب', 'saturated + solid') : api.t('غير مشبع', 'unsaturated');
      mState.set(stt);
      mState.tone(undissolved > 0.5 ? '#ef6472' : '#37d6c2');
    }

    api.setTakeaway(api.t(
      '<b>الخلاصة:</b> عند كل حرارة فيه حد أقصى للذوبان. فوق الحد المادة بتترسّب — وده اللي بيخلّي التبلور بالتبريد طريقة تنقية.',
      '<b>Takeaway:</b> Each temperature has a maximum. Past it the extra settles out, which is exactly what makes recrystallisation a purification method.'));

    api.anim(function (dt) { draw(); });
    draw();
  }
});
