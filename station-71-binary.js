LAB.define({
  id: 'binary', num: 71,
  category: 'computing',
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M3 6h4v4H3zM10 6h4v4h-4zM17 6h4v4h-4zM3 14h4v4H3zM10 14h4v4h-4zM17 14h4v4h-4z"/></svg>',
  title: { ar: 'الثنائي والإشارة: إزاي 11111111 بتبقى −1', en: 'Binary and sign: how 11111111 becomes −1' },
  subtitle: { ar: 'الثنائي ومتمم الاثنين', en: 'Binary and two\u2019s complement' },
  card: { ar: '8 بتات بتشيل 256 قيمة. نفس البتات بتتقري رقمين مختلفين حسب إذا كانت مع إشارة أو بدون.', en: 'Eight bits hold 256 values. The same bits read as two different numbers depending on whether the type is signed.' },
  fact: {
    ar: '8 بتات بدون إشارة: من 0 لـ 255 (2⁸ − 1). مع الإشارة بمتمم الاثنين: من −128 لـ 127 — البت الأعلى وزنه −128 بدل +128. عشان تلاقي السالب: اقلب البتات واجمع 1 (متمم الاثنين)، فمثلًا 00000101 = 5، وبعد القلب 11111010 + 1 = 11111011 = −5. الجمع في المعالج مش بيفرق بينهم: 200 + 56 = 256 = 0 في 8 بتات (فايض/overflow). عشان كده لغة C فيها signed وunsigned، والمقارنة بينهم من غير تحويل بتعمل مفاجآت.',
    en: 'Eight unsigned bits span 0 to 255 (2⁸ − 1). Signed, in two\u2019s complement, they span −128 to 127: the top bit weighs −128 instead of +128. To negate, flip the bits and add one, so 00000101 is 5 and 11111011 is −5. The adder does not distinguish them: 200 + 56 = 256 wraps to 0 in 8 bits, which is overflow. That is why C separates signed from unsigned, and why comparing the two without a cast surprises people.'
  },
  tryThis: {
    ar: '<b>جرّب:</b> حرّك القيمة لـ 200 واقرا نفس البتات في الوضع المُعلَّم — بتطلع −56.',
    en: '<b>Try this:</b> slide to 200 and read the same bits as signed: they come out as −56.'
  },
  schematic: false,
  source: { label: 'Two\u2019s complement — 8-bit range −128 to 127', url: 'https://en.wikipedia.org/wiki/Two%27s_complement' },

  init: function (api) {
    var st = api.stage({ ratio: 0.42 });
    var v = 5, signed = true;

    var mBin = api.metric({ label: { ar: 'الثنائي', en: 'Binary' } });
    var mHex = api.metric({ label: { ar: 'ست عشري', en: 'Hex' } });
    var mVal = api.metric({ label: { ar: 'القيمة المقروءة', en: 'Value read' } });

    // القيمة من −128 لـ 127 (8 بتات مع إشارة)
    api.ui.slider(api.panel, {
      label: { ar: 'القيمة', en: 'Value' }, min: -128, max: 255, step: 1, value: v,
      format: function (x) { return String(x); }, oninput: function (x) { v = x; draw(); }
    });
    api.ui.toggle(api.panel, {
      label: { ar: 'النوع مُعلَّم (signed)', en: 'Signed type' }, value: true,
      onLabel: { ar: 'مع إشارة', en: 'signed' }, offLabel: { ar: 'بدون إشارة', en: 'unsigned' },
      onchange: function (x) { signed = x; draw(); }
    });

    // البتات الثمانية من الأعلى للأقل
    function bits(n) {
      var arr = [];
      for (var i = 7; i >= 0; i--) arr.push((n >> i) & 1);
      return arr;
    }

    function draw() {
      var ctx = st.ctx, w = st.w, h = st.h;
      ctx.clearRect(0, 0, w, h);
      var bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, '#050a14'); bg.addColorStop(1, '#03060c');
      ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);

      // القيمة كبتات 8 (نأخذ البايت السفلي)
      var byteVal = ((v % 256) + 256) % 256;
      var b = bits(byteVal);

      var cw = Math.min(w * 0.10, 86), ch = cw * 1.15;
      var totalW = cw * 8 + 7 * 8;
      var x0 = (w - totalW) / 2, y0 = h * 0.22;

      ctx.font = '700 20px ui-monospace,monospace';
      ctx.textAlign = 'center';
      for (var i = 0; i < 8; i++) {
        var x = x0 + i * (cw + 8);
        // البت الأعلى (الإشارة) بلون مختلف في الوضع المُعلَّم
        var isSign = (i === 0 && signed);
        ctx.fillStyle = b[i] ? (isSign ? 'rgba(239,100,114,0.85)' : 'rgba(55,214,194,0.85)') : 'rgba(120,150,185,0.14)';
        ctx.fillRect(x, y0, cw, ch);
        ctx.strokeStyle = isSign ? 'rgba(239,100,114,0.9)' : 'rgba(120,150,185,0.45)';
        ctx.lineWidth = isSign ? 2 : 1;
        ctx.strokeRect(x, y0, cw, ch);
        ctx.fillStyle = b[i] ? '#04121a' : 'rgba(200,215,235,0.8)';
        ctx.fillText(String(b[i]), x + cw / 2, y0 + ch * 0.68);

        // وزن البت تحت الخانة
        var weight = isSign ? -128 : Math.pow(2, 7 - i);
        ctx.font = '600 10px "Noto Kufi Arabic",system-ui,sans-serif';
        ctx.fillStyle = isSign ? 'rgba(239,100,114,0.9)' : 'rgba(150,175,205,0.7)';
        ctx.fillText(String(weight), x + cw / 2, y0 + ch + 18);
        ctx.font = '700 20px ui-monospace,monospace';
      }

      // مجموع الأوزان = القيمة
      var read = 0;
      for (var j = 0; j < 8; j++) read += b[j] * ((j === 0 && signed) ? -128 : Math.pow(2, 7 - j));

      ctx.textAlign = 'left';
      ctx.font = '600 11px "Noto Kufi Arabic",system-ui,sans-serif';
      ctx.fillStyle = 'rgba(160,185,215,0.75)';
      ctx.fillText(api.t('البت الأعلى هو بت الإشارة في النوع المُعلَّم', 'the top bit is the sign bit in a signed type'), x0, h * 0.86);

      mBin.set(b.join(''));
      mHex.set('0x' + byteVal.toString(16).toUpperCase().padStart(2, '0'));
      mVal.set(String(read));
    }

    api.setTakeaway(api.t(
      '<b>الخلاصة:</b> نفس البايت بيقرا 200 أو −56 حسب النوع. متمم الاثنين بيخلي الطرح جمع، وبيخلي الفايض يلف على نفسه.',
      '<b>Takeaway:</b> The same byte reads 200 or −56 depending on the type. Two\u2019s complement turns subtraction into addition and makes overflow wrap.'));

    api.anim(function () { draw(); });
    draw();
  }
});
