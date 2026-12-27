LAB.define({
  id: 'checksum', num: 20,
  category: 'computing',
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M12 3.5 19 6v6c0 4.2-2.9 7.3-7 8.5-4.1-1.2-7-4.3-7-8.5V6z"/><path d="M9 12.2l2.2 2.2L15.5 10"/></svg>',
  title: { ar: 'اكتشاف الخطأ: بت التحقق مش كفاية', en: 'Error detection: one check bit is not enough' },
  subtitle: { ar: 'الشبكات', en: 'Networking' },
  card: { ar: 'بت التحقق بيكشف عددًا فرديًا من الأخطاء فقط؛ تغيير بتين بيمرّ منه — وCRC بيكشفه.', en: 'A parity bit catches an odd number of errors only; flipping two bits slips past it, while a CRC catches it.' },
  fact: {
    ar: 'أرخص حماية هي بت التحقق (parity): بيضبط مجموع البتات على رقم زوجي، فيكشف أي عدد فردي من الأخطاء. لكن تغيير بتين بيرجّع المجموع زي ما كان، فالخطأ بيمرّ. عشان كده تُستخدم CRC: قسمة كثيرات حدود على البتات، وناتجها (CRC-32 مثلًا) بيكشف كل الأخطاء المتتالية حتى 32 بت، واحتمال تمرير خطأ عشوائي هو 1 من 2^32.',
    en: 'The cheapest protection is a parity bit: it keeps the count of ones even, so it catches any odd number of flipped bits. Flip two bits and the count returns to even, so the error passes. That is why CRCs exist: a polynomial division over the bits, and a CRC-32 catches every burst error up to 32 bits, leaving a random corruption a 1 in 2^32 chance of slipping through.'
  },
  tryThis: {
    ar: '<b>جرّب:</b> اقلب بت واحد — الاتنين بيكشفوه. اقلب بتين — الـ parity بيقول سليم والـ CRC بيكشف.',
    en: '<b>Try this:</b> flip one bit and both catch it. Flip two bits and parity says fine while the CRC still catches it.'
  },
  schematic: true,
  source: { label: 'Cyclic redundancy check — burst error detection and CRC-32', url: 'https://en.wikipedia.org/wiki/Cyclic_redundancy_check' },

  init: function (api) {
    var st = api.stage({ ratio: 0.5 });
    var value = 0x6C;
    var current = value;

    function crc8(byte) {
      var crc = 0;
      for (var i = 7; i >= 0; i--) {
        var bit = (byte >> i) & 1;
        var top = (crc >> 7) & 1;
        crc = ((crc << 1) & 0xff) | bit;
        if (top) crc ^= 0x07;
      }
      return crc & 0xff;
    }
    function parityOf(b) { var p = 0; for (var i = 0; i < 8; i++) p ^= (b >> i) & 1; return p; }
    function bitsOf(b) { var a = []; for (var i = 7; i >= 0; i--) a.push((b >> i) & 1); return a; }

    var mFlip = api.metric({ label: { ar: 'بتات اتغيّرت', en: 'Bits flipped' } });
    var mParity = api.metric({ label: { ar: 'بت التحقق', en: 'Parity check' } });
    var mCrc = api.metric({ label: { ar: 'CRC-8', en: 'CRC-8' } });

    api.ui.button(api.panel, {
      label: { ar: 'اقلب بت واحد', en: 'Flip one bit' },
      onclick: function () { current ^= (1 << ((Math.random() * 8) | 0)); draw(); }
    });
    api.ui.button(api.panel, {
      label: { ar: 'اقلب بتين', en: 'Flip two bits' },
      onclick: function () {
        var a = (Math.random() * 8) | 0, b = (a + 1 + ((Math.random() * 7) | 0)) % 8;
        current ^= (1 << a); current ^= (1 << b);
        draw();
      }
    });
    api.ui.button(api.panel, {
      label: { ar: 'إعادة البايت الأصلي', en: 'Restore the byte' },
      onclick: function () { current = value; draw(); }
    });

    function draw() {
      var ctx = st.ctx, w = st.w, h = st.h;
      ctx.clearRect(0, 0, w, h);
      var bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, '#050a14'); bg.addColorStop(1, '#03060c');
      ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);

      var sent = bitsOf(value), got = bitsOf(current);
      var diff = 0;
      for (var i = 0; i < 8; i++) if (sent[i] !== got[i]) diff++;

      var pad = w * 0.10, cellW = (w - pad * 2) / 8;
      ctx.font = '600 11.5px "Noto Kufi Arabic",system-ui,sans-serif';
      ctx.fillStyle = 'rgba(150,175,205,0.9)';
      ctx.textAlign = 'left';
      ctx.fillText(api.t('البت المرسل', 'sent bit'), pad, h * 0.20);
      ctx.fillText(api.t('البت المستلم', 'received bit'), pad, h * 0.42);

      for (var i = 0; i < 8; i++) {
        var x = pad + i * cellW;
        ctx.fillStyle = sent[i] ? 'rgba(55,214,194,0.85)' : 'rgba(255,255,255,0.07)';
        ctx.fillRect(x + 2, h * 0.24, cellW - 4, 34);
        var bad = sent[i] !== got[i];
        ctx.fillStyle = bad ? 'rgba(239,100,114,0.95)' : (got[i] ? 'rgba(55,214,194,0.6)' : 'rgba(255,255,255,0.07)');
        ctx.fillRect(x + 2, h * 0.46, cellW - 4, 34);
        ctx.fillStyle = '#04121a';
        ctx.font = '700 13px system-ui,sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(String(got[i]), x + cellW / 2, h * 0.46 + 23);
      }

      var paritySent = parityOf(value);
      var parityGot = parityOf(current);
      var parityOk = paritySent === parityGot;
      var crcSent = crc8(value), crcGot = crc8(current);
      var crcOk = crcSent === crcGot;

      function status(y, label, ok, detail) {
        ctx.textAlign = 'left';
        ctx.font = '700 13px "Noto Kufi Arabic",system-ui,sans-serif';
        ctx.fillStyle = ok ? '#5bd97a' : '#ef6472';
        ctx.fillText((ok ? api.t('سليم', 'OK') : api.t('خطأ', 'ERROR')) + ' — ' + label, pad, y);
        ctx.font = '500 10.5px system-ui,sans-serif';
        ctx.fillStyle = 'rgba(150,175,205,0.85)';
        ctx.fillText(detail, pad, y + 16);
      }
      status(h * 0.68, api.t('بت التحقق (parity)', 'parity bit'), parityOk,
        api.t('مجموع البتات ', 'ones count ') + parityGot + (parityOk ? api.t(' زوجي', ' even') : api.t(' فردي', ' odd')));
      status(h * 0.80, 'CRC-8', crcOk, 'sent 0x' + crcSent.toString(16).padStart(2, '0') + '  ·  got 0x' + crcGot.toString(16).padStart(2, '0'));

      ctx.textAlign = 'right';
      ctx.font = '600 11.5px "Noto Kufi Arabic",system-ui,sans-serif';
      ctx.fillStyle = diff ? '#ef6472' : '#5bd97a';
      ctx.fillText(api.t('بتات مختلفة: ' + diff, 'bits different: ' + diff), w - pad, h * 0.20);

      mFlip.set(String(diff));
      mParity.set(parityOk ? api.t('سليم', 'OK') : api.t('خطأ', 'ERROR'));
      mParity.tone(parityOk ? '#5bd97a' : '#ef6472');
      mCrc.set(crcOk ? api.t('سليم', 'OK') : api.t('خطأ', 'ERROR'));
      mCrc.tone(crcOk ? '#5bd97a' : '#ef6472');
    }

    api.setTakeaway(api.t(
      '<b>الخلاصة:</b> بت واحد بيكشف نصف الأخطاء فقط. CRC بيستخدم قسمة على البتات فيكشف كل الأخطاء المتتالية حتى طول محدد — وده سبب وجوده في كل طبقة شبكة تقريبًا.',
      '<b>Takeaway:</b> A single bit catches only half of all errors. A CRC divides the bit stream and catches every burst up to its length, which is why it sits in almost every network layer.'));

    api.anim(function (dt) { draw(); });
    draw();
  }
});
