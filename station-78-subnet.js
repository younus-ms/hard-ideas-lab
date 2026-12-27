LAB.define({
  id: 'subnet', num: 78,
  category: 'computing',
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M4 4h16v16H4z"/><path d="M4 10h16M10 10v10" opacity=".5"/><circle cx="7" cy="7" r="1.2"/><circle cx="14" cy="14" r="1.2"/></svg>',
  title: { ar: 'الشبكات الفرعية: البادئة هي اللي بتحدد الحجم', en: 'Subnets: the prefix decides the size' },
  subtitle: { ar: 'IP والبادئات CIDR', en: 'IP subnets and CIDR' },
  card: { ar: 'في IPv4 كل عنوان 32 بت. البادئة /24 معناها 24 بت للشبكة و8 بت للأجهزة = 254 جهاز قابل للاستخدام.', en: 'An IPv4 address is 32 bits. A /24 prefix leaves 8 bits for hosts: 254 usable addresses.' },
  fact: {
    ar: 'عدد العناوين = 2^(32 − البادئة). البادئة /24 تدّي 256 عنوان، لكن أول عنوان (عنوان الشبكة) وآخر عنوان (broadcast) مش بيتخصّصوا لأجهزة، فالقابل للاستخدام 254. /25 = 126، /26 = 62، /27 = 30، /28 = 14، /30 = 2 (اتصال نقطة لنقطة)، /31 = 2 بدون broadcast (RFC 3021). العناوين الخاصة (RFC 1918): 10.0.0.0/8، 172.16.0.0/12، 192.168.0.0/16 — مش بتتوجه على الإنترنت. القناع للبادئة /24 = 255.255.255.0 = 0xFFFFFF00.',
    en: 'Addresses in a block: 2^(32 − prefix). A /24 gives 256 addresses, but the first (network) and last (broadcast) are reserved, leaving 254 for hosts. /25 gives 126, /26 gives 62, /27 gives 30, /28 gives 14, /30 gives 2 for point-to-point links, and /31 gives 2 with no broadcast under RFC 3021. Private ranges from RFC 1918 are 10.0.0.0/8, 172.16.0.0/12 and 192.168.0.0/16; they are never routed on the public internet. The /24 mask is 255.255.255.0, or 0xFFFFFF00.'
  },
  tryThis: {
    ar: '<b>جرّب:</b> حرّك البادئة من /24 لـ /28 — عدد الأجهزة بينزل من 254 لـ 14 بنفس العنوان الأساسي.',
    en: '<b>Try this:</b> move the prefix from /24 to /28 and watch usable hosts fall from 254 to 14 on the same base address.'
  },
  schematic: false,
  source: { label: 'CIDR notation — 2^(32−prefix) addresses per block', url: 'https://en.wikipedia.org/wiki/Classless_Inter-Domain_Routing' },

  init: function (api) {
    var st = api.stage({ ratio: 0.44 });
    var prefix = 24;
    // عنوان أساسي: 192.168.10.0
    var BASE = (192 << 24 | 168 << 16 | 10 << 8 | 0) >>> 0;

    var mHosts = api.metric({ label: { ar: 'أجهزة قابلة للاستخدام', en: 'Usable hosts' } });
    var mMask = api.metric({ label: { ar: 'القناع', en: 'Netmask' } });
    var mRange = api.metric({ label: { ar: 'المدى', en: 'Range' } });

    api.ui.slider(api.panel, {
      label: { ar: 'طول البادئة', en: 'Prefix length' }, min: 8, max: 30, step: 1, value: prefix,
      format: function (v) { return '/' + v; }, oninput: function (v) { prefix = v; draw(); }
    });

    function ipStr(n) { return [(n >>> 24) & 255, (n >>> 16) & 255, (n >>> 8) & 255, n & 255].join('.'); }
    // قناع الشبكة من طول البادئة
    function mask(p) { return p === 0 ? 0 : (0xFFFFFFFF << (32 - p)) >>> 0; }

    function draw() {
      var ctx = st.ctx, w = st.w, h = st.h;
      ctx.clearRect(0, 0, w, h);
      var bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, '#050a14'); bg.addColorStop(1, '#03060c');
      ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);

      var m = mask(prefix);
      var net = (BASE & m) >>> 0;
      var bcast = (net | (~m >>> 0)) >>> 0;

      // 32 خانة بت: بتات الشبكة بلون، وبتات الأجهزة بلون تاني
      var cw = (w * 0.86) / 32, ch = cw * 1.6;
      var x0 = w * 0.07, y0 = h * 0.30;
      var bits = [];
      for (var i = 31; i >= 0; i--) bits.push((net >>> i) & 1);
      ctx.font = '600 ' + Math.max(8, cw * 0.8) + 'px ui-monospace,monospace';
      ctx.textAlign = 'center';
      for (var j = 0; j < 32; j++) {
        var isNet = j < prefix;
        var x = x0 + j * cw;
        ctx.fillStyle = isNet ? 'rgba(239,100,114,0.25)' : 'rgba(55,214,194,0.22)';
        ctx.fillRect(x, y0, cw - 2, ch);
        ctx.fillStyle = isNet ? 'rgba(239,100,114,0.95)' : 'rgba(55,214,194,0.95)';
        ctx.fillText(String(bits[j]), x + (cw - 2) / 2, y0 + ch * 0.66);
        // فاصل كل 8 بتات
        if ((j + 1) % 8 === 0 && j < 31) {
          ctx.strokeStyle = 'rgba(200,215,235,0.35)';
          ctx.beginPath(); ctx.moveTo(x + cw - 1, y0 - 4); ctx.lineTo(x + cw - 1, y0 + ch + 4); ctx.stroke();
        }
      }

      ctx.font = '600 11px "Noto Kufi Arabic",system-ui,sans-serif';
      ctx.textAlign = 'left';
      ctx.fillStyle = 'rgba(239,100,114,0.95)';
      ctx.fillText(api.t('بتات الشبكة: ' + prefix, 'network bits: ' + prefix), x0, y0 - 12);
      ctx.fillStyle = 'rgba(55,214,194,0.95)';
      ctx.fillText(api.t('بتات الأجهزة: ' + (32 - prefix), 'host bits: ' + (32 - prefix)), x0 + w * 0.30, y0 - 12);

      ctx.fillStyle = 'rgba(200,215,235,0.9)';
      ctx.font = '700 13px ui-monospace,monospace';
      ctx.fillText(ipStr(net) + ' /' + prefix, x0, y0 + ch + 30);
      ctx.fillStyle = 'rgba(160,185,215,0.8)';
      ctx.font = '600 10.5px "Noto Kufi Arabic",system-ui,sans-serif';
      ctx.fillText(api.t('عنوان الشبكة', 'network address'), x0, y0 + ch + 48);
      ctx.fillText(ipStr(bcast), x0 + w * 0.45, y0 + ch + 30);
      ctx.fillText(api.t('broadcast', 'broadcast'), x0 + w * 0.45, y0 + ch + 48);

      mHosts.set(String(Math.max(0, Math.pow(2, 32 - prefix) - 2)));
      mMask.set(ipStr(m));
      mRange.set(ipStr((net + 1) >>> 0) + ' – ' + ipStr((bcast - 1) >>> 0));
    }

    api.setTakeaway(api.t(
      '<b>الخلاصة:</b> كل بت تاخدها للشبكة بتنصّف عدد الأجهزة. /24 = 254 جهاز، /28 = 14، /30 = 2 — والاختيار بيحدد حجم الشبكة مش العنوان.',
      '<b>Takeaway:</b> Every bit you give to the network halves the hosts: /24 is 254, /28 is 14, /30 is 2. The prefix, not the address, sets the size.'));

    api.anim(function () { draw(); });
    draw();
  }
});
