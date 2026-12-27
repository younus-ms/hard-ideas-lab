LAB.define({
  id: 'chaos', num: 93,
  category: 'maths',
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M3 17c3 0 4-10 7-10s2 8 5 8 3-5 6-5"/><path d="M3 20c4 0 5-6 8-6s3 4 6 4 2-2 4-2" opacity=".5"/></svg>',
  title: { ar: 'فرق بسيط بيكبر لحد ما يقلب كل حاجة', en: 'A tiny difference that takes over' },
  subtitle: { ar: 'الفوضى والحساسية للشروط الابتدائية', en: 'Chaos and sensitive dependence' },
  card: { ar: 'في أنظمة كتير فرق واحد في المليون في البداية بيبقى فرق كامل بعد 30 خطوة. ده مش عشوائية — ده نظام حتمي بيضخّم الأخطاء.', en: 'In many systems a difference of one in a million becomes a total difference after 30 steps. That is not randomness: it is a deterministic system amplifying error.' },
  fact: {
    ar: 'خريطة لوجستية: x ← r·x·(1−x). عند r = 2.8 النظام بيستقر على قيمة ثابتة (0.643) والفرق الصغير بيموت. عند r = 3.9 النظام بيبقى فوضوي: مسارين بفارق 0.000001 في البداية بيتفقوا أول 10–15 خطوة وبعدها بيختلفوا تمامًا، ومعدل التباعد أسّي (أس ليابونوف موجب). ده اللي بيخلي التنبؤ بالطقس بعيد المدى مستحيل: النماذج حتمية، بس الخطأ في القياس الأولي بيكبر أسّيًا لحد ما يغطي كل الحالات الممكنة.',
    en: 'The logistic map is x -> r x (1 - x). At r = 2.8 it settles on a fixed point (0.643) and a small difference dies. At r = 3.9 it is chaotic: two paths starting 0.000001 apart agree for 10 to 15 steps and then differ completely, with exponential separation (a positive Lyapunov exponent). That is why long-range weather forecasting is impossible: the models are deterministic, but error in the initial measurement grows exponentially until it covers every possible state.'
  },
  tryThis: {
    ar: '<b>جرّب:</b> نزّل r من 3.9 لـ 2.8 وشوف المسارين بيرجعوا يتفقوا — نفس المعادلة، بس الفوضى اختفت.',
    en: '<b>Try this:</b> drop r from 3.9 to 2.8 and watch the two paths agree again: same equation, the chaos is gone.'
  },
  schematic: false,
  source: { label: 'Logistic map — Wikipedia', url: 'https://en.wikipedia.org/wiki/Logistic_map' },

  init: function (api) {
    var st = api.stage({ ratio: 0.50 });
    var r = 3.9, x0 = 0.3;
    var STEPS = 40;
    var EPS = 1e-6; // الفرق الصغير في الشرط الابتدائي

    var mSplit = api.metric({ label: { ar: 'الخطوة اللي اتفصلوا فيها', en: 'Split at step' } });
    var mGap = api.metric({ label: { ar: 'الفرق بعد 30 خطوة', en: 'Gap after 30' } });
    var mVerdict = api.metric({ label: { ar: 'النظام', en: 'System' } });

    api.ui.slider(api.panel, {
      label: { ar: 'معامل النمو r', en: 'Growth rate r' }, min: 2.5, max: 4, step: 0.01, value: r,
      format: function (v) { return v.toFixed(2); }, oninput: function (v) { r = v; draw(); }
    });
    api.ui.slider(api.panel, {
      label: { ar: 'القيمة الابتدائية', en: 'Starting value' }, min: 0.1, max: 0.9, step: 0.01, value: x0,
      format: function (v) { return v.toFixed(2); }, oninput: function (v) { x0 = v; draw(); }
    });

    // توليد مسارين: واحد من x0 وواحد من x0 + 1e-6
    function paths() {
      var a = [x0], b = [x0 + EPS];
      for (var i = 0; i < STEPS; i++) {
        a.push(r * a[i] * (1 - a[i]));
        b.push(r * b[i] * (1 - b[i]));
      }
      return { a: a, b: b };
    }

    function draw() {
      var ctx = st.ctx, w = st.w, h = st.h;
      ctx.clearRect(0, 0, w, h);
      var bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, '#050a14'); bg.addColorStop(1, '#03060c');
      ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);

      var p = paths();
      var gx0 = w * 0.10, gx1 = w * 0.94, gy0 = h * 0.80, gyT = h * 0.14;
      function X(i) { return gx0 + (i / STEPS) * (gx1 - gx0); }
      function Y(v) { return gy0 - v * (gy0 - gyT); }

      ctx.strokeStyle = 'rgba(120,160,200,0.3)'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(gx0, gy0); ctx.lineTo(gx1, gy0); ctx.moveTo(gx0, gy0); ctx.lineTo(gx0, gyT); ctx.stroke();

      // المسار الأول
      ctx.beginPath();
      for (var i = 0; i <= STEPS; i++) { if (i === 0) ctx.moveTo(X(i), Y(p.a[i])); else ctx.lineTo(X(i), Y(p.a[i])); }
      ctx.strokeStyle = '#37d6c2'; ctx.lineWidth = 2.2; ctx.stroke();

      // المسار الثاني (بفرق 0.000001 في البداية)
      ctx.beginPath();
      for (var j = 0; j <= STEPS; j++) { if (j === 0) ctx.moveTo(X(j), Y(p.b[j])); else ctx.lineTo(X(j), Y(p.b[j])); }
      ctx.strokeStyle = 'rgba(247,178,63,0.85)'; ctx.lineWidth = 1.8; ctx.stroke();

      // أول خطوة بيتفقوا فيها لأ
      var split = -1;
      for (var k = 0; k <= STEPS; k++) { if (Math.abs(p.a[k] - p.b[k]) > 0.01) { split = k; break; } }

      ctx.font = '600 10.5px "Noto Kufi Arabic",system-ui,sans-serif';
      ctx.textAlign = 'left'; ctx.fillStyle = 'rgba(160,185,215,0.75)';
      ctx.fillText(api.t('القيمة', 'value'), gx0 + 4, gyT - 4);
      ctx.textAlign = 'right'; ctx.fillStyle = 'rgba(200,215,235,0.8)';
      ctx.fillText('1.0', gx0 - 8, gyT + 4); ctx.fillText('0', gx0 - 8, gy0 + 4);
      ctx.textAlign = 'left'; ctx.fillStyle = 'rgba(160,185,215,0.7)';
      ctx.fillText(api.t('الخطوات: 0 ← ' + STEPS + ' · مسارين بفرق 0.000001 في البداية', 'steps 0 to ' + STEPS + ' · two paths starting 0.000001 apart'), gx0 + 4, gy0 + 18);
      if (split > 0) {
        ctx.fillStyle = 'rgba(239,100,114,0.9)';
        ctx.fillText(api.t('الانفصال عند الخطوة ' + split, 'they split at step ' + split), X(split) + 6, gyT + 14);
      }

      var gap = Math.abs(p.a[30] - p.b[30]);
      mSplit.set(split > 0 ? String(split) : api.t('ما اتفصلوش', 'never'));
      mGap.set(gap.toFixed(4));
      mVerdict.set(r >= 3.57 ? api.t('فوضوي', 'chaotic') : api.t('مستقر', 'settles'));
      mVerdict.tone(r >= 3.57 ? '#ef6472' : '#37d6c2');
    }

    api.setTakeaway(api.t(
      '<b>الخلاصة:</b> نظام حتمي مش معناه نظام قابل للتنبؤ. لو الخطأ بيكبر أسّيًا، الفرق الصغير في القياس بيبقى فرق كبير في النتيجة.',
      '<b>Takeaway:</b> Deterministic does not mean predictable. When error grows exponentially, a small measurement error becomes a large difference in the outcome.'));

    api.anim(function () { draw(); });
    draw();
  }
});
