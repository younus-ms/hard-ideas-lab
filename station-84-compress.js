LAB.define({
  id: 'compress', num: 84,
  category: 'computing',
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><rect x="3" y="4" width="18" height="6" rx="1.5"/><rect x="8" y="14" width="13" height="6" rx="1.5"/><path d="M12 10v4M12 14l-2-2M12 14l2-2"/></svg>',
  title: { ar: 'الضغط بيعيش على التكرار', en: 'Compression lives on repetition' },
  subtitle: { ar: 'الضغط وحدوده', en: 'Compression and its limits' },
  card: { ar: 'لو البيانات فيها تكرار ينفع نختصرها، ولو عشوائية مفيش حاجة تتختصر — وأحيانًا الحجم بيكبر.', en: 'Repetitive data can be shortened; random data has nothing to shorten, and sometimes grows.' },
  fact: {
    ar: 'أبسط طريقة ضغط هي RLE: بدل ما نكتب 64 بايت متطابقين، نكتب «العدد + القيمة» في بايتين. فالتكرار الطويل بينضغط بنسبة كبيرة، لكن على بيانات عشوائية كل بايت بيكوّن مجموعة لوحده فبنكتب بايتين لكل بايت، أي إن الملف بيكبر للضعف. ده اللي بيحكم كل الضغط: الإنتروبيا. نص إنجليزي عادي إنتروبياه حوالي 1–1.5 بت للحرف (من 8)، عشان كده gzip بيوصله نسبة 3:1 تقريبًا، والصور JPEG والفيديو H.264 بيضغطوا أكتر بكتير لأنهم بيشيلوا تفاصيل مش العين شايفاها.',
    en: 'The simplest compression is RLE: instead of 64 identical bytes, write the count and the value, two bytes in all. Long runs shrink a lot, but on random data every byte is its own run, so we write two bytes per byte and the file doubles. Entropy rules all compression: English text carries about 1 to 1.5 bits per character out of 8, which is why gzip lands near 3:1, while JPEG and H.264 go much further by discarding detail the eye will not notice.'
  },
  tryThis: {
    ar: '<b>جرّب:</b> بدّل بين بيانات متكررة وعشوائية بنفس الطول، وشوف النسبة بتقلب من مكسب لخسارة.',
    en: '<b>Try this:</b> switch between repetitive and random data of the same length and watch the ratio flip from gain to loss.'
  },
  schematic: true,
  source: { label: 'Run-length encoding — Wikipedia', url: 'https://en.wikipedia.org/wiki/Run-length_encoding' },

  init: function (api) {
    var st = api.stage({ ratio: 0.44 });
    var runLen = 24, random = false;

    var mBefore = api.metric({ label: { ar: 'قبل الضغط', en: 'Before' }, unit: 'B' });
    var mAfter = api.metric({ label: { ar: 'بعد الضغط', en: 'After' }, unit: 'B' });
    var mRatio = api.metric({ label: { ar: 'النسبة', en: 'Ratio' } });

    api.ui.slider(api.panel, {
      label: { ar: 'طول البيانات', en: 'Data length' }, min: 4, max: 64, step: 4, value: runLen,
      format: function (v) { return v + ' بايت'; }, oninput: function (v) { runLen = v; draw(); }
    });
    api.ui.segmented(api.panel, {
      label: { ar: 'نوع البيانات', en: 'Data kind' }, value: 'rep',
      options: [{ value: 'rep', label: { ar: 'متكررة', en: 'repetitive' } }, { value: 'rnd', label: { ar: 'عشوائية', en: 'random' } }],
      onchange: function (v) { random = v === 'rnd'; draw(); }
    });

    // RLE: كل مجموعة متطابقة بتتخزن في بايتين (العدد + القيمة).
    // المتكرر = مجموعة واحدة، العشوائي = مجموعة لكل بايت.
    function sizes() {
      var before = runLen;
      var runs = random ? runLen : 1;
      return { before: before, after: runs * 2 };
    }

    function draw() {
      var ctx = st.ctx, w = st.w, h = st.h;
      ctx.clearRect(0, 0, w, h);
      var bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, '#050a14'); bg.addColorStop(1, '#03060c');
      ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);

      var s = sizes();
      var maxV = Math.max(s.before, s.after);
      var bx0 = w * 0.30, bx1 = w * 0.94;
      var rows = [
        { label: api.t('الأصل', 'original'), v: s.before, tone: 'rgba(120,150,185,0.55)' },
        { label: api.t('بعد RLE', 'after RLE'), v: s.after, tone: s.after <= s.before ? 'rgba(55,214,194,0.85)' : 'rgba(239,100,114,0.85)' }
      ];
      for (var i = 0; i < rows.length; i++) {
        var y = h * (0.26 + i * 0.26), bh = h * 0.14;
        ctx.fillStyle = 'rgba(120,150,185,0.12)';
        ctx.fillRect(bx0, y, bx1 - bx0, bh);
        var len = Math.max(3, (rows[i].v / maxV) * (bx1 - bx0));
        ctx.fillStyle = rows[i].tone;
        ctx.fillRect(bx0, y, len, bh);
        ctx.font = '600 11px "Noto Kufi Arabic",system-ui,sans-serif';
        ctx.textAlign = 'right'; ctx.fillStyle = 'rgba(200,215,235,0.9)';
        ctx.fillText(rows[i].label, bx0 - 10, y + bh * 0.68);
        ctx.textAlign = 'left'; ctx.fillStyle = 'rgba(230,240,255,0.95)';
        ctx.font = '700 12px ui-monospace,monospace';
        ctx.fillText(rows[i].v + ' B', bx0 + len + 8, y + bh * 0.68);
      }

      // البيانات نفسها كخانات: متكررة = لون واحد، عشوائية = ألوان مختلفة
      var cw = Math.min(14, (w * 0.86) / runLen);
      for (var k = 0; k < runLen; k++) {
        var x = w * 0.06 + k * cw;
        ctx.fillStyle = random ? 'hsl(' + ((k * 67) % 360) + ',55%,55%)' : 'rgba(55,214,194,0.75)';
        ctx.fillRect(x, h * 0.70, cw - 2, h * 0.10);
      }
      ctx.font = '600 10.5px "Noto Kufi Arabic",system-ui,sans-serif';
      ctx.textAlign = 'left'; ctx.fillStyle = 'rgba(160,185,215,0.75)';
      ctx.fillText(random ? api.t('كل بايت مختلف عن اللي بعده ← مفيش تكرار يتشال', 'every byte differs from the next, so nothing repeats to remove')
                         : api.t('كل البايتات متطابقة ← مجموعة واحدة تكفي', 'all bytes identical, so one run is enough'),
                   w * 0.06, h * 0.90);

      mBefore.set(String(s.before));
      mAfter.set(String(s.after));
      var r = s.before / s.after;
      mRatio.set(r >= 1 ? r.toFixed(1) + '×' : (1 / r).toFixed(1) + '× أكبر');
      mRatio.tone(s.after <= s.before ? '#37d6c2' : '#ef6472');
    }

    api.setTakeaway(api.t(
      '<b>الخلاصة:</b> الضغط بيعيش على التكرار. البيانات العشوائية مفيش فيها تكرار، فممكن تكبر بدل ما تصغر — مفيش خدعة بتضغط كل حاجة.',
      '<b>Takeaway:</b> Compression feeds on repetition. Random data has none, so it can grow instead of shrink. No trick compresses everything.'));

    api.anim(function () { draw(); });
    draw();
  }
});
