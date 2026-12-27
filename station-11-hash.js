LAB.define({
  id: 'hash', num: 11,
  category: 'computing',
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M9 3 7 21M17 3l-2 18M3.5 8.5h17M2.5 15.5h17"/></svg>',
  title: { ar: 'الهاش: اتجاه واحد بلا رجعة', en: 'A hash: one way, with no way back' },
  subtitle: { ar: 'التشفير', en: 'Cryptography' },
  card: { ar: 'أي تغيير حرف واحد يقلب نصف بتات الناتج، ولا توجد طريقة عملية للرجوع من الناتج للنص.', en: 'Changing one character flips about half the output bits, and there is no practical way back from the output to the text.' },
  fact: {
    ar: 'دالة الهاش بتاخد أي نص وترجّعه بصمة ثابتة الطول (SHA-256 = 256 بت). خاصيتان مهمتان: (1) تغيير حرف واحد يغيّر حوالي نصف البتات تمامًا (تأثير الانهيار)، (2) مفيش طريقة عملية للرجوع من البصمة للنص — أسهل طريقة هي تجربة كل الاحتمالات، ومساحة SHA-256 فيها 2^256 احتمال، أكبر من عدد ذرات الكون المعروف.',
    en: 'A hash function turns any text into a fixed-length fingerprint (SHA-256 = 256 bits). Two properties matter: changing one character flips about half the output bits (the avalanche effect), and there is no practical way back from the fingerprint to the text. The only general route is guessing, and SHA-256 has 2^256 possible outputs, more than the number of atoms in the observable universe.'
  },
  tryThis: {
    ar: '<b>جرّب:</b> اكتب اسمك، وبعدين اضغط «غيّر حرف» مرة واحدة وشوف كام بت اتغيّر. بعدها اضغط «حاول تعكس» وشوف المحاولات بتتزايد بلا نتيجة.',
    en: '<b>Try this:</b> type your name, press "change one character" once and count how many bits move. Then press "try to reverse it" and watch the attempts climb with nothing to show.'
  },
  schematic: true,
  source: { label: 'NIST FIPS 180-4 — Secure Hash Standard (SHA-256)', url: 'https://csrc.nist.gov/pubs/fips/180-4/upd1/final' },

  init: function (api) {
    var st = api.stage({ ratio: 0.52 });
    var textA = 'hello', textB = 'hellp';
    var tries = 0, found = false, target = 0;

    // FNV-1a 32-bit: نسخة صغيرة من فكرة الهاش تعمل داخل المتصفح بدون مكتبات.
    // (SHA-256 الحقيقي 256 بت؛ هنا نستخدم 32 بت للعرض فقط حتى تُرى البتات واحدًا واحدًا.)
    function fnv1a(str) {
      var h = 0x811c9dc5;
      for (var i = 0; i < str.length; i++) {
        h ^= str.charCodeAt(i);
        h = (h * 0x01000193) >>> 0;
      }
      return h >>> 0;
    }
    function hex(h) { return ('00000000' + h.toString(16)).slice(-8); }
    function bits(h) { var b = []; for (var i = 31; i >= 0; i--) b.push((h >>> i) & 1); return b; }

    var mBits = api.metric({ label: { ar: 'بتات مختلفة', en: 'Bits changed' }, unit: '/ 32' });
    var mTries = api.metric({ label: { ar: 'محاولات العكس', en: 'Reverse attempts' } });
    var mSpace = api.metric({ label: { ar: 'مساحة SHA-256', en: 'SHA-256 space' } });

    var input = api.ui.text(api.panel, {
      label: { ar: 'النص المُدخل', en: 'Input text' }, value: textA, maxLength: 24,
      oninput: function (v) { textA = v || ''; textB = v || ''; tries = 0; found = false; target = fnv1a(textA); draw(); }
    });

    api.ui.button(api.panel, {
      label: { ar: 'غيّر حرف واحد', en: 'Change one character' },
      onclick: function () {
        var base = textA || 'a';
        var last = base.charAt(base.length - 1);
        var next = last === 'z' ? 'a' : String.fromCharCode(last.charCodeAt(0) + 1);
        textB = base.slice(0, -1) + next;
        tries = 0; found = false;
        draw();
      }
    });

    api.ui.button(api.panel, {
      label: { ar: 'حاول تعكس الهاش', en: 'Try to reverse the hash' },
      onclick: function () {
        // بحث أعمى عن نص يعطي نفس أول 16 بت من البصمة: محاكاة مصغّرة لهجوم القوة الغاشمة.
        target = fnv1a(textB) & 0xffff0000;
        var alphabet = 'abcdefghijklmnopqrstuvwxyz0123456789';
        var n = 0;
        while (n < 300000) {
          var s = '';
          for (var i = 0; i < 5; i++) s += alphabet.charAt((Math.random() * alphabet.length) | 0);
          n++;
          if ((fnv1a(s) & 0xffff0000) === target) { found = s; break; }
        }
        tries += n;
        draw();
      }
    });

    function draw() {
      var ctx = st.ctx, w = st.w, h = st.h;
      ctx.clearRect(0, 0, w, h);
      var bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, '#050a14'); bg.addColorStop(1, '#03060c');
      ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);

      var hA = fnv1a(textA), hB = fnv1a(textB);
      var bA = bits(hA), bB = bits(hB);
      var diff = 0;
      for (var i = 0; i < 32; i++) if (bA[i] !== bB[i]) diff++;

      var padX = Math.min(40, w * 0.05);
      var cellW = (w - padX * 2) / 32;
      var rows = [
        { y: h * 0.30, b: bA, label: api.t('النص الأصلي', 'original'), hexs: hex(hA), color: '#37d6c2' },
        { y: h * 0.52, b: bB, label: api.t('بعد تغيير حرف', 'one character changed'), hexs: hex(hB), color: '#f7b23f' }
      ];

      rows.forEach(function (row) {
        ctx.font = '600 11.5px "Noto Kufi Arabic",system-ui,sans-serif';
        ctx.fillStyle = 'rgba(160,185,215,0.9)';
        ctx.textAlign = 'left';
        ctx.fillText(row.label + '  ·  ' + row.hexs, padX, row.y - 14);
        for (var i = 0; i < 32; i++) {
          var x = padX + i * cellW;
          ctx.fillStyle = row.b[i] ? row.color : 'rgba(255,255,255,0.07)';
          ctx.fillRect(x + 1, row.y, Math.max(2, cellW - 2), 22);
        }
      });

      // highlight differences
      for (var i = 0; i < 32; i++) {
        if (bA[i] !== bB[i]) {
          ctx.fillStyle = 'rgba(239,100,114,0.85)';
          ctx.fillRect(padX + i * cellW + 1, h * 0.30 + 26, Math.max(2, cellW - 2), 6);
          ctx.fillRect(padX + i * cellW + 1, h * 0.52 + 26, Math.max(2, cellW - 2), 6);
        }
      }

      ctx.textAlign = 'left';
      ctx.font = '700 13px "Noto Kufi Arabic",system-ui,sans-serif';
      ctx.fillStyle = '#ef6472';
      ctx.fillText(diff + ' / 32 ' + api.t('بت اتغيّرت', 'bits flipped'), padX, h * 0.68);

      ctx.font = '500 11px "Noto Kufi Arabic",system-ui,sans-serif';
      ctx.fillStyle = 'rgba(150,175,205,0.85)';
      ctx.fillText(api.t('المتوقع عشوائيًا: حوالي 16 من 32 بت (نصف البتات).',
        'Random expectation: about 16 of 32 bits, i.e. half of them.'), padX, h * 0.74);

      if (found) {
        ctx.fillStyle = '#5bd97a';
        ctx.fillText(api.t('لقى تصادمًا في ' + api.fmt(tries) + ' محاولة (16 بت فقط).',
          'Found a collision after ' + api.fmt(tries) + ' tries (only 16 bits).'), padX, h * 0.80);
      } else {
        ctx.fillStyle = 'rgba(247,178,63,0.9)';
        ctx.fillText(api.t('محاولات: ' + api.fmt(tries) + ' — مفيش نتيجة، والحساب الحقيقي أصعب بلا نهاية.',
          'Attempts: ' + api.fmt(tries) + ' — nothing yet, and the real thing is astronomically harder.'), padX, h * 0.80);
      }

      mBits.set(String(diff));
      mTries.set(api.fmt(tries));
      mSpace.set('2^256');
    }

    api.setTakeaway(api.t(
      '<b>الخلاصة:</b> الهاش مش تشفير قابل للفك: هو بصمة. تغيير حرف يغيّر نصف البتات، والرجوع للنص الأصلي محتاج تخمين 2^256 احتمال.',
      '<b>Takeaway:</b> A hash is not encryption you can undo: it is a fingerprint. One character moves half the bits, and going back would mean guessing among 2^256 possibilities.'));

    api.anim(function (dt) { draw(); });
    target = fnv1a(textB);
    draw();
  }
});
