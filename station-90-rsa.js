LAB.define({
  id: 'rsa', num: 90,
  category: 'computing',
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><rect x="4" y="10" width="16" height="10" rx="2"/><path d="M8 10V7a4 4 0 018 0v3"/><circle cx="12" cy="15" r="1.6"/></svg>',
  title: { ar: 'المفتاح 2048 بت مش 2048 بت أمان', en: 'A 2048-bit key is not 2048 bits of security' },
  subtitle: { ar: 'التشفير بالمفتاح العام', en: 'Public-key cryptography' },
  card: { ar: 'التشفير عملية حسابية قصيرة، لكن كسر المفتاح مش محتاج تجربة كل الاحتمالات — محتاج تحليل عدد صحيح، وقوته الفعلية أقل من طوله.', en: 'Encrypting is a short computation. Breaking the key is not a matter of trying every value but of factoring a large number, and its real strength is far below its length.' },
  fact: {
    ar: 'في RSA المفتاح العام هو (n, e) حيث n = p × q (حاصل ضرب عددين أوليين كبيرين) و e عادة 65537. التشفير = رفع الرسالة لأس e بالحساب المعياري: c = m^e mod n. باستخدام «التربيع والضرب» محتاج 16 تربيع وضرب واحد بس (17 عملية) مهما كان n كبير — عشان كده التشفير رخيص. الأمان كله في صعوبة تحليل n لعوامله: مفتاح 2048 بت معناه رقم من 617 رقم عشري، وأقوى خوارزمية تحليل (GNFS) بتدي أمان مكافئ لحوالي 112 بت بس من مفتاح متماثل، و4096 بت بيدي حوالي 140. الرقم ده اللي بيحدد التكلفة الحقيقية، مش طول المفتاح.',
    en: 'In RSA the public key is (n, e) where n = p x q is the product of two large primes and e is usually 65537. Encrypting is c = m^e mod n. With square-and-multiply that takes 16 squarings and one multiply (17 modular operations) no matter how big n is, which is why encryption is cheap. All the strength sits in how hard n is to factor: a 2048-bit key is a 617-digit number, and the best factoring algorithm (GNFS) gives it only about 112 bits of symmetric-equivalent security, while 4096 bits gives about 140. That number, not the key length, sets the real cost.'
  },
  tryThis: {
    ar: '<b>جرّب:</b> كبّر المفتاح من 1024 لـ 4096 وشوف عدد خطوات التشفير ثابت، بس الأمان المكافئ بيكبر ببطء — الطول مش هو القوة.',
    en: '<b>Try this:</b> move the key from 1024 to 4096: the encryption steps stay flat while equivalent security crawls up. Length is not strength.'
  },
  schematic: true,
  source: { label: 'RSA (cryptosystem) — key sizes and security', url: 'https://en.wikipedia.org/wiki/RSA_(cryptosystem)' },

  init: function (api) {
    var st = api.stage({ ratio: 0.50 });
    var bits = 2048;
    var E = 65537;

    var mSteps = api.metric({ label: { ar: 'خطوات التشفير', en: 'Encryption steps' } });
    var mSec = api.metric({ label: { ar: 'أمان مكافئ', en: 'Equivalent security' }, unit: 'بت' });
    var mDigits = api.metric({ label: { ar: 'طول المعامل', en: 'Modulus length' }, unit: 'رقم' });

    api.ui.slider(api.panel, {
      label: { ar: 'طول المفتاح', en: 'Key size' }, min: 512, max: 4096, step: 256, value: bits,
      format: function (v) { return v + ' بت'; }, oninput: function (v) { bits = v; draw(); }
    });

    // خطوات التربيع والضرب: عدد التربيعات = عدد بتات الأس − 1،
    // وعدد الضربات = عدد الوحدات في الأس − 1 (أول وحدة بتبدأ بالرسالة نفسها).
    var SQ = Math.floor(Math.log2(E));           // 16
    var MUL = E.toString(2).split('').filter(function (b) { return b === '1'; }).length - 1; // 1
    var STEPS = SQ + MUL;

    // تقديرات الأمان المكافئ لمفاتيح RSA (NIST / keylength.com) مع استيفاء خطي
    var TABLE = [[512, 56], [1024, 80], [2048, 112], [3072, 128], [4096, 140]];
    function secBits(b) {
      for (var i = 1; i < TABLE.length; i++) {
        if (b <= TABLE[i][0]) {
          var a = TABLE[i - 1], c = TABLE[i];
          var t = (b - a[0]) / (c[0] - a[0]);
          return a[1] + t * (c[1] - a[1]);
        }
      }
      return TABLE[TABLE.length - 1][1];
    }

    function draw() {
      var ctx = st.ctx, w = st.w, h = st.h;
      ctx.clearRect(0, 0, w, h);
      var bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, '#050a14'); bg.addColorStop(1, '#03060c');
      ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);

      // سلسلة خطوات التشفير: تربيع (S) وضرب (M)
      var n = STEPS, gap = 6;
      var cw = Math.min(34, (w * 0.84 - (n - 1) * gap) / n);
      var x0 = w * 0.08, y0 = h * 0.20;
      ctx.font = '700 10px ui-monospace,monospace'; ctx.textAlign = 'center';
      for (var i = 0; i < n; i++) {
        var isMul = i >= SQ;
        ctx.fillStyle = isMul ? 'rgba(247,178,63,0.85)' : 'rgba(55,214,194,0.65)';
        ctx.fillRect(x0 + i * (cw + gap), y0, cw, h * 0.10);
        ctx.fillStyle = '#04121a';
        ctx.fillText(isMul ? 'M' : 'S', x0 + i * (cw + gap) + cw / 2, y0 + h * 0.068);
      }
      ctx.textAlign = 'left';
      ctx.font = '600 10.5px "Noto Kufi Arabic",system-ui,sans-serif';
      ctx.fillStyle = 'rgba(160,185,215,0.75)';
      ctx.fillText(api.t('التربيع والضرب: ' + SQ + ' تربيع + ' + MUL + ' ضرب — مهما كبر المفتاح', 'square and multiply: ' + SQ + ' squarings + ' + MUL + ' multiply, whatever the key size'),
                   x0, y0 - 10);

      // مقارنة: طول المفتاح مقابل الأمان الفعلي على نفس المقياس
      var sb = secBits(bits);
      var bx0 = w * 0.30, bx1 = w * 0.94;
      var bars = [
        { label: api.t('طول المفتاح', 'key length'), v: bits, tone: 'rgba(120,150,185,0.55)', txt: bits + ' بت' },
        { label: api.t('الأمان الفعلي', 'real security'), v: sb, tone: 'rgba(247,178,63,0.85)', txt: sb.toFixed(0) + ' بت' }
      ];
      for (var k = 0; k < bars.length; k++) {
        var y = h * (0.46 + k * 0.20), bh = h * 0.12;
        ctx.fillStyle = 'rgba(120,150,185,0.12)'; ctx.fillRect(bx0, y, bx1 - bx0, bh);
        var len = Math.max(3, (bars[k].v / 4096) * (bx1 - bx0));
        ctx.fillStyle = bars[k].tone; ctx.fillRect(bx0, y, len, bh);
        ctx.textAlign = 'right'; ctx.fillStyle = 'rgba(200,215,235,0.9)';
        ctx.font = '600 10.5px "Noto Kufi Arabic",system-ui,sans-serif';
        ctx.fillText(bars[k].label, bx0 - 8, y + bh * 0.68);
        ctx.textAlign = 'left'; ctx.fillStyle = 'rgba(230,240,255,0.95)';
        ctx.font = '700 11px ui-monospace,monospace';
        ctx.fillText(bars[k].txt, bx0 + len + 8, y + bh * 0.68);
      }

      ctx.textAlign = 'left';
      ctx.font = '600 10px "Noto Kufi Arabic",system-ui,sans-serif';
      ctx.fillStyle = 'rgba(160,185,215,0.6)';
      ctx.fillText(api.t('التقديرات من جداول NIST وkeylength.com: الأمان المكافئ لمفتاح متماثل', 'estimates from NIST and keylength.com: symmetric-equivalent strength'), w * 0.08, h * 0.92);

      mSteps.set(String(STEPS));
      mSec.set(sb.toFixed(0));
      mDigits.set(String(Math.round(bits * Math.log10(2))));
    }

    api.setTakeaway(api.t(
      '<b>الخلاصة:</b> طول المفتاح بيقيس حجم الرقم مش قوته. التشفير رخيص لأن الخطوات لوغاريتمية، والصعوبة كلها في تحليل الرقم — عشان كده 2048 بت ≈ 112 بت أمان.',
      '<b>Takeaway:</b> Key length measures the size of a number, not its strength. Encryption is cheap because the steps are logarithmic; the difficulty is factoring, which is why 2048 bits is about 112 bits of security.'));

    api.anim(function () { draw(); });
    draw();
  }
});
