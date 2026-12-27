LAB.define({
  id: 'packets', num: 12,
  category: 'computing',
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><rect x="2.5" y="6" width="6" height="5" rx="1"/><rect x="9.5" y="13" width="6" height="5" rx="1"/><rect x="16" y="5" width="5.5" height="5" rx="1"/><path d="M8.5 8.5h6M15.5 15.5h3"/></svg>',
  title: { ar: 'الرزم بتوصل مبعترة — والترتيب بيتبني عند المستقبل', en: 'Packets arrive scrambled — the order is rebuilt at the receiver' },
  subtitle: { ar: 'الشبكات', en: 'Networking' },
  card: { ar: 'الرسالة بتتقطّع رزم، وكل واحدة بتمشي طريقها. المستقبل بيرتّبها بأرقام التسلسل مش بوقت الوصول.', en: 'A message is cut into packets that travel independently. The receiver orders them by sequence number, not by arrival time.' },
  fact: {
    ar: 'عشان الشبكة تشيل ملايين الرسايل مع بعض، الرسالة بتتقسم لرزم صغيرة، وكل رزمة بتحمل رقم تسلسل (sequence number). كل رزمة ممكن تمشي طريق مختلف وتوصل في وقت مختلف، والمستقبل بيحطها في مكانها بالرقم، ولو رزمة ضاعت بيرجع يطلبها. الرقم بيحدد المكان، مش الوقت — وده اللي بيخلّي الشبكة تشتغل حتى لو الترتيب اتلخبط.',
    en: 'To carry millions of messages at once, a message is split into small packets, each stamped with a sequence number. Packets may take different routes and arrive at different times; the receiver places each one by its number and asks again for any that are lost. The number defines the place, not the time, which is what lets the network cope with a scrambled order.'
  },
  tryThis: {
    ar: '<b>جرّب:</b> زوّد «الاهتزاز» لأقصى درجة واضغط إرسال. الرسالة هتوصل بنفس الترتيب في الآخر رغم إن الرزم وصلت مبعترة.',
    en: '<b>Try this:</b> push jitter to maximum and send. The message still assembles in the right order even though the packets arrived scrambled.'
  },
  schematic: true,
  source: { label: 'RFC 9293 — Transmission Control Protocol (sequence numbers, reassembly)', url: 'https://www.rfc-editor.org/rfc/rfc9293' },

  init: function (api) {
    var st = api.stage({ ratio: 0.52 });
    var MESSAGE = 'ICT-LAB';
    var jitter = 0.5, lossy = false;
    var packets = [], arrivals = 0, reordered = 0, dropped = 0, t = 0;

    var mGot = api.metric({ label: { ar: 'رزم وصلت', en: 'Packets arrived' }, unit: '/ 7' });
    var mRe = api.metric({ label: { ar: 'وصلت في غير ترتيبها', en: 'Out of order' } });
    var mDrop = api.metric({ label: { ar: 'رزم ضاعت وأُعيد إرسالها', en: 'Lost and resent' } });
    var mMsg = api.metric({ label: { ar: 'الرسالة عند المستقبل', en: 'Message at receiver' } });

    api.ui.slider(api.panel, {
      label: { ar: 'اهتزاز الشبكة (jitter)', en: 'Network jitter' }, min: 0, max: 1, step: 0.05, value: jitter,
      format: function (v) { return Math.round(v * 100) + '%'; },
      oninput: function (v) { jitter = v; }
    });
    api.ui.toggle(api.panel, {
      label: { ar: 'الشبكة بتضيّع رزم', en: 'Lossy network' }, value: false,
      onLabel: { ar: 'بتضيّع', en: 'Dropping' }, offLabel: { ar: 'سليمة', en: 'Clean' },
      onchange: function (v) { lossy = v; }
    });
    api.ui.button(api.panel, {
      label: { ar: 'أرسل الرسالة', en: 'Send the message' },
      onclick: send
    });

    function send() {
      packets = [];
      arrivals = 0; reordered = 0; dropped = 0; arrivalLog = [];
      var n = MESSAGE.length;
      var lastArrival = -1;
      for (var i = 0; i < n; i++) {
        var delay = 0.5 + Math.random() * jitter * 2.4;
        var lost = lossy && Math.random() < 0.18;
        packets.push({ seq: i, ch: MESSAGE.charAt(i), start: t, delay: delay, lost: lost, done: false, resent: false });
        if (lost) dropped++;
      }
      // ترتيب الوصول المتوقع: كل رزمة لها تأخير عشوائي مستقل عن رقم تسلسلها.
      draw();
    }

    function draw() {
      var ctx = st.ctx, w = st.w, h = st.h;
      ctx.clearRect(0, 0, w, h);
      var bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, '#050a14'); bg.addColorStop(1, '#03060c');
      ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);

      var leftX = w * 0.10, rightX = w * 0.90;
      var laneY = h * 0.26;
      ctx.font = '600 11px "Noto Kufi Arabic",system-ui,sans-serif';
      ctx.fillStyle = 'rgba(150,175,205,0.9)';
      ctx.textAlign = 'center';
      ctx.fillText(api.t('المُرسل', 'sender'), leftX, laneY - 22);
      ctx.fillText(api.t('المستقبل', 'receiver'), rightX, laneY - 22);

      ctx.strokeStyle = 'rgba(120,160,200,0.25)';
      ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.moveTo(leftX + 16, laneY); ctx.lineTo(rightX - 16, laneY); ctx.stroke();

      var bufferX = w * 0.30, bufferW = w * 0.40;
      var slotW = bufferW / MESSAGE.length;

      // packets in flight
      packets.forEach(function (p) {
        if (p.done) return;
        var prog = (t - p.start) / p.delay;
        if (prog >= 1) return;   // الرزمة وصلت بالفعل (المنطق في حلقة الحركة)
        var x = leftX + 16 + (rightX - leftX - 32) * Math.max(0, prog);
        var y = laneY - 10 + Math.sin(p.seq * 1.7) * 8;
        ctx.fillStyle = p.lost ? 'rgba(239,100,114,0.9)' : 'rgba(55,214,194,0.95)';
        ctx.fillRect(x - 9, y - 7, 18, 14);
        ctx.fillStyle = '#04121a';
        ctx.font = '700 9px system-ui,sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(String(p.seq), x, y + 3);
      });

      // receiver buffer
      ctx.font = '600 10.5px "Noto Kufi Arabic",system-ui,sans-serif';
      ctx.fillStyle = 'rgba(150,175,205,0.9)';
      ctx.textAlign = 'left';
      ctx.fillText(api.t('مخزن إعادة الترتيب (بالرقم)', 'reorder buffer (by number)'), bufferX, h * 0.62);
      var filled = 0;
      for (var i = 0; i < MESSAGE.length; i++) {
        var p = null;
        for (var k = 0; k < packets.length; k++) if (packets[k].seq === i && packets[k].done) p = packets[k];
        var x2 = bufferX + i * slotW;
        ctx.fillStyle = p ? 'rgba(55,214,194,0.85)' : 'rgba(255,255,255,0.05)';
        ctx.fillRect(x2 + 1, h * 0.66, slotW - 3, 34);
        if (p) {
          filled++;
          ctx.fillStyle = '#04121a';
          ctx.font = '700 15px system-ui,sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText(p.ch, x2 + slotW / 2, h * 0.66 + 23);
        }
      }

      var complete = filled === MESSAGE.length && packets.length > 0;
      ctx.textAlign = 'center';
      ctx.font = '700 14px "Noto Kufi Arabic",system-ui,sans-serif';
      ctx.fillStyle = complete ? '#5bd97a' : 'rgba(247,178,63,0.9)';
      ctx.fillText(complete ? api.t('الرسالة اتجمّعت: ' + MESSAGE, 'Message assembled: ' + MESSAGE)
        : api.t('مستني ' + (MESSAGE.length - filled) + ' رزمة', 'waiting for ' + (MESSAGE.length - filled) + ' more'), w / 2, h * 0.87);

      mGot.set(String(filled));
      mRe.set(String(reordered));
      mDrop.set(String(dropped));
      mMsg.set(complete ? MESSAGE : '—');
    }

    // عدد الرزم التي وصلت بترتيب مختلف عن أرقامها (يُحسب عند الوصول)
    var arrivalLog = [];
    function lastSeq() { return arrivalLog.length ? arrivalLog[arrivalLog.length - 1] : -1; }

    api.setTakeaway(api.t(
      '<b>الخلاصة:</b> الترتيب في الشبكة مش مضمون، لكن رقم التسلسل بيضمن إن المستقبل يبني الرسالة صح — والضياع بيتعوّض بإعادة الإرسال.',
      '<b>Takeaway:</b> Arrival order is never guaranteed, but the sequence number lets the receiver rebuild the message — and loss is repaired by resending.'));

    send();
    api.anim(function (dt) {
      t += dt;
      packets.forEach(function (p) {
        if (!p.done && (t - p.start) >= p.delay) {
          if (p.lost && !p.resent) { p.resent = true; p.start = t; p.delay = 0.8 + Math.random(); return; }
          p.done = true;
          arrivals++;
          arrivalLog.push(p.seq);
          if (arrivalLog.length > 1 && p.seq < arrivalLog[arrivalLog.length - 2]) reordered++;
        }
      });
      draw();
    });
    draw();
  }
});
