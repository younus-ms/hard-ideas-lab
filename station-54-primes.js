LAB.define({
  id: 'primes', num: 54,
  category: 'maths',
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M4 4h4v4H4zM10 4h4v4h-4zM16 4h4v4h-4zM4 10h4v4H4zM10 10h4v4h-4zM16 10h4v4h-4zM4 16h4v4H4zM10 16h4v4h-4z"/></svg>',
  title: { ar: 'غربال إراتوستينس: إزاي نشيل الأعداد المركّبة', en: 'The sieve of Eratosthenes: crossing out the composites' },
  subtitle: { ar: 'الأعداد الأولية', en: 'Prime numbers' },
  card: { ar: 'العدد الأولي مبيتقسمش إلا على 1 وعلى نفسه. الغربال بيشطب مضاعفات كل أولي، فاللي بيفضل بعد الشطب هو الأولي.', en: 'A prime divides only by 1 and itself. The sieve crosses out each prime\u2019s multiples, and whatever survives is prime.' },
  fact: {
    ar: 'غربال إراتوستينس (حوالي 240 ق.م): ابدأ من 2، اشطب كل مضاعفاته، ثم 3، ثم 5... كل عدد مركّب أقل من N لازم يكون ليه عامل أولي ≤ √N، فلذلك الغربال لـ N = 400 محتاج بس الأولياء حتى 20 (2، 3، 5، 7، 11، 13، 17، 19). π(100) = 25، π(1,000) = 168، π(10,000) = 1,229. كثافة الأولياء حوالي 1/ln(N)، فبتقل كل ما N يكبر — لكن مفيش آخر عدد أولي (أقليدس أثبت ده). أكبر عدد أولي معروف دلوقتي فيه أكتر من 41 مليون رقم (2^136,279,841 − 1، اكتُشف 2024).',
    en: 'The sieve of Eratosthenes (about 240 BC): start at 2, cross out its multiples, then 3, then 5. Any composite below N has a prime factor at most √N, so sieving to 400 needs only the primes up to 20 (2, 3, 5, 7, 11, 13, 17, 19). π(100) = 25, π(1,000) = 168, π(10,000) = 1,229. Primes thin out like 1/ln(N), but there is no last one (Euclid proved it). The largest known prime has over 41 million digits: 2^136,279,841 − 1, found in 2024.'
  },
  tryThis: {
    ar: '<b>جرّب:</b> زوّد الغربال خطوة خطوة حتى 19 — كل خطوة بتشطب مضاعفات أولي واحد، والأعداد اللي بتفضل ثابتة هي الأولياء.',
    en: '<b>Try this:</b> step the sieve up to 19. Each step crosses out one prime\u2019s multiples, and the numbers that never fall are the primes.'
  },
  schematic: false,
  source: { label: 'Sieve of Eratosthenes — π(100) = 25, π(1000) = 168', url: 'https://en.wikipedia.org/wiki/Sieve_of_Eratosthenes' },

  init: function (api) {
    var st = api.stage({ ratio: 0.56 });
    var N = 200, stepP = 7; // آخر أولي مستخدم في الغربال

    var mPi = api.metric({ label: { ar: 'عدد الأولياء π(N)', en: 'Primes π(N)' } });
    var mDen = api.metric({ label: { ar: 'الكثافة', en: 'Density' }, unit: '%' });
    var mGap = api.metric({ label: { ar: 'أكبر فجوة', en: 'Largest gap' } });

    api.ui.slider(api.panel, {
      label: { ar: 'الحد N', en: 'Limit N' }, min: 50, max: 400, step: 10, value: N,
      format: function (v) { return String(v); }, oninput: function (v) { N = v; draw(); }
    });
    // خطوة الغربال: آخر أولي بنشطب مضاعفاته
    api.ui.slider(api.panel, {
      label: { ar: 'الغربال حتى الأولي', en: 'Sieve up to prime' }, min: 2, max: 19, step: 1, value: stepP,
      format: function (v) { return String(v); }, oninput: function (v) { stepP = v; draw(); }
    });

    // هل n أولي؟ القسمة على كل عدد حتى الجذر التربيعي
    function isPrime(n) {
      if (n < 2) return false;
      for (var i = 2; i * i <= n; i++) if (n % i === 0) return false;
      return true;
    }
    // شُطب n في الغربال؟ (من مضاعفات أولي ≤ stepP وغير مساوٍ له)
    function crossed(n) {
      if (n < 2) return false;
      for (var p = 2; p <= stepP; p++) {
        if (isPrime(p) && n !== p && n % p === 0) return true;
      }
      return false;
    }

    function draw() {
      var ctx = st.ctx, w = st.w, h = st.h;
      ctx.clearRect(0, 0, w, h);
      var bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, '#050a14'); bg.addColorStop(1, '#03060c');
      ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);

      var cols = 20, rows = Math.ceil(N / cols);
      var padX = w * 0.05, padT = h * 0.10, padB = h * 0.06;
      var gw = w - padX * 2, gh = h - padT - padB;
      var cw = gw / cols, ch = gh / rows;

      var count = 0, maxGap = 0, lastPrime = 0;
      for (var n = 1; n <= N; n++) {
        var col = (n - 1) % cols, row = Math.floor((n - 1) / cols);
        var cx = padX + col * cw, cy = padT + row * ch;
        var prime = isPrime(n);
        var dead = crossed(n);

        // الخلفية: أولي = ذهبي، مشطوب = باهت، لسه مرشّح = تركوازي خافت
        if (prime) ctx.fillStyle = 'rgba(247,178,63,0.34)';
        else if (dead) ctx.fillStyle = 'rgba(120,140,165,0.03)';
        else ctx.fillStyle = 'rgba(55,214,194,0.10)';
        ctx.fillRect(cx + 0.6, cy + 0.6, cw - 1.2, ch - 1.2);

        // الرقم نفسه
        ctx.font = '600 ' + Math.max(7, Math.min(11, ch * 0.55)) + 'px "Noto Kufi Arabic",system-ui,sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = prime ? '#f7b23f' : (dead ? 'rgba(120,140,165,0.35)' : 'rgba(55,214,194,0.9)');
        ctx.fillText(String(n), cx + cw / 2, cy + ch / 2);
        ctx.textBaseline = 'alphabetic';

        // شطب بصري على المركّبات المشطوبة
        if (dead && ch > 10) {
          ctx.strokeStyle = 'rgba(239,100,114,0.35)';
          ctx.beginPath();
          ctx.moveTo(cx + cw * 0.25, cy + ch / 2);
          ctx.lineTo(cx + cw * 0.75, cy + ch / 2);
          ctx.stroke();
        }

        if (prime) {
          count++;
          if (lastPrime) maxGap = Math.max(maxGap, n - lastPrime);
          lastPrime = n;
        }
      }

      ctx.font = '600 10.5px "Noto Kufi Arabic",system-ui,sans-serif';
      ctx.textAlign = 'left';
      ctx.fillStyle = '#f7b23f';
      ctx.fillText(api.t('أولياء: ' + count, 'primes: ' + count), padX, padT - 8);
      ctx.fillStyle = 'rgba(239,100,114,0.8)';
      ctx.fillText(api.t('مشطوب بالغربال حتى ' + stepP, 'crossed by the sieve up to ' + stepP), padX + w * 0.22, padT - 8);

      mPi.set(String(count));
      mDen.set((count / N * 100).toFixed(1));
      mGap.set(String(maxGap));
    }

    api.setTakeaway(api.t(
      '<b>الخلاصة:</b> الأولياء بتقل كثافتها كل ما نطلع، لكن مفيش آخر واحد فيها — الغربال بيفضّل يلقى أولياء جديدة لأي حد تختاره.',
      '<b>Takeaway:</b> Primes thin out as you climb, yet there is no last one: the sieve keeps finding new primes at any limit you pick.'));

    api.anim(function () { draw(); });
    draw();
  }
});
