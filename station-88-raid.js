LAB.define({
  id: 'raid', num: 88,
  category: 'computing',
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><rect x="3" y="4" width="5" height="16" rx="1"/><rect x="10" y="4" width="5" height="16" rx="1"/><rect x="17" y="4" width="4" height="16" rx="1"/></svg>',
  title: { ar: 'RAID: السعة ولا الأمان؟', en: 'RAID: capacity or safety?' },
  subtitle: { ar: 'السعة مقابل التكرار', en: 'Capacity against redundancy' },
  card: { ar: 'كل مستوى RAID بيقايض سعة مقابل تحمّل الأعطال: التكرار بياخد مساحة، والمساحة الزيادة مش بتحمي من حاجة.', en: 'Every RAID level trades capacity for fault tolerance. Redundancy costs space, and extra space alone protects nothing.' },
  fact: {
    ar: 'RAID 0 بيوزّع البيانات على كل الأقراص من غير نسخ: السعة الكاملة والسرعة الأعلى، لكن قرص واحد واقع = كل البيانات راحت. RAID 1 بينسخ كل قرص: نص السعة، ويتحمل قرص واحد. RAID 5 بيحسب بت تكافؤ واحد لكل شريط: بيخسر قرص واحد من السعة ويتحمل عطل قرص واحد. RAID 6 بيحسب بتين: بيخسر قرصين ويتحمل عطلين. RAID 10 بيجمع المرايا والتوزيع: نص السعة، ويتحمل قرص من كل مرآة. ملاحظة مهمة: التكرار بيحمي من عطل القرص، مش من الحذف بالغلط ولا الفيروسات — عشان كده النسخ الاحتياطي حاجة تانية.',
    en: 'RAID 0 stripes data across all disks: full capacity and the most speed, but one failed disk loses everything. RAID 1 mirrors every disk: half the capacity, survives one disk. RAID 5 keeps one parity block per stripe: you lose one disk of capacity and survive one failure. RAID 6 keeps two: you lose two and survive two. RAID 10 combines mirroring and striping: half the capacity and one disk per mirror. The important part: redundancy protects against a dead disk, not against a mistaken delete or a virus, which is why backups are a separate thing.'
  },
  tryThis: {
    ar: '<b>جرّب:</b> زوّد الأقراص وشوف السعة المفيدة بتتحرك إزاي في كل مستوى — RAID 5 بيخسر قرص واحد بس مهما زاد العدد، RAID 1 بيخسر النص دايمًا.',
    en: '<b>Try this:</b> add disks and watch usable capacity move in each level: RAID 5 loses exactly one disk however many you add, RAID 1 always loses half.'
  },
  schematic: true,
  source: { label: 'Standard RAID levels — Wikipedia', url: 'https://en.wikipedia.org/wiki/Standard_RAID_levels' },

  init: function (api) {
    var st = api.stage({ ratio: 0.46 });
    var disks = 4, level = '5';
    var TB = 4; // سعة كل قرص بالتيرابايت

    var mCap = api.metric({ label: { ar: 'السعة المفيدة', en: 'Usable capacity' }, unit: 'TB' });
    var mPct = api.metric({ label: { ar: 'من الإجمالي', en: 'Of raw' }, unit: '%' });
    var mTol = api.metric({ label: { ar: 'يتحمل أعطال', en: 'Survives' }, unit: 'أقراص' });

    api.ui.slider(api.panel, {
      label: { ar: 'عدد الأقراص', en: 'Disks' }, min: 2, max: 8, step: 1, value: disks,
      format: function (v) { return String(v); }, oninput: function (v) { disks = v; draw(); }
    });
    api.ui.segmented(api.panel, {
      label: { ar: 'مستوى RAID', en: 'RAID level' }, value: '5',
      options: [{ value: '0', label: { ar: '0', en: '0' } }, { value: '1', label: { ar: '1', en: '1' } },
                { value: '5', label: { ar: '5', en: '5' } }, { value: '6', label: { ar: '6', en: '6' } },
                { value: '10', label: { ar: '10', en: '10' } }],
      onchange: function (v) { level = v; draw(); }
    });

    // السعة المفيدة والتحمل لكل مستوى. RAID 10 بيحتاج عدد زوجي.
    function calc() {
      var n = disks;
      if (level === '0') return { usable: n, tol: 0, note: api.t('سرعة كاملة، مفيش حماية', 'full speed, no protection') };
      if (level === '1') return { usable: Math.floor(n / 2), tol: 1, note: api.t('نسخة كاملة من كل قرص', 'a full copy of every disk') };
      if (level === '5') return { usable: n - 1, tol: 1, note: api.t('بت تكافؤ واحد لكل شريط', 'one parity block per stripe') };
      if (level === '6') return { usable: n - 2, tol: 2, note: api.t('بتين تكافؤ لكل شريط', 'two parity blocks per stripe') };
      var even = n % 2 ? n - 1 : n;
      return { usable: even / 2, tol: 1, note: api.t('مرايا + توزيع', 'mirrors plus striping') };
    }

    function draw() {
      var ctx = st.ctx, w = st.w, h = st.h;
      ctx.clearRect(0, 0, w, h);
      var bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, '#050a14'); bg.addColorStop(1, '#03060c');
      ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);

      var c = calc();
      var n = disks;
      var dw = (w * 0.80) / n;
      var x0 = w * 0.10, y0 = h * 0.14, dh = h * 0.44;
      var blocks = 6;

      for (var d = 0; d < n; d++) {
        var x = x0 + d * dw;
        // جسم القرص
        ctx.fillStyle = 'rgba(120,150,185,0.10)';
        ctx.fillRect(x, y0, dw - 8, dh);
        ctx.strokeStyle = 'rgba(120,150,185,0.35)'; ctx.lineWidth = 1;
        ctx.strokeRect(x, y0, dw - 8, dh);

        // البلوكات: بيانات (تيل) أو تكافؤ (برتقالي) حسب المستوى
        for (var b = 0; b < blocks; b++) {
          var by = y0 + 4 + b * ((dh - 8) / blocks);
          var bh = (dh - 8) / blocks - 3;
          var isParity = false;
          if (level === '5') isParity = (b % n) === d;
          if (level === '6') isParity = (b % n) === d || ((b + 1) % n) === d;
          if (level === '1' || level === '10') {
            // في المرايا: القرص الفردي نسخة من اللي قبله (مش سعة زيادة)
            ctx.fillStyle = (d % 2) === 1 ? 'rgba(247,178,63,0.45)' : 'rgba(55,214,194,0.55)';
          } else {
            // في 0 و5 و6 كل الأقراص مستخدمة؛ التكافؤ بيتوزّع عليها كلها
            ctx.fillStyle = isParity ? 'rgba(247,178,63,0.7)' : 'rgba(55,214,194,0.55)';
          }
          ctx.fillRect(x + 4, by, dw - 16, bh);
        }
        ctx.font = '600 10px ui-monospace,monospace';
        ctx.fillStyle = 'rgba(160,185,215,0.8)'; ctx.textAlign = 'center';
        ctx.fillText('D' + (d + 1), x + (dw - 8) / 2, y0 + dh + 16);
      }

      ctx.textAlign = 'left';
      ctx.font = '600 10.5px "Noto Kufi Arabic",system-ui,sans-serif';
      ctx.fillStyle = 'rgba(55,214,194,0.85)';
      ctx.fillText(api.t('■ بيانات', '■ data'), x0, h * 0.80);
      ctx.fillStyle = 'rgba(247,178,63,0.9)';
      ctx.fillText(api.t('■ تكافؤ/نسخة', '■ parity/copy'), x0 + w * 0.16, h * 0.80);
      ctx.fillStyle = 'rgba(160,185,215,0.7)';
      ctx.fillText('RAID ' + level + ' · ' + c.note, x0, h * 0.92);

      mCap.set(String(c.usable * TB));
      mPct.set(String(Math.round((c.usable / n) * 100)));
      mTol.set(String(c.tol));
    }

    api.setTakeaway(api.t(
      '<b>الخلاصة:</b> التكرار مساحته بتتدفع من السعة. RAID بيحمي من عطل القرص بس، مش من الحذف بالغلط — النسخة الاحتياطية حاجة تانية خالص.',
      '<b>Takeaway:</b> Redundancy is paid for in capacity. RAID protects against a dead disk, not against a mistaken delete; a backup is a different thing entirely.'));

    api.anim(function () { draw(); });
    draw();
  }
});
