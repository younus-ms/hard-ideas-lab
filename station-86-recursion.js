LAB.define({
  id: 'recursion', num: 86,
  category: 'computing',
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><rect x="6" y="3" width="12" height="4" rx="1"/><rect x="6" y="9" width="12" height="4" rx="1"/><rect x="6" y="15" width="12" height="4" rx="1"/><path d="M12 7v2M12 13v2"/></svg>',
  title: { ar: 'كل نداء بياكل من الستاك', en: 'Every call eats the stack' },
  subtitle: { ar: 'عمق الريكيرجن', en: 'Recursion depth' },
  card: { ar: 'كل استدعاء دالة بيحجز إطارًا في الستاك. لو الإطارات زادت عن حجم الستاك، البرنامج بيقع بـ stack overflow.', en: 'Every function call reserves a stack frame. Too many frames and the program dies with a stack overflow.' },
  fact: {
    ar: 'الستاك منطقة ذاكرة محدودة: المتصفح بيحجز حوالي 1 ميجابايت للستاك، وكل إطار استدعاء بياخد ما بين 64 و100 بايت (عنوان الرجوع والمتغيرات المحلية). يعني أقصى عمق ريكيرجن في الجافاسكريبت حوالي 10,000 لـ 15,000 نداء. الحل مش زيادة الستاك، الحل تحويل الريكيرجن لحلقة (iteration) أو استخدام ستاك على الهيب. أي دالة ريكيرجنية من غير شرط توقف هتقع بنفس الرسالة: Maximum call stack size exceeded.',
    en: 'The stack is a small fixed region: browsers give it about 1 MB, and each call frame takes 64 to 100 bytes for the return address and locals. That puts the practical recursion limit in JavaScript around 10,000 to 15,000 calls. The fix is not a bigger stack, it is turning the recursion into a loop or moving the stack to the heap. A recursive function with no base case dies with the same message every time: Maximum call stack size exceeded.'
  },
  tryThis: {
    ar: '<b>جرّب:</b> كبّر العمق لحد ما تعدّي الحد وشوف الشريط بيحمرّ — ده بالظبط اللي بيحصل لما شرط التوقف بينسى.',
    en: '<b>Try this:</b> raise the depth past the limit and watch the bar go red: that is exactly what a missing base case does.'
  },
  schematic: true,
  source: { label: 'Call stack — Wikipedia', url: 'https://en.wikipedia.org/wiki/Call_stack' },

  init: function (api) {
    var st = api.stage({ ratio: 0.50 });
    var depth = 1000;
    // أرقام تقديرية: إطار الاستدعاء 96 بايت، والستاك 1 ميجابايت
    var FRAME = 96, STACK = 1024 * 1024;
    var LIMIT = Math.floor(STACK / FRAME);

    var mDepth = api.metric({ label: { ar: 'العمق', en: 'Depth' } });
    var mMem = api.metric({ label: { ar: 'الذاكرة المستخدمة', en: 'Stack used' }, unit: 'KB' });
    var mVerdict = api.metric({ label: { ar: 'الحكم', en: 'Verdict' } });

    api.ui.slider(api.panel, {
      label: { ar: 'عمق الريكيرجن', en: 'Recursion depth' }, min: 100, max: 16000, step: 100, value: depth,
      format: function (v) { return v.toLocaleString('en-US'); }, oninput: function (v) { depth = v; draw(); }
    });

    function draw() {
      var ctx = st.ctx, w = st.w, h = st.h;
      ctx.clearRect(0, 0, w, h);
      var bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, '#050a14'); bg.addColorStop(1, '#03060c');
      ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);

      var over = depth > LIMIT;
      // رسم الإطارات: آخر 12 إطار بس، والباقي «...» — الرسم توضيحي
      var shown = 12;
      var bx = w * 0.10, bw = w * 0.44, bh = h * 0.055, gap = h * 0.012;
      var top = h * 0.10;
      for (var i = 0; i < shown; i++) {
        var y = top + i * (bh + gap);
        var t = i / (shown - 1);
        ctx.fillStyle = over ? 'rgba(239,100,114,0.75)' : 'rgba(55,214,194,' + (0.25 + 0.5 * (1 - t)) + ')';
        ctx.fillRect(bx, y, bw, bh);
        ctx.fillStyle = 'rgba(4,18,26,0.9)';
        ctx.font = '600 9px ui-monospace,monospace'; ctx.textAlign = 'center';
        ctx.fillText('f(' + (i + 1) + ')', bx + bw / 2, y + bh * 0.68);
      }
      ctx.fillStyle = 'rgba(160,185,215,0.6)';
      ctx.font = '600 11px "Noto Kufi Arabic",system-ui,sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(api.t('… و' + Math.max(0, depth - shown).toLocaleString('en-US') + ' إطار تحتهم', '… and ' + Math.max(0, depth - shown).toLocaleString('en-US') + ' more frames below'),
                   bx, top + shown * (bh + gap) + 12);

      // مقياس الستاك: مستطيل بيتملي بنسبة العمق من الحد الأقصى
      var gx = w * 0.64, gw = w * 0.26, gy = top, gh = h * 0.66;
      ctx.fillStyle = 'rgba(120,150,185,0.12)';
      ctx.fillRect(gx, gy, gw, gh);
      var frac = Math.min(1, depth / LIMIT);
      ctx.fillStyle = over ? 'rgba(239,100,114,0.85)' : 'rgba(55,214,194,0.7)';
      ctx.fillRect(gx, gy + gh * (1 - frac), gw, gh * frac);
      ctx.strokeStyle = over ? 'rgba(239,100,114,0.9)' : 'rgba(120,150,185,0.4)';
      ctx.lineWidth = 1; ctx.strokeRect(gx, gy, gw, gh);
      ctx.font = '600 10px "Noto Kufi Arabic",system-ui,sans-serif';
      ctx.fillStyle = 'rgba(160,185,215,0.75)'; ctx.textAlign = 'center';
      ctx.fillText(api.t('ستاك 1 MB', 'stack 1 MB'), gx + gw / 2, gy - 6);
      ctx.fillStyle = over ? 'rgba(239,100,114,0.95)' : 'rgba(55,214,194,0.9)';
      ctx.fillText((frac * 100).toFixed(0) + '%', gx + gw / 2, gy + gh + 16);
      ctx.fillStyle = 'rgba(160,185,215,0.6)';
      ctx.fillText(api.t('الحد ≈ ' + LIMIT.toLocaleString('en-US') + ' إطار', 'limit ≈ ' + LIMIT.toLocaleString('en-US') + ' frames'), gx + gw / 2, gy + gh + 32);

      mDepth.set(depth.toLocaleString('en-US'));
      mMem.set((depth * FRAME / 1024).toFixed(0));
      mVerdict.set(over ? api.t('Stack overflow', 'stack overflow') : api.t('شغال', 'fine'));
      mVerdict.tone(over ? '#ef6472' : '#37d6c2');
    }

    api.setTakeaway(api.t(
      '<b>الخلاصة:</b> العمق ليه سقف حقيقي في الذاكرة. الريكيرجن أداة للتفكير، بس في الإنتاج الحلقة (loop) أو الستاك على الهيب أأمن.',
      '<b>Takeaway:</b> Depth has a real ceiling in memory. Recursion is a thinking tool; in production a loop or a heap-based stack is safer.'));

    api.anim(function () { draw(); });
    draw();
  }
});
