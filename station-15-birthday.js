LAB.define({
  id: 'birthday', num: 15,
  category: 'computing',
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M4 20h16v-7H4z"/><path d="M4 13c1.5 0 1.5-2 3-2s1.5 2 3 2 1.5-2 3-2 1.5 2 3 2 1.5-2 3-2"/><path d="M8 8V5M12 8V4.5M16 8V5"/></svg>',
  title: { ar: 'مفارقة عيد الميلاد: التصادم أسرع مما تتوقع', en: 'The birthday paradox: collisions arrive far sooner than you expect' },
  subtitle: { ar: 'الاحتمالات', en: 'Probability' },
  card: { ar: 'بـ 23 شخصًا فقط احتمال 50% إن اتنين منهم نفس عيد الميلاد — لأن الأزواج 253 زوجًا، لا 23.', en: 'With just 23 people there is a 50% chance two share a birthday — because there are 253 pairs, not 23.' },
  fact: {
    ar: 'احتمال إن مفيش تصادم بين n عنصر في مساحة بحجم N هو تقريبًا e^(−n²/2N)، فاحتمال التصادم = 1 − e^(−n²/2N). النتيجة إن نص المساحة بيتغطى عند n ≈ 1.18√N، مش عند N/2 كما يتوقع الحدس. في عيد الميلاد N = 365 → 23 شخصًا. وفي الهاش: 32 بت تكفي 77 ألف عنصر لتصادم 50%، و64 بت تحتاج 5 مليار — ولهذا التصادم في SHA-256 محتاج 2^128.',
    en: 'The chance of no collision among n items in a space of size N is about e^(−n²/2N), so the collision probability is 1 − e^(−n²/2N). Half the space is covered at n ≈ 1.18√N, not at N/2 as intuition suggests. For birthdays N = 365 gives 23 people. For hashes, 32 bits collide at 50% around 77,000 items and 64 bits around 5 billion, which is why a SHA-256 collision needs about 2^128 work.'
  },
  tryThis: {
    ar: '<b>جرّب:</b> خلّي المساحة 8 بت وزوّد العناصر — التصادم بيبدأ يظهر بعد 20 عنصرًا تقريبًا رغم إن المساحة 256.',
    en: '<b>Try this:</b> set the space to 8 bits and add items. Collisions start near 20 items even though the space holds 256.'
  },
  schematic: true,
  source: { label: 'Birthday problem — probability 1 − e^(−n²/2N), 50% at n ≈ 1.177√N', url: 'https://en.wikipedia.org/wiki/Birthday_problem' },

  init: function (api) {
    var st = api.stage({ ratio: 0.52 });
    var bits = 8, n = 20;
    var balls = [];
    var t = 0;

    var mP = api.metric({ label: { ar: 'احتمال وجود تصادم', en: 'Collision probability' } });
    var mN50 = api.metric({ label: { ar: 'عدد العناصر لتصادم 50%', en: 'Items for 50%' } });
    var mSpace = api.metric({ label: { ar: 'حجم المساحة', en: 'Space size' } });

    api.ui.slider(api.panel, {
      label: { ar: 'حجم المساحة (بت)', en: 'Space size (bits)' }, min: 4, max: 32, step: 1, value: bits,
      format: function (v) { return v + ' bit'; }, oninput: function (v) { bits = v; draw(); }
    });
    api.ui.slider(api.panel, {
      label: { ar: 'عدد العناصر', en: 'Items' }, min: 2, max: 200, step: 1, value: n,
      format: function (v) { return String(v); }, oninput: function (v) { n = v; draw(); }
    });
    api.ui.button(api.panel, {
      label: { ar: 'ارمِ العناصر من جديد', en: 'Throw the items again' },
      onclick: function () { balls = []; draw(); }
    });

    function draw() {
      var ctx = st.ctx, w = st.w, h = st.h;
      ctx.clearRect(0, 0, w, h);
      var bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, '#050a14'); bg.addColorStop(1, '#03060c');
      ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);

      var N = Math.pow(2, bits);
      var p = 1 - Math.exp(-(n * (n - 1)) / (2 * N));
      var n50 = 1.1774 * Math.sqrt(N);

      // buckets grid: 32 columns, buckets drawn as dots that receive items
      var cols = 32, rows = 6, buckets = cols * rows;
      var gx = w * 0.08, gy = h * 0.22;
      var cw = (w * 0.84) / cols, ch = (h * 0.46) / rows;
      var counts = new Array(buckets).fill(0);

      // نوزّع العناصر على دلاء بحجم ثابت (تمثيل للمساحة الكبيرة): كل عنصر يقع في دلو
      if (balls.length !== n || balls.length === 0) {
        balls = [];
        for (var i = 0; i < n; i++) balls.push((Math.random() * buckets) | 0);
      }
      balls.forEach(function (b) { counts[b]++; });

      for (var r = 0; r < rows; r++) {
        for (var c = 0; c < cols; c++) {
          var idx = r * cols + c;
          var x = gx + c * cw + cw / 2, y = gy + r * ch + ch / 2;
          var k = counts[idx];
          ctx.beginPath();
          ctx.arc(x, y, Math.min(cw, ch) * 0.34, 0, Math.PI * 2);
          ctx.fillStyle = k > 1 ? 'rgba(239,100,114,0.95)' : (k === 1 ? 'rgba(55,214,194,0.8)' : 'rgba(255,255,255,0.06)');
          ctx.fill();
        }
      }

      var collisions = counts.filter(function (c) { return c > 1; }).length;
      ctx.font = '600 11.5px "Noto Kufi Arabic",system-ui,sans-serif';
      ctx.fillStyle = 'rgba(150,175,205,0.9)';
      ctx.textAlign = 'left';
      ctx.fillText(api.t('كل نقطة = دلو في مساحة الهاش. الأحمر = دلو أخد أكتر من عنصر.',
        'Each dot is a bucket in the hash space. Red means a bucket took more than one item.'), gx, gy - 12);

      // probability bar
      var barY = h * 0.80, barW = w * 0.84;
      ctx.fillStyle = 'rgba(255,255,255,0.06)';
      ctx.fillRect(gx, barY, barW, 14);
      var grad = ctx.createLinearGradient(gx, 0, gx + barW, 0);
      grad.addColorStop(0, '#37d6c2'); grad.addColorStop(1, '#ef6472');
      ctx.fillStyle = grad;
      ctx.fillRect(gx, barY, Math.max(2, barW * p), 14);
      ctx.fillStyle = '#eaf1fa';
      ctx.font = '700 12.5px "Noto Kufi Arabic",system-ui,sans-serif';
      ctx.fillText(api.t('احتمال التصادم ' + (p * 100).toFixed(1) + '%', 'Collision chance ' + (p * 100).toFixed(1) + '%'), gx, barY - 8);

      ctx.textAlign = 'right';
      ctx.fillStyle = 'rgba(150,175,205,0.85)';
      ctx.font = '500 11px "Noto Kufi Arabic",system-ui,sans-serif';
      ctx.fillText(api.t('تصادمات فعلية في الرمية: ' + collisions, 'actual collisions in this throw: ' + collisions), w * 0.92, gy - 12);

      mP.set((p * 100).toFixed(1), '%');
      mN50.set(api.fmt(Math.round(n50)));
      mSpace.set(api.fmt(N));
    }

    api.setTakeaway(api.t(
      '<b>الخلاصة:</b> عدد الأزواج بين n عنصر هو n(n−1)/2، وهو اللي بيحكم التصادم — مش عدد العناصر. عشان كده 23 شخصًا كفاية، و2^128 هو حد الأمان للهاش.',
      '<b>Takeaway:</b> Collisions are governed by the number of pairs n(n−1)/2, not by n itself. That is why 23 people suffice, and why 2^128 is the safety line for a hash.'));

    api.anim(function (dt) { t += dt; if (Math.floor(t * 2) % 2 === 0) draw(); });
    draw();
  }
});
