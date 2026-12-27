LAB.define({
  id: 'key-exchange', num: 13,
  category: 'computing',
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="8" cy="12" r="3.4"/><path d="M11.4 12H21"/><path d="M18 12v3M15.4 12v2.2"/></svg>',
  title: { ar: 'تبادل المفتاح: سرّ مشترك من غير ما يتبعت', en: 'Key exchange: a shared secret that is never sent' },
  subtitle: { ar: 'التشفير', en: 'Cryptography' },
  card: { ar: 'طرفان بيبعتوا أرقامًا علنية ويوصلوا لنفس السرّ — واللي بيسمع المحادثة مش يقدر يستخرجه.', en: 'Two sides exchange public numbers and end up with the same secret — an eavesdropper cannot work it out.' },
  fact: {
    ar: 'في تبادل مفتاح ديڤي-هيلمان، الطرفان بيتفقوا على عدد أولي p وأساس g (علنيين). كل طرف بيختار رقم سري صغير، ويبعت للآخر g^سري mod p. كل واحد يرفع الرقم اللي وصله لأسّه السري، فيوصلوا لنفس القيمة g^(a·b) mod p — واللي بيسمع بيشوف g^a وg^b بس، ومحتاج يحل مسألة اللوغاريتم المتقطّع عشان يوصل للسرّ. في الاستخدام الحقيقي الأرقام 2048 بت أو أكثر.',
    en: 'In Diffie–Hellman key exchange both sides agree on a prime p and a base g, both public. Each picks a small private number and sends g^private mod p. Each then raises what it received to its own private number, and both land on the same value g^(a·b) mod p. Anyone listening sees only g^a and g^b and would have to solve the discrete logarithm problem to recover the secret. Real deployments use 2048-bit numbers or larger.'
  },
  tryThis: {
    ar: '<b>جرّب:</b> غيّر الرقم السري لأي طرف. الأرقام العلنية بتتغيّر، والسرّ المشترك بيتغيّر معاها — لكن الاتنين دايمًا متساويين.',
    en: '<b>Try this:</b> change either private number. The public values change and the shared secret changes with them — but the two sides always agree.'
  },
  schematic: true,
  source: { label: 'RFC 2631 — Diffie-Hellman Key Agreement Method', url: 'https://www.rfc-editor.org/rfc/rfc2631' },

  init: function (api) {
    var st = api.stage({ ratio: 0.5 });
    var P = 23, G = 5;          // أعداد صغيرة للعرض؛ في الواقع p عدد أولي 2048 بت
    var a = 6, b = 15;

    function modPow(base, exp, mod) {
      // رفع لأس مع باقي القسمة بدون أرقام ضخمة: ضرب متكرر مع أخذ الباقي كل خطوة
      var r = 1;
      base = base % mod;
      while (exp > 0) {
        if (exp % 2 === 1) r = (r * base) % mod;
        exp = Math.floor(exp / 2);
        base = (base * base) % mod;
      }
      return r;
    }

    var mPubA = api.metric({ label: { ar: 'الرقم العلني من Alice', en: 'Alice sends' } });
    var mPubB = api.metric({ label: { ar: 'الرقم العلني من Bob', en: 'Bob sends' } });
    var mShared = api.metric({ label: { ar: 'السرّ المشترك', en: 'Shared secret' } });
    var mMatch = api.metric({ label: { ar: 'الطرفان متفقان؟', en: 'Do they agree?' } });

    api.ui.slider(api.panel, {
      label: { ar: 'الرقم السري عند Alice (a)', en: "Alice's private number (a)" }, min: 1, max: 22, step: 1, value: a,
      format: function (v) { return String(v); }, oninput: function (v) { a = v; draw(); }
    });
    api.ui.slider(api.panel, {
      label: { ar: 'الرقم السري عند Bob (b)', en: "Bob's private number (b)" }, min: 1, max: 22, step: 1, value: b,
      format: function (v) { return String(v); }, oninput: function (v) { b = v; draw(); }
    });

    function draw() {
      var ctx = st.ctx, w = st.w, h = st.h;
      ctx.clearRect(0, 0, w, h);
      var bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, '#050a14'); bg.addColorStop(1, '#03060c');
      ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);

      var A = modPow(G, a, P), B = modPow(G, b, P);
      var sA = modPow(B, a, P), sB = modPow(A, b, P);

      var cy = h * 0.42;
      var ax = w * 0.18, bx = w * 0.82;

      function person(x, name, secret, color) {
        ctx.beginPath(); ctx.arc(x, cy, 34, 0, Math.PI * 2);
        ctx.fillStyle = color + '22'; ctx.fill();
        ctx.strokeStyle = color; ctx.lineWidth = 1.6; ctx.stroke();
        ctx.fillStyle = color;
        ctx.font = '700 13px "Noto Kufi Arabic",system-ui,sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(name, x, cy + 5);
        ctx.font = '500 10.5px "Noto Kufi Arabic",system-ui,sans-serif';
        ctx.fillStyle = 'rgba(160,185,215,0.9)';
        ctx.fillText(api.t('سرّي: ' + secret, 'private: ' + secret), x, cy + 52);
      }
      person(ax, 'Alice', a, '#37d6c2');
      person(bx, 'Bob', b, '#f7b23f');

      // wire
      ctx.strokeStyle = 'rgba(120,160,200,0.3)';
      ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.moveTo(ax + 40, cy); ctx.lineTo(bx - 40, cy); ctx.stroke();

      function bubble(x, y, text, color) {
        ctx.font = '700 12px system-ui,sans-serif';
        var tw = ctx.measureText(text).width + 20;
        ctx.fillStyle = 'rgba(8,14,24,0.95)';
        ctx.strokeStyle = color; ctx.lineWidth = 1.2;
        ctx.beginPath();
        if (ctx.roundRect) ctx.roundRect(x - tw / 2, y - 12, tw, 24, 8); else ctx.rect(x - tw / 2, y - 12, tw, 24);
        ctx.fill(); ctx.stroke();
        ctx.fillStyle = color; ctx.textAlign = 'center';
        ctx.fillText(text, x, y + 4);
      }
      bubble(w * 0.36, cy - 40, 'g^a mod p = ' + A, '#37d6c2');
      bubble(w * 0.64, cy + 40, 'g^b mod p = ' + B, '#f7b23f');

      // eavesdropper
      ctx.fillStyle = 'rgba(239,100,114,0.12)';
      ctx.fillRect(w * 0.40, h * 0.70, w * 0.20, h * 0.22);
      ctx.strokeStyle = 'rgba(239,100,114,0.5)';
      ctx.strokeRect(w * 0.40, h * 0.70, w * 0.20, h * 0.22);
      ctx.fillStyle = 'rgba(239,100,114,0.95)';
      ctx.font = '600 11px "Noto Kufi Arabic",system-ui,sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(api.t('المتنصّت يشوف:', 'Eavesdropper sees:'), w * 0.50, h * 0.76);
      ctx.font = '500 10.5px system-ui,sans-serif';
      ctx.fillStyle = 'rgba(255,190,195,0.9)';
      ctx.fillText('p=' + P + '  g=' + G + '  A=' + A + '  B=' + B, w * 0.50, h * 0.83);
      ctx.fillText(api.t('مش شايف a ولا b', 'cannot see a or b'), w * 0.50, h * 0.89);

      // shared secret
      ctx.font = '700 15px "Noto Kufi Arabic",system-ui,sans-serif';
      ctx.fillStyle = sA === sB ? '#5bd97a' : '#ef6472';
      ctx.textAlign = 'center';
      ctx.fillText(api.t('السرّ المشترك: ' + sA + ' = ' + sB, 'Shared secret: ' + sA + ' = ' + sB), w / 2, h * 0.60);

      mPubA.set(String(A));
      mPubB.set(String(B));
      mShared.set(String(sA));
      mMatch.set(sA === sB ? api.t('نعم', 'yes') : api.t('لا', 'no'));
      mMatch.tone(sA === sB ? '#5bd97a' : '#ef6472');
    }

    api.setTakeaway(api.t(
      '<b>الخلاصة:</b> الاتنين وصّلوا لنفس السرّ من غير ما يبعتوه أبدًا. اللي بيسمع بيشوف الأرقام العلنية بس، واستخراج السرّ منها مسألة رياضية مستحيلة عمليًا.',
      '<b>Takeaway:</b> Both sides reach the same secret without ever sending it. A listener sees only the public numbers, and recovering the secret from them is computationally out of reach.'));

    api.anim(function (dt) { draw(); });
    draw();
  }
});
