LAB.define({
  id: 'entropy', num: 91,
  category: 'computing',
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M3 18c3 0 3-12 6-12s3 12 6 12 3-6 6-6"/></svg>',
  title: { ar: 'الإنتروبيا: كام بت محتاج فعلًا', en: 'Entropy: how many bits you really need' },
  subtitle: { ar: 'إنتروبيا شانون', en: 'Shannon entropy' },
  card: { ar: 'لو الرمز متوقّع، مش محتاج بتات كتير تنقله. الإنتروبيا هي أقل عدد بتات لكل رمز، وبتوصل لأقصاها لما كل الاحتمالات متساوية.', en: 'A predictable symbol needs few bits. Entropy is the minimum bits per symbol, and it peaks when every outcome is equally likely.' },
  fact: {
    ar: 'إنتروبيا شانون لرمزين باحتمال p و1−p هي H = −p log₂p − (1−p) log₂(1−p) بت. عند p = 0.5 (عملة عادلة) H = 1 بت بالظبط، وعند p = 0.9 بتنهار لـ 0.469 بت، وعند p = 0 أو 1 بتبقى صفر لأن النتيجة معروفة مسبقًا. ده مش تنظير: الإنتروبيا هي الحد الأدنى النظري لطول الترميز، فأي ضغط بيقترب منها (هوفمان، حسابي). نص إنجليزي إنتروبياه 1–1.5 بت للحرف من 8، وده اللي بيسمح بـ gzip 3:1. رسالة 1000 رمز بإنتروبيا 1 بت بتتخزن في 1000 بت بدل 8000.',
    en: 'The Shannon entropy of two symbols with probabilities p and 1-p is H = -p log2 p - (1-p) log2(1-p) bits. At p = 0.5, a fair coin, H is exactly 1 bit; at p = 0.9 it collapses to 0.469 bits; at 0 or 1 it is zero because the outcome is known. This is not theory: entropy is the lower bound on code length, and every compressor (Huffman, arithmetic coding) approaches it. English text carries 1 to 1.5 bits per character out of 8, which is what allows gzip to reach 3:1. A 1000-symbol message at 1 bit per symbol stores in 1000 bits instead of 8000.'
  },
  tryThis: {
    ar: '<b>جرّب:</b> حرّك الاحتمال من 50% لـ 95% وشوف الإنتروبيا بتنزل — كل ما النتيجة متوقعة أكتر، كل ما محتاج بتات أقل.',
    en: '<b>Try this:</b> move the probability from 50% to 95% and watch entropy fall: the more predictable the outcome, the fewer bits it costs.'
  },
  schematic: false,
  source: { label: 'Entropy (information theory) — Wikipedia', url: 'https://en.wikipedia.org/wiki/Entropy_(information_theory)' },

  init: function (api) {
    var st = api.stage({ ratio: 0.50 });
    var pct = 50; // احتمال الرمز الأول بالنسبة المئوية

    var mH = api.metric({ label: { ar: 'الإنتروبيا', en: 'Entropy' }, unit: 'بت/رمز' });
    var mBits = api.metric({ label: { ar: 'رسالة 1000 رمز', en: '1000 symbols' }, unit: 'بت' });
    var mSave = api.metric({ label: { ar: 'الوفر', en: 'Saving' }, unit: '%' });

    api.ui.slider(api.panel, {
      label: { ar: 'احتمال الرمز الأول', en: 'Probability of symbol A' }, min: 1, max: 99, step: 1, value: pct,
      format: function (v) { return v + '%'; }, oninput: function (v) { pct = v; draw(); }
    });

    // إنتروبيا ثنائية بالبت: H = −p·log2(p) − (1−p)·log2(1−p)
    function H(p) {
      if (p <= 0 || p >= 1) return 0;
      return -p * Math.log2(p) - (1 - p) * Math.log2(1 - p);
    }

    function draw() {
      var ctx = st.ctx, w = st.w, h = st.h;
      ctx.clearRect(0, 0, w, h);
      var bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, '#050a14'); bg.addColorStop(1, '#03060c');
      ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);

      var p = pct / 100;
      var gx0 = w * 0.12, gx1 = w * 0.94, gy0 = h * 0.70, gyT = h * 0.16;
      function X(q) { return gx0 + q * (gx1 - gx0); }
      function Y(v) { return gy0 - (v / 1) * (gy0 - gyT); }

      // المحاور
      ctx.strokeStyle = 'rgba(120,160,200,0.3)'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(gx0, gy0); ctx.lineTo(gx1, gy0); ctx.moveTo(gx0, gy0); ctx.lineTo(gx0, gyT); ctx.stroke();

      // منحنى الإنتروبيا كامل
      ctx.beginPath();
      for (var i = 0; i <= 100; i++) {
        var q = i / 100, px = X(q), py = Y(H(q));
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.strokeStyle = 'rgba(55,214,194,0.85)'; ctx.lineWidth = 2.2; ctx.stroke();

      // النقطة الحالية + خطوط مساعدة
      var hx = X(p), hy = Y(H(p));
      ctx.setLineDash([4, 4]); ctx.strokeStyle = 'rgba(247,178,63,0.6)';
      ctx.beginPath(); ctx.moveTo(hx, gy0); ctx.lineTo(hx, hy); ctx.lineTo(gx0, hy); ctx.stroke();
      ctx.setLineDash([]);
      ctx.beginPath(); ctx.arc(hx, hy, 5, 0, Math.PI * 2);
      ctx.fillStyle = '#f7b23f'; ctx.fill();

      ctx.font = '600 10.5px "Noto Kufi Arabic",system-ui,sans-serif';
      ctx.textAlign = 'left'; ctx.fillStyle = 'rgba(160,185,215,0.75)';
      ctx.fillText(api.t('الإنتروبيا (بت)', 'entropy (bits)'), gx0 + 6, gyT - 4);
      ctx.textAlign = 'right'; ctx.fillStyle = 'rgba(200,215,235,0.8)';
      ctx.fillText('1.0', gx0 - 8, gyT + 4);
      ctx.fillText('0', gx0 - 8, gy0 + 4);
      ctx.textAlign = 'left'; ctx.fillStyle = 'rgba(160,185,215,0.7)';
      ctx.fillText(api.t('احتمال الرمز أ: 0 ← 1', 'probability of A: 0 to 1'), gx0 + 6, gy0 + 18);
      ctx.fillStyle = 'rgba(247,178,63,0.9)';
      ctx.fillText(api.t('عندك: ' + pct + '% = ' + H(p).toFixed(3) + ' بت', 'yours: ' + pct + '% = ' + H(p).toFixed(3) + ' bits'), hx + 8, hy - 10);

      // مقارنة: 8 بت لكل رمز مقابل الإنتروبيا
      var bits = H(p) * 1000;
      var bx0 = w * 0.12, bx1 = w * 0.94, by = h * 0.82, bh = h * 0.09;
      ctx.fillStyle = 'rgba(120,150,185,0.15)'; ctx.fillRect(bx0, by, bx1 - bx0, bh);
      ctx.fillStyle = 'rgba(55,214,194,0.75)';
      ctx.fillRect(bx0, by, Math.max(2, (bits / 8000) * (bx1 - bx0)), bh);
      ctx.fillStyle = 'rgba(160,185,215,0.85)';
      ctx.font = '600 10px "Noto Kufi Arabic",system-ui,sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(api.t('الحد الأدنى ' + Math.round(bits) + ' بت مقابل 8000 بت خام', 'lower bound ' + Math.round(bits) + ' bits against 8000 raw'), bx0, by - 6);

      mH.set(H(p).toFixed(3));
      mBits.set(String(Math.round(bits)));
      mSave.set(String(Math.round((1 - bits / 8000) * 100)));
    }

    api.setTakeaway(api.t(
      '<b>الخلاصة:</b> الإنتروبيا هي الحد الأدنى لعدد البتات. التوقّع بيقللها، والتساوي بيوصلها لأقصاها — وكل ضغط بيحاول يقرب منها.',
      '<b>Takeaway:</b> Entropy is the minimum number of bits. Predictability lowers it and a fair coin maxes it out; every compressor is trying to reach it.'));

    api.anim(function () { draw(); });
    draw();
  }
});
