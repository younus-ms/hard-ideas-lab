LAB.define({
  id: 'collisions', num: 29,
  category: 'physics',
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><circle cx="7" cy="12" r="4"/><circle cx="17" cy="12" r="4"/><path d="M11 12h2"/></svg>',
  title: { ar: 'التصادم: الزخم بيتحفظ، الطاقة لأ', en: 'In a collision momentum is conserved, energy is not' },
  subtitle: { ar: 'الزخم', en: 'Momentum' },
  card: { ar: 'في أي تصادم الزخم الكلي ثابت. الطاقة الحركية بتتحفظ بس في التصادم المرن — غير كده بتتحول حرارة وصوت وتشوّه.', en: 'Total momentum is the same before and after any collision. Kinetic energy survives only in an elastic one; otherwise it turns into heat, sound and deformation.' },
  fact: {
    ar: 'الزخم p = m·v، ومجموعه قبل التصادم = مجموعه بعده. في التصادم المرن (كورتين بلياردو تقريبًا): v₁′ = (m₁−m₂)/(m₁+m₂)·v₁ و v₂′ = 2m₁/(m₁+m₂)·v₁. في التصادم التام عدم المرونة بيلتحموا: v = m₁v₁/(m₁+m₂). الطاقة المفقودة = ½·(m₁m₂/(m₁+m₂))·v₁² — نصيب «الكتلة المختزلة». لو كتلتين متساويتين ومرن: الأولى تقف والتانية تاخد السرعة كلها.',
    en: 'Momentum p = m·v, and the total before the collision equals the total after. Elastic (like billiard balls): v₁′ = (m₁−m₂)/(m₁+m₂)·v₁ and v₂′ = 2m₁/(m₁+m₂)·v₁. Perfectly inelastic, sticking together: v = m₁v₁/(m₁+m₂). The energy lost is ½·(m₁m₂/(m₁+m₂))·v₁², the reduced-mass share. Equal masses, elastic: the first stops and the second takes all the speed.'
  },
  tryThis: {
    ar: '<b>جرّب:</b> خلّي الكتلتين متساويتين واختار «مرن» — الكرة الأولى بتقف تمامًا والتانية بتمشي بنفس السرعة.',
    en: '<b>Try this:</b> set both masses equal and pick elastic: the first ball stops dead and the second leaves at the same speed.'
  },
  schematic: true,
  source: { label: 'Elastic and perfectly inelastic collisions — momentum conservation, reduced mass', url: 'https://en.wikipedia.org/wiki/Elastic_collision' },

  init: function (api) {
    var st = api.stage({ ratio: 0.42 });
    var m1 = 1, m2 = 1, v1 = 4, elastic = true;
    var x1 = 0.22, x2 = 0.78, vx1 = 0, vx2 = 0, phase = 'ready', flash = 0;

    var mP = api.metric({ label: { ar: 'الزخم الكلي', en: 'Total momentum' }, unit: 'kg·m/s' });
    var mKE = api.metric({ label: { ar: 'الطاقة الحركية', en: 'Kinetic energy' }, unit: 'J' });
    var mLost = api.metric({ label: { ar: 'الطاقة المفقودة', en: 'Energy lost' }, unit: 'J' });

    api.ui.slider(api.panel, {
      label: { ar: 'كتلة الكرة الأولى', en: 'First mass' }, min: 0.5, max: 5, step: 0.1, value: m1,
      format: function (v) { return v.toFixed(1) + ' kg'; }, oninput: function (v) { m1 = v; reset(); }
    });
    api.ui.slider(api.panel, {
      label: { ar: 'كتلة الكرة التانية', en: 'Second mass' }, min: 0.5, max: 5, step: 0.1, value: m2,
      format: function (v) { return v.toFixed(1) + ' kg'; }, oninput: function (v) { m2 = v; reset(); }
    });
    api.ui.slider(api.panel, {
      label: { ar: 'سرعة الكرة الأولى', en: 'First speed' }, min: 1, max: 10, step: 0.5, value: v1,
      format: function (v) { return v.toFixed(1) + ' m/s'; }, oninput: function (v) { v1 = v; reset(); }
    });
    api.ui.segmented(api.panel, {
      label: { ar: 'نوع التصادم', en: 'Collision type' }, value: 'elastic',
      options: [
        { value: 'elastic', label: { ar: 'مرن', en: 'elastic' } },
        { value: 'inelastic', label: { ar: 'يلتحمان', en: 'stick' } }
      ],
      onchange: function (v) { elastic = v === 'elastic'; reset(); }
    });

    // النتائج بعد التصادم: المرن يحفظ الزخم والطاقة، والالتحام يحفظ الزخم فقط
    function after() {
      if (elastic) {
        return {
          u1: (m1 - m2) / (m1 + m2) * v1,
          u2: 2 * m1 / (m1 + m2) * v1
        };
      }
      var u = m1 * v1 / (m1 + m2);
      return { u1: u, u2: u };
    }

    function reset() { x1 = 0.22; x2 = 0.78; vx1 = 0; vx2 = 0; phase = 'ready'; flash = 0; draw(); }

    function launch() { vx1 = v1 * 0.10; phase = 'moving'; }

    function draw() {
      var ctx = st.ctx, w = st.w, h = st.h;
      ctx.clearRect(0, 0, w, h);
      var bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, '#050a14'); bg.addColorStop(1, '#03060c');
      ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);

      var cy = h * 0.58;
      ctx.strokeStyle = 'rgba(120,160,200,0.3)';
      ctx.beginPath(); ctx.moveTo(w * 0.05, cy + 40); ctx.lineTo(w * 0.95, cy + 40); ctx.stroke();

      var r1 = 12 + m1 * 3.5, r2 = 12 + m2 * 3.5;
      var b1x = x1 * w, b2x = x2 * w;

      function ball(bx, by, r, color, label) {
        var g = ctx.createRadialGradient(bx - r * 0.3, by - r * 0.3, 2, bx, by, r);
        g.addColorStop(0, color[0]); g.addColorStop(1, color[1]);
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(bx, by, r, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.85)';
        ctx.font = '600 10px "Noto Kufi Arabic",system-ui,sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(label, bx, by + 3.5);
      }
      ball(b1x, cy, r1, ['#8fe8dc', '#2aa89a'], m1.toFixed(1));
      ball(b2x, cy, r2, ['#ffd79a', '#c98d45'], m2.toFixed(1));

      if (flash > 0) {
        ctx.strokeStyle = 'rgba(239,100,114,' + flash.toFixed(2) + ')';
        ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc((b1x + b2x) / 2, cy, 26 + (1 - flash) * 26, 0, Math.PI * 2); ctx.stroke();
        flash = Math.max(0, flash - 0.03);
      }

      ctx.textAlign = 'left';
      ctx.font = '600 11px "Noto Kufi Arabic",system-ui,sans-serif';
      ctx.fillStyle = 'rgba(150,175,205,0.85)';
      var a = after();
      ctx.fillText(api.t('قبل:  v₁ = ' + v1.toFixed(1) + ' m/s · v₂ = 0', 'before:  v₁ = ' + v1.toFixed(1) + ' m/s · v₂ = 0'), w * 0.06, h * 0.16);
      ctx.fillText(api.t('بعد:  v₁′ = ' + a.u1.toFixed(2) + ' · v₂′ = ' + a.u2.toFixed(2), 'after:  v₁′ = ' + a.u1.toFixed(2) + ' · v₂′ = ' + a.u2.toFixed(2)), w * 0.06, h * 0.16 + 20);

      var keBefore = 0.5 * m1 * v1 * v1;
      var keAfter = elastic ? 0.5 * m1 * a.u1 * a.u1 + 0.5 * m2 * a.u2 * a.u2
        : 0.5 * (m1 + m2) * a.u1 * a.u1;
      mP.set((m1 * v1).toFixed(1));
      mKE.set(keBefore.toFixed(1) + ' → ' + keAfter.toFixed(1));
      mLost.set(Math.max(0, keBefore - keAfter).toFixed(1));
      mLost.tone(keBefore - keAfter > 0.05 ? '#ef6472' : '#37d6c2');
    }

    api.ui.button(api.panel, {
      label: { ar: 'أطلق الكرة', en: 'Launch' },
      onclick: function () { reset(); launch(); }
    });

    api.setTakeaway(api.t(
      '<b>الخلاصة:</b> الزخم بيتحفظ دايمًا، الطاقة الحركية بس في التصادم المرن. الفرق بيروح حرارة وصوت — وده اللي بيخلّي التصادمات الحقيقية مش مثالية.',
      '<b>Takeaway:</b> Momentum is always conserved; kinetic energy only in an elastic collision. The difference leaves as heat and sound, which is why real collisions are never perfect.'));

    api.anim(function (dt) {
      if (phase === 'moving') {
        x1 += vx1 * dt;
        if (x1 * st.w + (12 + m1 * 3.5) >= x2 * st.w - (12 + m2 * 3.5)) {
          var a = after();
          phase = 'after'; flash = 1;
          vx1 = a.u1 * 0.10; vx2 = a.u2 * 0.10;
          if (!elastic) { x2 = x1 + ((12 + m1 * 3.5) + (12 + m2 * 3.5)) / st.w; }
        }
      } else if (phase === 'after') {
        x1 += vx1 * dt; x2 += vx2 * dt;
        if (x1 < 0.06 || x2 > 0.94) { phase = 'ready'; }
      }
      draw();
    });
    draw();
  }
});
