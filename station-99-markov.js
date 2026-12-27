LAB.define({
  id: 'markov', num: 99,
  category: 'maths',
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><circle cx="7" cy="7" r="3"/><circle cx="17" cy="17" r="3"/><path d="M10 8.5c4 1 5 2 6.5 6M14 15.5c-4-1-5-2-6.5-6"/></svg>',
  title: { ar: 'إزاي النظام بينسى بدايته', en: 'How a system forgets where it started' },
  subtitle: { ar: 'الحالة المستقرة لسلسلة ماركوف', en: 'The steady state of a Markov chain' },
  card: { ar: 'لو كل خطوة بتعتمد على اللي قبلها بس، النظام بيسيب أي ذاكرة للبداية ويستقر على نسبة ثابتة — بس سرعة الوصول بتختلف.', en: 'When each step depends only on the one before it, the system forgets its starting point and settles on a fixed share, though how fast it gets there varies.' },
  fact: {
    ar: 'خد الطقس: لو احتمال إن الشمس تتحول لمطر p = 0.2، واحتمال إن المطر يتحول لشمس q = 0.4. النسبة المستقرة للمشمس مش بتعتمد على p وq نفسهم، لكن على نسبتهم: q/(p+q) = 0.4/0.6 = 66.7%. لو بدأت من يوم مشمس أو من يوم ممطر، بعد 4 أيام النسبة توصل 66.7% في الحالتين — النظام نسي البداية. اللي بيتغير مع البداية هو عدد الأيام اللي محتاجها، واللي بيتحكم فيه هو p+q: كل يوم بيقفل جزء (1 − p − q) من الفرق، يعني كل ما p+q كبر النظام استقر أسرع. الفكرة دي أساس كل حاجة من ترتيب نتائج البحث لتحليل تسلسل الجينات.',
    en: 'Take the weather: if the chance of sun turning to rain is p = 0.2 and rain turning to sun is q = 0.4, the long-run share of sunny days does not depend on p and q separately, only on their ratio: q/(p+q) = 0.4/0.6 = 66.7%. Start on a sunny day or a rainy one and after 4 days both paths sit at 66.7%: the system has forgotten where it started. What the starting point does change is how many days it takes: each day closes a fraction 1 - p - q of the gap, so larger p+q settles faster. This idea underlies everything from search-result ranking to gene-sequence analysis.'
  },
  tryThis: {
    ar: '<b>جرّب:</b> خلّي p = q = 0.05 — النسبة المستقرة تفضل 50% لكن النظام محتاج أكتر من 30 يوم يوصلها. بعدين خلّيهم 0.5: بيستقر في يوم واحد.',
    en: '<b>Try this:</b> set p = q = 0.05 and the steady share stays at 50% but the system needs more than 30 days to get there. Then set both to 0.5: it settles in a single day.'
  },
  schematic: false,
  source: { label: 'Markov chain — Wikipedia', url: 'https://en.wikipedia.org/wiki/Markov_chain' },

  init: function (api) {
    var st = api.stage({ ratio: 0.46 });
    var p = 0.20;        // احتمال: مشمس ← ممطر
    var q = 0.40;        // احتمال: ممطر ← مشمس
    var startSunny = true; // الحالة اللي بنبدأ منها
    var DAYS = 30;       // عدد الأيام اللي بنرسمها

    var mSteady = api.metric({ label: { ar: 'النسبة المستقرة (مشمس)', en: 'Steady share (sunny)' }, unit: '%' });
    var mNow = api.metric({ label: { ar: 'عند اليوم 10', en: 'At day 10' }, unit: '%' });
    var mSpeed = api.metric({ label: { ar: 'الوصول للاستقرار', en: 'Time to settle' } });

    api.ui.slider(api.panel, {
      label: { ar: 'p: مشمس ← ممطر', en: 'p: sun to rain' }, min: 0.05, max: 0.95, step: 0.05, value: p,
      format: function (v) { return v.toFixed(2); }, oninput: function (v) { p = v; draw(); }
    });
    api.ui.slider(api.panel, {
      label: { ar: 'q: ممطر ← مشمس', en: 'q: rain to sun' }, min: 0.05, max: 0.95, step: 0.05, value: q,
      format: function (v) { return v.toFixed(2); }, oninput: function (v) { q = v; draw(); }
    });
    api.ui.button(api.panel, {
      label: { ar: 'ابدأ من الحالة التانية', en: 'Start from the other state' },
      onclick: function () { startSunny = !startSunny; draw(); }
    });

    // النسبة المستقرة: q/(p+q) — الحل الثابت لـ s = s(1−p) + (1−s)q
    function steady() { return q / (p + q); }

    // مسار النسبة على مدى الأيام: s_{t+1} = s_t(1−p) + (1−s_t)q
    function path() {
      var out = [startSunny ? 1 : 0], s = startSunny ? 1 : 0;
      for (var t = 1; t < DAYS; t++) { s = s * (1 - p) + (1 - s) * q; out.push(s); }
      return out;
    }

    function draw() {
      var ctx = st.ctx, w = st.w, h = st.h;
      ctx.clearRect(0, 0, w, h);
      var bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, '#050a14'); bg.addColorStop(1, '#03060c');
      ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);
      ctx.direction = 'ltr';

      var S = steady(), ps = path();

      // ===== الرسم التوضيحي للحالتين (شمال) =====
      var cx = w * 0.20, r = Math.min(w, h) * 0.085;
      var cyA = h * 0.30, cyB = h * 0.66;
      function node(x, y, label, color) {
        ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(120,150,185,0.10)'; ctx.fill();
        ctx.strokeStyle = color; ctx.lineWidth = 1.6; ctx.stroke();
        ctx.fillStyle = color; ctx.font = '600 11px "Noto Kufi Arabic",system-ui,sans-serif';
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(label, x, y);
        ctx.textBaseline = 'alphabetic';
      }
      node(cx, cyA, api.t('مشمس', 'sunny'), '#f7b23f');
      node(cx, cyB, api.t('ممطر', 'rain'), '#5b9bd9');

      // أسهم الانتقال (منحنية على يمين الدائرتين)
      function arrow(x1, y1, x2, y2, bend, color) {
        var mx = (x1 + x2) / 2 + bend, my = (y1 + y2) / 2;
        ctx.beginPath(); ctx.moveTo(x1, y1); ctx.quadraticCurveTo(mx, my, x2, y2);
        ctx.strokeStyle = color; ctx.lineWidth = 1.5; ctx.stroke();
        var ang = Math.atan2(y2 - my, x2 - mx);
        ctx.beginPath();
        ctx.moveTo(x2, y2);
        ctx.lineTo(x2 - 7 * Math.cos(ang - 0.4), y2 - 7 * Math.sin(ang - 0.4));
        ctx.lineTo(x2 - 7 * Math.cos(ang + 0.4), y2 - 7 * Math.sin(ang + 0.4));
        ctx.closePath(); ctx.fillStyle = color; ctx.fill();
      }
      arrow(cx + r * 0.5, cyA + r * 0.85, cx + r * 0.5, cyB - r * 0.85, r * 1.5, '#f7b23f');
      arrow(cx - r * 0.5, cyB - r * 0.85, cx - r * 0.5, cyA + r * 0.85, -r * 1.5, '#5b9bd9');
      ctx.font = '700 10px ui-monospace,monospace';
      ctx.textAlign = 'left'; ctx.fillStyle = '#f7b23f';
      ctx.fillText('p = ' + p.toFixed(2), cx + r * 2.0, (cyA + cyB) / 2 - 6);
      ctx.textAlign = 'right'; ctx.fillStyle = '#5b9bd9';
      ctx.fillText('q = ' + q.toFixed(2), cx - r * 2.0, (cyA + cyB) / 2 - 6);

      // ===== منحنى التقارب (يمين) =====
      var gx0 = w * 0.40, gx1 = w * 0.95, gy0 = h * 0.16, gy1 = h * 0.78;
      function X(t) { return gx0 + (t / (DAYS - 1)) * (gx1 - gx0); }
      function Y(v) { return gy1 - v * (gy1 - gy0); }

      ctx.strokeStyle = 'rgba(120,150,185,0.18)'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(gx0, gy1); ctx.lineTo(gx1, gy1); ctx.stroke();

      // خط الحالة المستقرة
      ctx.setLineDash([5, 5]); ctx.strokeStyle = 'rgba(91,217,122,0.75)';
      ctx.beginPath(); ctx.moveTo(gx0, Y(S)); ctx.lineTo(gx1, Y(S)); ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = 'rgba(91,217,122,0.9)'; ctx.font = '600 10px "Noto Kufi Arabic",system-ui,sans-serif';
      ctx.textAlign = 'right';
      ctx.fillText(api.t('المستقرة ' + (S * 100).toFixed(1) + '%', 'steady ' + (S * 100).toFixed(1) + '%'), gx1, Y(S) - 7);

      // المسار
      ctx.beginPath();
      for (var i = 0; i < ps.length; i++) {
        var px = X(i), py = Y(ps[i]);
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.strokeStyle = '#37d6c2'; ctx.lineWidth = 2.2; ctx.stroke();
      for (var j = 0; j < ps.length; j++) {
        ctx.beginPath(); ctx.arc(X(j), Y(ps[j]), 2.2, 0, Math.PI * 2);
        ctx.fillStyle = '#37d6c2'; ctx.fill();
      }

      // محاور
      ctx.font = '600 9.5px ui-monospace,monospace'; ctx.fillStyle = 'rgba(160,185,215,0.7)';
      ctx.textAlign = 'center';
      for (var d = 0; d < DAYS; d += 5) ctx.fillText(String(d), X(d), gy1 + 16);
      ctx.textAlign = 'left';
      ctx.fillText('100%', gx0 - 30, gy0 + 4);
      ctx.fillText('0%', gx0 - 30, gy1 + 4);
      ctx.font = '600 10px "Noto Kufi Arabic",system-ui,sans-serif';
      ctx.textAlign = 'right';
      ctx.fillText(api.t('الأيام', 'days'), gx1, gy1 + 32);

      // أول يوم وصل فيه الفرق عن المستقرة لأقل من 1%
      var settle = -1;
      for (var k2 = 0; k2 < ps.length; k2++) if (Math.abs(ps[k2] - S) < 0.01) { settle = k2; break; }

      mSteady.set((S * 100).toFixed(1));
      mNow.set((ps[10] * 100).toFixed(1));
      mSpeed.set(settle < 0 ? api.t('أكتر من ' + DAYS + ' يوم', 'over ' + DAYS + ' days')
                            : api.t(settle + ' يوم', settle + ' days'));
      mSpeed.tone(settle >= 0 && settle <= 10 ? '#5bd97a' : '#f7b23f');
    }

    api.setTakeaway(api.t(
      '<b>الخلاصة:</b> في سلسلة ماركوف النتيجة النهائية بتتحكم فيها نسب الانتقال مش البداية — البداية بتحدد الطريق بس.',
      '<b>Takeaway:</b> In a Markov chain the destination is set by the transition rates, not the start; the start only sets the route.'));

    api.anim(function () { draw(); });
    draw();
  }
});
