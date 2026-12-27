LAB.define({
  id: 'queue-stack', num: 17,
  category: 'computing',
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><rect x="6" y="12" width="12" height="4" rx="1"/><rect x="6" y="7" width="12" height="4" rx="1"/><rect x="6" y="2.5" width="12" height="4" rx="1" opacity=".5"/></svg>',
  title: { ar: 'الطابور مش المكدّس', en: 'A queue is not a stack' },
  subtitle: { ar: 'بنية البيانات', en: 'Data structures' },
  card: { ar: 'الطابور بيطلع أول واحد دخل (FIFO)، والمكدّس بيطلع آخر واحد دخل (LIFO) — والفرق بيحدد سلوك البرنامج كله.', en: 'A queue serves the first item in (FIFO); a stack serves the last one (LIFO). That single difference decides how the program behaves.' },
  fact: {
    ar: 'نفس العناصر ونفس العمليات، وترتيب خروج مختلف: المكدّس (stack) بيدخل ويطلع من نفس الطرف، فاللي دخل آخرًا بيطلع أولًا — وده أساس الـ undo والـ recursion. الطابور (queue) بيدخل من طرف ويطلع من التاني، فاللي دخل أولًا بيطلع أولًا — وده أساس طابور الطباعة والـ BFS في الشبكات. اختيار الغلط بيخلّي النتيجة مقلوبة تمامًا.',
    en: 'Same items, same operations, different exit order. A stack pushes and pops at the same end, so the last item in comes out first — the basis of undo and recursion. A queue adds at one end and removes at the other, so the first item in comes out first — the basis of print queues and breadth-first search. Pick the wrong one and the result comes out reversed.'
  },
  tryThis: {
    ar: '<b>جرّب:</b> ضيف A وB وC، وبعدين بدّل بين الطابور والمكدّس واضغط «اسحب» — نفس العناصر بتطلع بترتيب معاكس.',
    en: '<b>Try this:</b> add A, B and C, then switch between queue and stack and press "pop": the same items leave in opposite orders.'
  },
  schematic: true,
  source: { label: 'Stack and queue abstract data types — LIFO vs FIFO', url: 'https://en.wikipedia.org/wiki/Stack_(abstract_data_type)' },

  init: function (api) {
    var st = api.stage({ ratio: 0.5 });
    var mode = 'stack';          // stack = LIFO، queue = FIFO
    var items = [], order = [], next = 0;
    var ALPHA = 'ABCDEFGHIJ';

    var mCount = api.metric({ label: { ar: 'العناصر', en: 'Items' } });
    var mNext = api.metric({ label: { ar: 'التالي للخروج', en: 'Next out' } });
    var mOrder = api.metric({ label: { ar: 'ترتيب الخروج', en: 'Exit order' } });

    api.ui.segmented(api.panel, {
      label: { ar: 'نوع البنية', en: 'Structure' }, value: 'stack',
      options: [
        { value: 'stack', label: { ar: 'مكدّس (LIFO)', en: 'Stack (LIFO)' } },
        { value: 'queue', label: { ar: 'طابور (FIFO)', en: 'Queue (FIFO)' } }
      ],
      onchange: function (v) { mode = v; draw(); }
    });
    api.ui.button(api.panel, { label: { ar: 'أضف عنصرًا', en: 'Push' }, onclick: function () { push(); } });
    api.ui.button(api.panel, { label: { ar: 'اسحب عنصرًا', en: 'Pop' }, onclick: function () { pop(); } });
    api.ui.button(api.panel, { label: { ar: 'إعادة', en: 'Reset' }, onclick: function () { items = []; order = []; next = 0; draw(); } });

    function push() {
      if (items.length >= 10) return;
      items.push(ALPHA.charAt(next % ALPHA.length));
      next++;
      draw();
    }
    function pop() {
      if (!items.length) return;
      var v = mode === 'stack' ? items.pop() : items.shift();
      order.push(v);
      draw();
    }

    function draw() {
      var ctx = st.ctx, w = st.w, h = st.h;
      ctx.clearRect(0, 0, w, h);
      var bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, '#050a14'); bg.addColorStop(1, '#03060c');
      ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);

      ctx.font = '700 13px "Noto Kufi Arabic",system-ui,sans-serif';
      ctx.fillStyle = mode === 'stack' ? '#f7b23f' : '#37d6c2';
      ctx.textAlign = 'center';
      ctx.fillText(mode === 'stack'
        ? api.t('مكدّس: الدخول والخروج من نفس الطرف', 'stack: same end in and out')
        : api.t('طابور: دخول من طرف وخروج من التاني', 'queue: in at one end, out at the other'), w / 2, 26);

      if (mode === 'stack') {
        // رسم المكدّس كأدراج رأسية: آخر عنصر في الأعلى هو الذي يخرج
        var boxW = Math.min(120, w * 0.2), boxH = 30;
        var cx = w * 0.5;
        var baseY = h * 0.82;
        ctx.strokeStyle = 'rgba(120,160,200,0.35)';
        ctx.lineWidth = 1.4;
        ctx.strokeRect(cx - boxW / 2 - 6, baseY - 6 * boxH - 8, boxW + 12, 6 * boxH + 12);
        items.forEach(function (v, i) {
          var y = baseY - (i + 1) * boxH;
          ctx.fillStyle = i === items.length - 1 ? 'rgba(247,178,63,0.9)' : 'rgba(55,214,194,0.75)';
          ctx.fillRect(cx - boxW / 2, y, boxW, boxH - 6);
          ctx.fillStyle = '#04121a';
          ctx.font = '700 14px system-ui,sans-serif';
          ctx.fillText(v, cx, y + 18);
        });
        ctx.fillStyle = 'rgba(150,175,205,0.85)';
        ctx.font = '600 10.5px "Noto Kufi Arabic",system-ui,sans-serif';
        ctx.fillText(api.t('يخرج من هنا ↑', 'out here ↑'), cx + boxW / 2 + 46, baseY - (items.length - 0.5) * boxH + 6);
      } else {
        // رسم الطابور كخط أفقي: أول عنصر على اليمين هو الذي يخرج أولًا
        var bw = Math.min(64, w * 0.11);
        var startX = w * 0.5 - (items.length * bw) / 2;
        items.forEach(function (v, i) {
          var x = startX + i * bw;
          ctx.fillStyle = i === 0 ? 'rgba(55,214,194,0.9)' : 'rgba(55,214,194,0.5)';
          ctx.fillRect(x + 2, h * 0.42, bw - 4, 44);
          ctx.fillStyle = '#04121a';
          ctx.font = '700 14px system-ui,sans-serif';
          ctx.fillText(v, x + bw / 2, h * 0.42 + 28);
        });
        ctx.fillStyle = 'rgba(150,175,205,0.85)';
        ctx.font = '600 10.5px "Noto Kufi Arabic",system-ui,sans-serif';
        ctx.fillText(api.t('يخرج من هنا ←', 'out here ←'), startX - 40, h * 0.42 + 26);
        ctx.fillText(api.t('الدخول من هنا →', 'in here →'), startX + items.length * bw + 40, h * 0.42 + 26);
      }

      // exit order
      ctx.textAlign = 'left';
      ctx.font = '600 11.5px "Noto Kufi Arabic",system-ui,sans-serif';
      ctx.fillStyle = 'rgba(150,175,205,0.9)';
      ctx.fillText(api.t('ترتيب الخروج: ' + (order.join(' → ') || '—'), 'exit order: ' + (order.join(' → ') || '—')), w * 0.08, h * 0.90);

      mCount.set(String(items.length));
      mNext.set(mode === 'stack' ? (items.length ? items[items.length - 1] : '—') : (items.length ? items[0] : '—'));
      mOrder.set(order.length ? order.join('') : '—');
    }

    api.setTakeaway(api.t(
      '<b>الخلاصة:</b> نفس البيانات بنفس العمليات، وترتيب مختلف تمامًا. اختيار البنية الصح هو الفرق بين برنامج شغّال وبرنامج بيعكس النتيجة.',
      '<b>Takeaway:</b> Same data, same operations, opposite order. Choosing the right structure is the difference between a working program and a reversed one.'));

    api.anim(function (dt) { draw(); });
    draw();
  }
});
