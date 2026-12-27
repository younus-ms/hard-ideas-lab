LAB.define({
  id: 'hashing', num: 75,
  category: 'computing',
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M4 4h16v16H4z"/><path d="M8 4v16M12 4v16M16 4v16" opacity=".5"/><circle cx="10" cy="10" r="1.6"/><circle cx="14" cy="14" r="1.6"/></svg>',
  title: { ar: 'الهاش: إزاي 1,000 مفتاح في 100 خانة', en: 'Hashing: a thousand keys into a hundred slots' },
  subtitle: { ar: 'الهاش والتصادم', en: 'Hashing and collisions' },
  card: { ar: 'دالة الهاش بتحوّل المفتاح لرقم خانة. لما الخانات تقل على المفاتيح، التصادم بيزيد والبحث بيبطأ.', en: 'A hash function turns a key into a slot number. The more keys per slot, the more collisions and the slower the lookup.' },
  fact: {
    ar: 'معامل التحميل α = عدد المفاتيح ÷ عدد الخانات. مع دالة هاش جيدة، متوسط طول السلسلة = α، ومتوسط البحث الناجح ≈ 1 + α/2. عند α = 1 (1,000 مفتاح و1,000 خانة): متوسط سلسلة 1 وبحث حوالي 1.5 مقارنة. عند α = 10: متوسط سلسلة 10 وبحث 6 مقارنات — أبطأ 4 مرات. الجداول الحقيقية بتعيد التحجيم (rehash) عند α ≈ 0.75، عشان كده البحث في القاموس (dict) في بايثون بيفضل قريب من O(1) لكنه مش مضمون — أسوأ حالة O(n) لو كل المفاتيح وقعت في خانة واحدة.',
    en: 'The load factor is alpha = keys / slots. With a good hash, the average chain length is alpha and a successful search averages about 1 + alpha/2 comparisons. At alpha = 1 (1,000 keys, 1,000 slots) the chain is 1 long and a search is about 1.5 comparisons. At alpha = 10 the chain is 10 and a search takes 6, four times slower. Real tables rehash near alpha = 0.75, which is why a Python dict lookup stays close to O(1), but nothing guarantees it: the worst case is O(n) when every key lands in one slot.'
  },
  tryThis: {
    ar: '<b>جرّب:</b> خلّي الخانات 100 وزوّد المفاتيح من 50 لـ 1,000 — شوف أطول سلسلة بتطلع.',
    en: '<b>Try this:</b> fix 100 slots and raise the keys from 50 to 1,000, watching the longest chain grow.'
  },
  schematic: true,
  source: { label: 'Hash table load factor — average chain length alpha', url: 'https://en.wikipedia.org/wiki/Hash_table' },

  init: function (api) {
    var st = api.stage({ ratio: 0.5 });
    var keys = 200, slots = 100;

    var mAlpha = api.metric({ label: { ar: 'معامل التحميل α', en: 'Load factor α' } });
    var mLong = api.metric({ label: { ar: 'أطول سلسلة', en: 'Longest chain' } });
    var mCmp = api.metric({ label: { ar: 'متوسط البحث', en: 'Average search' }, unit: 'مقارنة' });

    api.ui.slider(api.panel, {
      label: { ar: 'عدد المفاتيح', en: 'Keys' }, min: 10, max: 1000, step: 10, value: keys,
      format: function (v) { return String(v); }, oninput: function (v) { keys = v; draw(); }
    });
    api.ui.slider(api.panel, {
      label: { ar: 'عدد الخانات', en: 'Slots' }, min: 10, max: 500, step: 10, value: slots,
      format: function (v) { return String(v); }, oninput: function (v) { slots = v; draw(); }
    });

    // دالة هاش بسيطة: باقي القسمة على عدد الخانات (مع خلط بسيط للمفاتيح)
    function slotOf(k) { return (k * 2654435761 % 4294967296) % slots; }

    function draw() {
      var ctx = st.ctx, w = st.w, h = st.h;
      ctx.clearRect(0, 0, w, h);
      var bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, '#050a14'); bg.addColorStop(1, '#03060c');
      ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);

      // نوزّع المفاتيح على الخانات
      var counts = new Array(slots).fill(0);
      for (var k = 1; k <= keys; k++) counts[slotOf(k)]++;
      var longest = 0;
      for (var i = 0; i < slots; i++) longest = Math.max(longest, counts[i]);

      // رسم الخانات كأعمدة
      var gx0 = w * 0.08, gx1 = w * 0.94, gy0 = h * 0.82, gyT = h * 0.18;
      var bw = (gx1 - gx0) / slots;
      for (var s = 0; s < slots; s++) {
        var hgt = longest > 0 ? (counts[s] / longest) * (gy0 - gyT) : 0;
        ctx.fillStyle = counts[s] === 0 ? 'rgba(120,150,185,0.10)' : 'rgba(55,214,194,0.65)';
        ctx.fillRect(gx0 + s * bw, gy0 - hgt, Math.max(1, bw - 0.6), hgt);
      }
      ctx.strokeStyle = 'rgba(120,160,200,0.35)';
      ctx.beginPath(); ctx.moveTo(gx0, gy0); ctx.lineTo(gx1, gy0); ctx.stroke();

      // خط متوسط الطول
      var avg = keys / slots;
      var ay = gy0 - (avg / longest) * (gy0 - gyT);
      ctx.strokeStyle = '#f7b23f';
      ctx.setLineDash([4, 4]);
      ctx.beginPath(); ctx.moveTo(gx0, ay); ctx.lineTo(gx1, ay); ctx.stroke();
      ctx.setLineDash([]);

      ctx.font = '600 10.5px "Noto Kufi Arabic",system-ui,sans-serif';
      ctx.textAlign = 'left';
      ctx.fillStyle = '#f7b23f';
      ctx.fillText(api.t('المتوسط α', 'average α') + ' = ' + avg.toFixed(1), gx0 + 4, ay - 6);
      ctx.fillStyle = 'rgba(160,185,215,0.75)';
      ctx.fillText(api.t('كل عمود = خانة، وارتفاعه عدد المفاتيح فيها', 'each column is a slot; its height is how many keys landed there'), gx0, gy0 + 22);

      mAlpha.set(avg.toFixed(2));
      mLong.set(String(longest));
      mCmp.set((1 + avg / 2).toFixed(1));
    }

    api.setTakeaway(api.t(
      '<b>الخلاصة:</b> الهاش بيدّي O(1) في المتوسط مش في الضمان. لما المفاتيح تكتر عن الخانات، السلاسل بتطول والبحث بيرجع خطي.',
      '<b>Takeaway:</b> Hashing gives O(1) on average, not by guarantee. Push more keys than slots and the chains grow until lookups turn linear.'));

    api.anim(function () { draw(); });
    draw();
  }
});
