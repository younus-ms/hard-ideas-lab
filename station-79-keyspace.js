LAB.define({
  id: 'keyspace', num: 79,
  category: 'computing',
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><circle cx="8" cy="12" r="4"/><path d="M12 12h9M17 12v3M20 12v2"/></svg>',
  title: { ar: 'حجم المفتاح: من 26 احتمال لـ 10³⁸', en: 'Key space: from 26 possibilities to 10³⁸' },
  subtitle: { ar: 'طول المفتاح والتشفير', en: 'Key length and encryption' },
  card: { ar: 'قوة التشفير من عدد المفاتيح الممكنة. كل بت زيادة بيضاعف العدد — عشان كده 128 بت مستحيل بالقوة الغاشمة.', en: 'Strength comes from how many keys exist. Each extra bit doubles the count, which is why 128 bits is out of reach by brute force.' },
  fact: {
    ar: 'عدد المفاتيح = 2^البتات. قيصر (إزاحة الحروف) = 26 مفتاح — بيتكسر بالورقة والقلم. DES (56 بت) = 7.2×10¹⁶ مفتاح، وكسر عمليًا سنة 1998 في 56 ساعة. AES-128 = 3.4×10³⁸ مفتاح. بمعدل 10¹² مفتاح/ثانية (ما يعادل ألف حاسوب سريع): AES-128 بياخد 1.1×10¹⁹ سنة — عمر الكون 1.4×10¹⁰ سنة، يعني أطول بمليار مرة. AES-256 = 10⁷⁷ مفتاح. الخلاصة العملية: الطول مش كل حاجة — الخوارزمية لازم تكون سليمة، وإلا الاختصار بيبقى في التصميم مش في عدد المفاتيح.',
    en: 'Key count is 2^bits. A Caesar shift has 26 keys and falls to pencil and paper. DES at 56 bits has 7.2×10¹⁶ keys and was broken in 56 hours in 1998. AES-128 has 3.4×10³⁸ keys. At 10¹² keys a second, about a thousand fast machines, AES-128 takes 1.1×10¹⁹ years against the universe\u2019s 1.4×10¹⁰, a billion times longer. AES-256 has 10⁷⁷ keys. The practical lesson: length is not everything; a sound algorithm matters, because a shortcut lives in the design, not in the key count.'
  },
  tryThis: {
    ar: '<b>جرّب:</b> زوّد بت واحد بس عند 56 بت (DES) وشوف الزمن بيتضاعف — البت الواحد بيضاعف الشغل كله.',
    en: '<b>Try this:</b> add a single bit at 56, the DES size, and watch the time double: one bit doubles all the work.'
  },
  schematic: false,
  source: { label: 'Key size and brute-force cost — 2^n keys', url: 'https://en.wikipedia.org/wiki/Key_size' },

  init: function (api) {
    var st = api.stage({ ratio: 0.5 });
    var bits = 56;

    var mKeys = api.metric({ label: { ar: 'عدد المفاتيح', en: 'Keys' } });
    var mYears = api.metric({ label: { ar: 'سنين بالكسر', en: 'Years to break' } });
    var mVerdict = api.metric({ label: { ar: 'الحكم', en: 'Verdict' } });

    api.ui.slider(api.panel, {
      label: { ar: 'طول المفتاح (بت)', en: 'Key length (bits)' }, min: 8, max: 256, step: 1, value: bits,
      format: function (v) { return v + ' بت'; }, oninput: function (v) { bits = v; draw(); }
    });

    var RATE = 1e12; // مفتاح في الثانية
    var UNIVERSE = 1.4e10; // عمر الكون بالسنين

    // لوغاريتم عدد المفاتيح = bits·log10(2)
    function log10Keys() { return bits * Math.log10(2); }
    // السنين = 2^bits / (معدل × ثواني السنة)
    function log10Years() { return log10Keys() - Math.log10(RATE * 3.156e7); }

    function draw() {
      var ctx = st.ctx, w = st.w, h = st.h;
      ctx.clearRect(0, 0, w, h);
      var bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, '#050a14'); bg.addColorStop(1, '#03060c');
      ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);

      // أشرطة مرجعية: قيصر، DES، AES-128، AES-256
      var REF = [
        { bits: 8, name: api.t('مفتاح 8 بت', '8-bit key') },
        { bits: 56, name: 'DES' },
        { bits: 128, name: 'AES-128' },
        { bits: 256, name: 'AES-256' }
      ];
      // تنسيق عدد المفاتيح: 7.2×10¹⁶ — بنستخدم أرقام أُسّية يونيكود
      // بدل الرمز ^، لأن ^ في نص عربي بيتقلب ترتيبه مع الأرقام.
      var SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹';
      function sup(n) { return String(n).split('').map(function (d) { return SUP[+d]; }).join(''); }
      function fmtKeys(lg) {
        if (lg < 3) return String(Math.round(Math.pow(10, lg)));
        var ex = Math.floor(lg), man = Math.pow(10, lg - ex);
        return man.toFixed(1) + '×10' + sup(ex);
      }

      var bx0 = w * 0.24, bx1 = w * 0.82, top = h * 0.15, rowH = h * 0.13;
      var lo = 0, hi = 80; // من 10⁰ لـ 10⁸⁰ مفتاح
      function X(lg) { return bx0 + (Math.min(hi, Math.max(lo, lg)) / hi) * (bx1 - bx0); }

      for (var i = 0; i < REF.length; i++) {
        var y = top + i * rowH;
        var lg = REF[i].bits * Math.log10(2);
        var cur = Math.abs(REF[i].bits - bits) < 1;
        ctx.fillStyle = cur ? 'rgba(247,178,63,0.85)' : 'rgba(120,150,185,0.30)';
        ctx.fillRect(bx0, y, Math.max(2, X(lg) - bx0), rowH * 0.55);
        ctx.font = '600 10.5px "Noto Kufi Arabic",system-ui,sans-serif';
        ctx.textAlign = 'right';
        ctx.fillStyle = cur ? '#f7b23f' : 'rgba(150,175,205,0.8)';
        ctx.fillText(REF[i].name, bx0 - 10, y + rowH * 0.38);

        // قيمة الشريط مكتوبة عند طرفه (عدد المفاتيح على مقياس 10^x)
        ctx.textAlign = 'left';
        ctx.font = '600 10px ui-monospace,monospace';
        ctx.fillStyle = cur ? 'rgba(247,178,63,0.95)' : 'rgba(150,175,205,0.7)';
        // الاتجاه LTR وقت طباعة الرقم: الكانفس بيورّث اتجاه المستند العربي،
        // فـ 7.2×10¹⁶ كان بيتقلب لـ 10¹⁶×7.2.
        ctx.direction = 'ltr';
        ctx.fillText(fmtKeys(lg), Math.min(bx1 + 6, X(lg) + 8), y + rowH * 0.38);
        ctx.direction = 'inherit';
        ctx.font = '600 10.5px "Noto Kufi Arabic",system-ui,sans-serif';
      }

      // مؤشر على الطول الحالي
      var cy = top + REF.length * rowH + h * 0.06;
      var cl = log10Keys();
      ctx.fillStyle = 'rgba(120,150,185,0.15)';
      ctx.fillRect(bx0, cy, bx1 - bx0, h * 0.10);
      ctx.fillStyle = 'rgba(55,214,194,0.7)';
      ctx.fillRect(bx0, cy, Math.max(2, X(cl) - bx0), h * 0.10);
      // تسمية شريط الطول الحالي + قيمته عند طرفه
      ctx.textAlign = 'right';
      ctx.font = '600 10.5px "Noto Kufi Arabic",system-ui,sans-serif';
      ctx.fillStyle = 'rgba(55,214,194,0.95)';
      ctx.fillText(api.t('طولك الحالي: ' + bits + ' بت', 'your key: ' + bits + ' bits'), bx0 - 10, cy + h * 0.10 * 0.68);
      ctx.textAlign = 'left';
      ctx.font = '600 10px ui-monospace,monospace';
      // الاتجاه LTR وقت طباعة الرقم: الكانفس بيورّث اتجاه المستند العربي،
      // فـ 7.2×10¹⁶ كان بيتقلب لـ 10¹⁶×7.2.
      ctx.direction = 'ltr';
      ctx.fillText(fmtKeys(cl), Math.min(bx1 + 6, X(cl) + 8), cy + h * 0.10 * 0.68);
      ctx.direction = 'inherit';
      ctx.font = '600 10.5px "Noto Kufi Arabic",system-ui,sans-serif';

      ctx.textAlign = 'left';
      ctx.font = '600 10.5px "Noto Kufi Arabic",system-ui,sans-serif';
      ctx.fillStyle = 'rgba(160,185,215,0.75)';
      ctx.fillText(api.t('مقياس لوغاريتمي: 10⁰ ← 10⁸⁰ مفتاح', 'log scale: 10⁰ to 10⁸⁰ keys'), bx0, cy + h * 0.10 + 16);

      var lk = log10Keys(), ly = log10Years();
      mKeys.set(lk >= 6 ? '10^' + lk.toFixed(1) : Math.round(Math.pow(10, lk)).toLocaleString('en-US'));
      if (ly < 0) mYears.set((Math.pow(10, ly) * 3.156e7).toFixed(0) + ' ثانية');
      else if (ly < 6) mYears.set(Math.round(Math.pow(10, ly)).toLocaleString('en-US'));
      else mYears.set('10^' + ly.toFixed(1));
      mVerdict.set(ly > 12 ? api.t('مستحيل عمليًا', 'out of reach') : (ly > 4 ? api.t('مكلف جدًا', 'very costly') : api.t('قابل للكسر', 'breakable')));
    }

    api.setTakeaway(api.t(
      '<b>الخلاصة:</b> كل بت بيضاعف عدد المفاتيح، فالقوة الغاشمة بتقف. من 56 بت لـ 128 بت مش ضعف — ده 10²² مرة.',
      '<b>Takeaway:</b> Each bit doubles the key count, and brute force stalls. Going from 56 to 128 bits is not double, it is 10²² times.'));

    api.anim(function () { draw(); });
    draw();
  }
});
