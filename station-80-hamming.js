LAB.define({
  id: 'hamming', num: 80,
  category: 'computing',
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M4 8h6M4 16h6M14 8h6M14 16h6"/><path d="M10 12h4" opacity=".5"/></svg>',
  title: { ar: 'مسافة هامنج: كام بت بتفرق بين كلمتين', en: 'Hamming distance: how many bits differ' },
  subtitle: { ar: 'التصحيح والبت الزائد', en: 'Parity and error correction' },
  card: { ar: 'لو كلمتين بينهم بت واحد مختلف، غلطة واحدة بتحوّل واحدة للتانية. الهامش ده هو اللي بيحدد إذا كانت الغلطة تكتشف ولا لأ.', en: 'Two codewords one bit apart turn into each other under a single error. That margin decides whether a fault is detectable.' },
  fact: {
    ar: 'مسافة هامنج = عدد البتات المختلفة بين كلمتين = عدد الوحدات في A XOR B. بت التكافؤ (parity) بيضيف بت واحد، فبيحوّل المسافة من 1 لـ 2: غلطة واحدة بتتكشف لكن مش بتتصحح. كود هامنج (7,4) بيستخدم 3 بتات تكافؤ لـ 4 بتات بيانات، مسافته 3، فبيصحّح غلطة واحدة ويكتشف اتنين. كل مسافة d بتتكشف d − 1 غلطة وتصحّح (d − 1)/2. كود التكافؤ البسيط ده أساس ذاكرة ECC في السيرفرات وكود ISBN المكوّن من 10 أرقام.',
    en: 'Hamming distance is the number of differing bits, the popcount of A XOR B. A single parity bit raises the minimum distance from 1 to 2, so one error is detected but not corrected. A (7,4) Hamming code spends three parity bits on four data bits for a distance of 3: it corrects one error and detects two. Distance d detects d − 1 errors and corrects (d − 1)/2. This is the idea behind ECC memory in servers and the ten-digit ISBN check.'
  },
  tryThis: {
    ar: '<b>جرّب:</b> خلّي الكلمتين بينهم بت واحد، وبعدها غيّر بت في الأولى — شوف المسافة بتقفز لـ 2 والغلطة تبقى مكشوفة.',
    en: '<b>Try this:</b> get the two words one bit apart, then flip a bit in the first: the distance jumps to 2 and the fault becomes visible.'
  },
  schematic: false,
  source: { label: 'Hamming distance and parity — d detects d−1 errors', url: 'https://en.wikipedia.org/wiki/Hamming_distance' },

  init: function (api) {
    var st = api.stage({ ratio: 0.44 });
    var A = 5, B = 6; // كلمتان من 8 بتات

    var mDist = api.metric({ label: { ar: 'مسافة هامنج', en: 'Hamming distance' } });
    var mPar = api.metric({ label: { ar: 'بت التكافؤ (زوجي)', en: 'Parity bit (even)' } });
    var mVerd = api.metric({ label: { ar: 'الغلطة الواحدة', en: 'A single error' } });

    api.ui.slider(api.panel, {
      label: { ar: 'الكلمة الأولى', en: 'First word' }, min: 0, max: 255, step: 1, value: A,
      format: function (v) { return String(v); }, oninput: function (v) { A = v; draw(); }
    });
    api.ui.slider(api.panel, {
      label: { ar: 'الكلمة التانية', en: 'Second word' }, min: 0, max: 255, step: 1, value: B,
      format: function (v) { return String(v); }, oninput: function (v) { B = v; draw(); }
    });

    // عدد الوحدات في رقم (popcount) — عدد البتات المضبوطة
    function popcount(n) { var c = 0; while (n) { c += n & 1; n >>= 1; } return c; }
    // بت التكافؤ الزوجي: نضيف بت بحيث مجموع الوحدات يبقى زوجيًا
    function evenParity(n) { return popcount(n) % 2; }

    function draw() {
      var ctx = st.ctx, w = st.w, h = st.h;
      ctx.clearRect(0, 0, w, h);
      var bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, '#050a14'); bg.addColorStop(1, '#03060c');
      ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);

      // مقاسات الخانات: العرض من 9 خانات (8 بتات + بت التكافؤ)،
      // والارتفاع بيتقلّص لو اللوحة قصيرة عشان الصفوف الثلاثة والتسمية
      // السفلية تدخل كلها جوّه الكانفس.
      var cw = (w * 0.80) / 9;
      var gapY = h * 0.05, capH = h * 0.16;
      var ch = Math.min(cw * 1.1, (h * 0.96 - capH - 2 * gapY) / 3);
      var x0 = w * 0.10;
      var rows = [
        { label: api.t('الكلمة أ', 'word A'), v: A },
        { label: api.t('الكلمة ب', 'word B'), v: B },
        { label: api.t('أ XOR ب', 'A XOR B'), v: A ^ B }
      ];
      var y0 = h * 0.04;
      ctx.font = '600 11px "Noto Kufi Arabic",system-ui,sans-serif';

      for (var r = 0; r < rows.length; r++) {
        var y = y0 + r * (ch + gapY);
        ctx.textAlign = 'right';
        ctx.fillStyle = r === 2 ? '#f7b23f' : 'rgba(200,215,235,0.9)';
        ctx.fillText(rows[r].label, x0 - 12, y + ch * 0.62);

        for (var i = 7; i >= 0; i--) {
          var bit = (rows[r].v >> i) & 1;
          var x = x0 + (7 - i) * cw;
          // في صف XOR البت المضبوط معناه اختلاف
          var on = bit === 1;
          ctx.fillStyle = on ? (r === 2 ? 'rgba(247,178,63,0.75)' : 'rgba(55,214,194,0.75)') : 'rgba(120,150,185,0.12)';
          ctx.fillRect(x, y, cw - 4, ch);
          ctx.strokeStyle = 'rgba(120,150,185,0.4)';
          ctx.lineWidth = 1;
          ctx.strokeRect(x, y, cw - 4, ch);
          ctx.fillStyle = on ? '#04121a' : 'rgba(200,215,235,0.75)';
          ctx.textAlign = 'center';
          ctx.font = '700 ' + Math.round(ch * 0.42) + 'px ui-monospace,monospace';
          ctx.fillText(String(bit), x + (cw - 4) / 2, y + ch * 0.66);
          ctx.font = '600 11px "Noto Kufi Arabic",system-ui,sans-serif';
        }
      }

      // بت التكافؤ كخانة إضافية على يمين الكلمة أ
      var py = y0, px = x0 + 8 * cw;
      var pb = evenParity(A);
      ctx.fillStyle = pb ? 'rgba(239,100,114,0.75)' : 'rgba(120,150,185,0.15)';
      ctx.fillRect(px, py, cw - 4, ch);
      ctx.strokeStyle = 'rgba(239,100,114,0.7)';
      ctx.strokeRect(px, py, cw - 4, ch);
      ctx.textAlign = 'center';
      ctx.font = '700 ' + Math.round(ch * 0.42) + 'px ui-monospace,monospace';
      ctx.fillStyle = pb ? '#fff' : 'rgba(200,215,235,0.75)';
      ctx.fillText(String(pb), px + (cw - 4) / 2, py + ch * 0.66);

      ctx.textAlign = 'left';
      ctx.font = '600 10.5px "Noto Kufi Arabic",system-ui,sans-serif';
      ctx.fillStyle = 'rgba(239,100,114,0.9)';
      ctx.fillText(api.t('بت التكافؤ', 'parity bit'), px - 6, py + ch + 16);
      ctx.fillStyle = 'rgba(160,185,215,0.75)';
      ctx.fillText(api.t('الصف الثالث = البتات المختلفة بين الكلمتين', 'the third row marks the bits that differ'), x0, y0 + 3 * ch + 2 * gapY + 18);

      var d = popcount(A ^ B);
      mDist.set(String(d));
      mPar.set(String(pb));
      mVerd.set(d >= 2 ? api.t('بت التكافؤ بيكشفها', 'parity catches it') : api.t('مش مكشوفة', 'not detectable'));
    }

    api.setTakeaway(api.t(
      '<b>الخلاصة:</b> المسافة بين الكلمات هي الهامش الأمن. بت تكافؤ واحد بيرفع المسافة لـ 2، فبيكشف غلطة واحدة بس — والتصحيح محتاج هامش أكبر.',
      '<b>Takeaway:</b> Distance between codewords is the safety margin. One parity bit lifts the distance to 2, enough to detect a single error; correcting needs more margin.'));

    api.anim(function () { draw(); });
    draw();
  }
});
