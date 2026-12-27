LAB.define({
  id: 'scheduling', num: 89,
  category: 'computing',
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M3 6h10M3 12h6M3 18h13"/><path d="M17 6h4M13 12h8M19 18h2"/></svg>',
  title: { ar: 'مين بيستنى أكتر: FIFO ولا round robin', en: 'Who waits longer: FIFO or round robin' },
  subtitle: { ar: 'جدولة المعالج', en: 'CPU scheduling' },
  card: { ar: 'الجدولة بتحدد مين بياخد المعالج وإمتى. نفس المهام بترتيب مختلف بتدي متوسط انتظار مختلف تمامًا.', en: 'Scheduling decides who gets the CPU and when. The same jobs in a different order give a very different average wait.' },
  fact: {
    ar: 'خمس مهام بمدة تنفيذ 8 و4 و2 و1 و3 وحدات (الكل واصل في نفس الوقت). في FIFO بيتموا بالترتيب، ومتوسط الانتظار = (0+8+12+14+15)/5 = 9.8 وحدة، والمهمة القصيرة الأخيرة بتستنى 15. في round robin بكمية زمن 1، كل مهمة بتاخد دورة وتتنقل لآخر الطابور، فمتوسط الانتظار بينزل لحوالي 5.6 وحدة — المهام القصيرة بتخلص بدري. المقايضة: عدد تبديلات السياق بيكبر (وقت ضائع)، فاختيار الكمية الزمنية توازن بين الاستجابة والكفاءة.',
    en: 'Five jobs of 8, 4, 2, 1 and 3 units, all arriving at once. FIFO runs them in order: average wait is (0+8+12+14+15)/5 = 9.8 units, and the short last job waits 15. Round robin with a quantum of 1 gives each job one slice and rotates it to the back, dropping average wait to about 5.6 units, because short jobs finish early. The trade is context switches, which cost time, so the quantum balances responsiveness against overhead.'
  },
  tryThis: {
    ar: '<b>جرّب:</b> بدّل بين FIFO وround robin وغيّر الكمية الزمنية — شوف متوسط الانتظار وعدد التبديلات بيتحركوا في اتجاهين متعاكسين.',
    en: '<b>Try this:</b> switch between FIFO and round robin and change the quantum: average wait and the number of switches move in opposite directions.'
  },
  schematic: true,
  source: { label: 'Round-robin scheduling — Wikipedia', url: 'https://en.wikipedia.org/wiki/Round-robin_scheduling' },

  init: function (api) {
    var st = api.stage({ ratio: 0.50 });
    var rr = false, q = 1;
    var BURSTS = [8, 4, 2, 1, 3]; // مدد التنفيذ بالوحدات الزمنية
    var NAMES = ['A', 'B', 'C', 'D', 'E'];

    var mWait = api.metric({ label: { ar: 'متوسط الانتظار', en: 'Average wait' }, unit: 'وحدة' });
    var mTurn = api.metric({ label: { ar: 'متوسط الإنهاء', en: 'Average turnaround' }, unit: 'وحدة' });
    var mSwitch = api.metric({ label: { ar: 'تبديلات السياق', en: 'Context switches' } });

    api.ui.segmented(api.panel, {
      label: { ar: 'الخوارزمية', en: 'Algorithm' }, value: 'fifo',
      options: [{ value: 'fifo', label: { ar: 'FIFO', en: 'FIFO' } }, { value: 'rr', label: { ar: 'Round robin', en: 'Round robin' } }],
      onchange: function (v) { rr = v === 'rr'; draw(); }
    });
    api.ui.slider(api.panel, {
      label: { ar: 'الكمية الزمنية', en: 'Quantum' }, min: 1, max: 8, step: 1, value: q,
      format: function (v) { return v + ' وحدة'; }, oninput: function (v) { q = v; draw(); }
    });

    // محاكاة الجدولة: FIFO بالترتيب، أو round robin بطابور دوّار.
    // بترجع جدول التنفيذ (من/إلى/المهمة) ووقت الانتظار لكل مهمة.
    function simulate() {
      var n = BURSTS.length, left = BURSTS.slice(), started = [], waited = [], end = [], t = 0, seq = [], switches = 0, last = -1;
      if (!rr) {
        for (var i = 0; i < n; i++) {
          waited[i] = t; started[i] = t;
          seq.push({ job: i, from: t, to: t + left[i] });
          t += left[i]; end[i] = t;
        }
        switches = n - 1;
      } else {
        var queue = [];
        for (var k = 0; k < n; k++) queue.push(k);
        for (var j = 0; j < n; j++) waited[j] = -1;
        var guard = 0;
        while (queue.length && guard++ < 500) {
          var job = queue.shift();
          if (waited[job] < 0) waited[job] = t;
          var run = Math.min(q, left[job]);
          seq.push({ job: job, from: t, to: t + run });
          t += run; left[job] -= run;
          if (left[job] > 0) queue.push(job); else end[job] = t;
          if (last !== -1 && last !== job) switches++;
          last = job;
        }
      }
      var sumW = 0, sumT = 0;
      for (var m = 0; m < n; m++) { sumW += waited[m]; sumT += end[m]; }
      return { seq: seq, total: t, avgW: sumW / n, avgT: sumT / n, switches: switches };
    }

    function draw() {
      var ctx = st.ctx, w = st.w, h = st.h;
      ctx.clearRect(0, 0, w, h);
      var bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, '#050a14'); bg.addColorStop(1, '#03060c');
      ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);

      var sim = simulate();
      var gx0 = w * 0.14, gx1 = w * 0.94;
      var rowH = h * 0.12, top = h * 0.10;
      function X(t) { return gx0 + (t / sim.total) * (gx1 - gx0); }
      var COLORS = ['#37d6c2', '#5b9bd5', '#f7b23f', '#ef6472', '#9b8cf0'];

      // محور الزمن
      ctx.strokeStyle = 'rgba(120,160,200,0.25)'; ctx.lineWidth = 1;
      for (var t = 0; t <= sim.total; t += Math.ceil(sim.total / 10)) {
        ctx.beginPath(); ctx.moveTo(X(t), top - 6); ctx.lineTo(X(t), top + 5 * rowH); ctx.stroke();
        ctx.fillStyle = 'rgba(160,185,215,0.55)';
        ctx.font = '600 9px ui-monospace,monospace'; ctx.textAlign = 'center';
        ctx.fillText(String(t), X(t), top + 5 * rowH + 14);
      }

      // صف لكل مهمة: مستطيلات التنفيذ
      for (var i = 0; i < 5; i++) {
        var y = top + i * rowH;
        ctx.fillStyle = 'rgba(120,150,185,0.08)';
        ctx.fillRect(gx0, y, gx1 - gx0, rowH * 0.6);
        ctx.font = '600 11px ui-monospace,monospace';
        ctx.fillStyle = 'rgba(200,215,235,0.9)'; ctx.textAlign = 'right';
        ctx.fillText(NAMES[i] + ' (' + BURSTS[i] + ')', gx0 - 8, y + rowH * 0.42);
      }
      for (var k = 0; k < sim.seq.length; k++) {
        var s = sim.seq[k];
        var y2 = top + s.job * rowH;
        ctx.fillStyle = COLORS[s.job];
        ctx.globalAlpha = 0.85;
        ctx.fillRect(X(s.from), y2 + 2, Math.max(2, X(s.to) - X(s.from) - 1), rowH * 0.56);
        ctx.globalAlpha = 1;
      }

      ctx.textAlign = 'left';
      ctx.font = '600 10.5px "Noto Kufi Arabic",system-ui,sans-serif';
      ctx.fillStyle = 'rgba(160,185,215,0.7)';
      ctx.fillText(api.t('الزمن (وحدات) — كل مربع ملون شريحة تنفيذ', 'time in units; each coloured block is one slice'), gx0, h * 0.90);

      mWait.set(sim.avgW.toFixed(1));
      mTurn.set(sim.avgT.toFixed(1));
      mSwitch.set(String(sim.switches));
    }

    api.setTakeaway(api.t(
      '<b>الخلاصة:</b> ترتيب التنفيذ مش تفصيلة. نفس المهام بمتوسط انتظار مختلف، والمقايضة دايمًا: استجابة أسرع مقابل تبديلات أكتر.',
      '<b>Takeaway:</b> Run order is not a detail. Same jobs, different average wait, and the trade is always faster response against more context switches.'));

    api.anim(function () { draw(); });
    draw();
  }
});
