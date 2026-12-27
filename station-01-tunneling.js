LAB.define({
  // المحطة 1 — النفق الكمي (Quantum tunnelling)
  // الفكرة: جسيم طاقته أقل من ارتفاع الحاجز يستطيع عبوره باحتمال محسوب.
  // التفاعل: عرض الحاجز، ارتفاعه، وطاقة الجسيم.
  // الرسم: دالة موجية تتضاءل داخل الحاجز، وعدّاد جسيمات يعبر بصدق إحصائي.
  id: 'tunneling', num: 1,
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M2 16c2-4 4-4 6 0s4 4 6 0"/><path d="M14 16h8"/><path d="M11 4.5v5M13.5 4.5v5"/><path d="M15.5 4.5v5" opacity=".5"/></svg>',
  title: { ar: 'النفق الكمي: الجسيم بيعدّي من حاجز مستحيل', en: 'Quantum tunnelling: crossing a wall you cannot climb' },
  subtitle: { ar: 'ميكانيكا الكم', en: 'Quantum mechanics' },
  card: { ar: 'جسيم طاقته أقل من الحاجز بيعدّيه أحيانًا — باحتمال بيقلّ أُسّيًا مع العرض.', en: 'A particle with less energy than the barrier sometimes gets through, with a probability that falls exponentially with width.' },
  fact: {
    ar: 'لو رميت كورة على حيطة، الكورة ترتد. الإلكترون مختلف: دالته الموجية بتخترق الحاجز وتنكمش جواه، ولو الحاجز رفيع كفاية بيطلع الناحية التانية باحتمال محسوب. الاحتمال بيعتمد على عرض الحاجز وارتفاعه وطاقة الجسيم: عرض الضعف بيقلّله بمقدار أُسّي، وده اللي بيخلّي الميكروسكوب النفقي (STM) شغّال.',
    en: 'Throw a ball at a wall and it bounces back. An electron is different: its wavefunction leaks into the barrier and shrinks there, and if the barrier is thin enough it emerges on the far side with a calculable probability. That probability depends on the barrier width, its height and the particle energy: doubling the width cuts it exponentially, which is exactly what makes the scanning tunnelling microscope work.'
  },
  tryThis: {
    ar: '<b>جرّب:</b> اضغط «أطلق 1000 جسيم» عند العرض 0.3 نانومتر، وبعدين زوّد العرض لـ 0.9 وشوف العدد بيقرب من الصفر.',
    en: '<b>Try this:</b> fire 1000 particles at 0.3 nm width, then widen the barrier to 0.9 nm and watch the count collapse towards zero.'
  },
  schematic: true,
  source: { label: 'HyperPhysics — Barrier penetration (rectangular barrier)', url: 'http://hyperphysics.phy-astr.gsu.edu/hbase/quantum/barr.html' },

  init: function (api) {
    var st = api.stage({ ratio: 0.52 });
    // القيم الابتدائية: عرض 0.5 nm، حاجز 4.0 eV، إلكترون طاقته 1.0 eV
    // (قيم قريبة من ظروف الميكروسكوب النفقي STM). أي تغيير هنا يبدأ منه العرض.
    var W_NM = 0.5, V_EV = 4.0, E_EV = 1.0, phase = 0, fired = 0, passed = 0;
    var HB2M = 0.0381; // ħ²/2m for the electron, eV·nm²

    // احتمال العبور T للحاجز المستطيل (نتيجة معادلة شرودنجر، ليست تجريبية):
    //     T = 1 / (1 + V² sinh²(κL) / (4E(V−E)))      حيث  κ = √(2m(V−E))/ħ
    // الثابت HB2M = ħ²/2m = 0.0381 eV·nm² للإلكترون، وهو الذي يجعل κ بالنانومتر⁻¹.
    // عند κL > 20 يستحيل حساب sinh عدديًا (فائض)، فنستخدم التقريب الأُسّي:
    //     T ≈ 16E(V−E)/V² · e^(−2κL)
    // وهذا التقريب هو جوهر الدرس: كل نانومتر إضافي يضرب الاحتمال في e^(−2κ) تقريبًا.
    // لو كانت طاقة الجسيم ≥ ارتفاع الحاجز فالجسيم يمر كلاسيكيًا وT = 1.
    function transmission(E, V, L) {
      if (E >= V) return 1;
      var k = Math.sqrt((V - E) / HB2M);
      var x = k * L;
      var pref = 16 * E * (V - E) / (V * V);
      if (x > 20) return pref * Math.exp(-2 * x);
      var s = Math.sinh(x);
      return 1 / (1 + (V * V * s * s) / (4 * E * (V - E)));
    }

    // عرض الاحتمالات الصغيرة (مثل 4.2×10⁻⁴) بالصيغة العلمية مع أُس مرتفع،
    // لأنها أرقام لا تُقرأ كنسبة مئوية.
    function sci(x) {
      if (!isFinite(x) || x <= 0) return '0';
      if (x >= 0.01) return x < 1 ? x.toFixed(3) : x.toPrecision(2);
      var e = Math.floor(Math.log10(x));
      var m = x / Math.pow(10, e);
      var sup = String(e).replace('-', '⁻').replace(/[0-9]/g, function (d) { return '⁰¹²³⁴⁵⁶⁷⁸⁹'[+d]; });
      return m.toFixed(1) + '×10' + sup;
    }

    var mT = api.metric({ label: { ar: 'احتمال العبور T', en: 'Transmission probability T' } });
    var mOne = api.metric({ label: { ar: 'جسيم واحد من كل', en: 'One particle in' } });
    var mFired = api.metric({ label: { ar: 'جسيمات أُطلقت', en: 'Particles fired' } });
    var mPassed = api.metric({ label: { ar: 'عبروا الحاجز', en: 'Tunnelled through' } });

    // ثلاثة منزلقات تحكم: العرض (nm)، الارتفاع (eV)، الطاقة (eV).
    // الارتفاع يدفع الطاقة للأسفل إذا تجاوزته، حتى تبقى الحالة «نفق» لا «مرور كلاسيكي».
    var sWidth = api.ui.slider(api.panel, {
      label: { ar: 'عرض الحاجز', en: 'Barrier width' }, min: 0.1, max: 2, step: 0.05, value: W_NM,
      format: function (v) { return v.toFixed(2) + ' nm'; },
      oninput: function (v) { W_NM = v; draw(); }
    });
    var sHeight = api.ui.slider(api.panel, {
      label: { ar: 'ارتفاع الحاجز', en: 'Barrier height' }, min: 1, max: 5, step: 0.1, value: V_EV,
      format: function (v) { return v.toFixed(1) + ' eV'; },
      oninput: function (v) { V_EV = v; if (E_EV > v - 0.1) { E_EV = Math.max(0.2, v - 0.1); sEnergy.set(E_EV); } draw(); }
    });
    var sEnergy = api.ui.slider(api.panel, {
      label: { ar: 'طاقة الجسيم', en: 'Particle energy' }, min: 0.2, max: 4.9, step: 0.1, value: E_EV,
      format: function (v) { return v.toFixed(1) + ' eV'; },
      oninput: function (v) { E_EV = v; draw(); }
    });

    // محاكاة مونت كارلو صادقة: نطلق 1000 جسيم، كل واحد يعبر باحتمال T بالضبط،
    // ونعدّ من عبر فعلًا. عند T = 4×10⁻⁴ المتوقع صفر أو واحد من الألف — وهذا هو الدرس،
    // لا رسم تجميلي يوهم بأن العبور سهل.
    api.ui.button(api.panel, {
      label: { ar: 'أطلق 1000 جسيم', en: 'Fire 1000 particles' },
      onclick: function () {
        var T = transmission(E_EV, V_EV, W_NM);
        var hits = 0;
        for (var i = 0; i < 1000; i++) if (Math.random() < T) hits++;
        fired += 1000; passed += hits;
        draw();
      }
    });

    // الرسم: محور طاقة، الحاجز ككتلة، خط مستوى الطاقة E، والدالة الموجية:
    // موجة جيبية قبل الحاجز، تناقص أُسّي داخله، وسعة صغيرة بعده (√T).
    function draw() {
      var ctx = st.ctx, w = st.w, h = st.h;
      ctx.clearRect(0, 0, w, h);
      var bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, '#050a14'); bg.addColorStop(1, '#03060c');
      ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);

      var T = transmission(E_EV, V_EV, W_NM);
      var baseY = h * 0.86;
      var bx = w * 0.50;
      var bw = Math.max(10, W_NM * 90);
      var bh = (V_EV / 5) * h * 0.56;
      var eY = baseY - (E_EV / 5) * h * 0.56;

      // axis
      ctx.strokeStyle = 'rgba(120,155,195,0.35)'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(0, baseY); ctx.lineTo(w, baseY); ctx.stroke();
      ctx.font = '500 10.5px "Noto Kufi Arabic",system-ui,sans-serif';
      ctx.fillStyle = 'rgba(130,155,185,0.8)';
      ctx.textAlign = 'left';
      ctx.fillText(api.t('الطاقة', 'energy'), 12, baseY - 8);
      ctx.fillText('0', 8, baseY + 14);

      // barrier
      var bg2 = ctx.createLinearGradient(bx, baseY - bh, bx, baseY);
      bg2.addColorStop(0, 'rgba(239,100,114,0.55)'); bg2.addColorStop(1, 'rgba(239,100,114,0.18)');
      ctx.fillStyle = bg2;
      ctx.fillRect(bx, baseY - bh, bw, bh);
      ctx.strokeStyle = 'rgba(239,100,114,0.85)'; ctx.lineWidth = 1.2;
      ctx.strokeRect(bx, baseY - bh, bw, bh);
      ctx.save();
      ctx.translate(bx + bw / 2, baseY - bh / 2);
      ctx.rotate(-Math.PI / 2);
      ctx.textAlign = 'center';
      ctx.fillStyle = 'rgba(255,190,195,0.95)';
      ctx.font = '600 10.5px "Noto Kufi Arabic",system-ui,sans-serif';
      ctx.fillText(api.t('حاجز', 'barrier') + ' ' + V_EV.toFixed(1) + ' eV', 0, 4);
      ctx.restore();

      // energy level
      ctx.setLineDash([5, 5]);
      ctx.strokeStyle = 'rgba(55,214,194,0.75)';
      ctx.beginPath(); ctx.moveTo(10, eY); ctx.lineTo(w - 10, eY); ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = 'rgba(55,214,194,0.9)';
      ctx.textAlign = 'right';
      ctx.fillText('E = ' + E_EV.toFixed(1) + ' eV', w - 12, eY - 8);

      // wavefunction
      // κ هنا هو نفسه في معادلة العبور: كلما زاد ارتفاع الحاجز أو نقصت طاقة الجسيم
      // زاد κ، فتضاءل الاختراق داخل الحاجز أسرع.
      var kappa = Math.sqrt(Math.max(0.001, (V_EV - E_EV)) / HB2M);
      var k = 2 * Math.PI / 26;
      var amp = 26;
      ctx.beginPath();
      var first = true;
      for (var x = 8; x < w - 8; x += 1.4) {
        var y;
        if (x < bx) {
          y = eY + amp * Math.sin(k * (x - bx) + phase);
        } else if (x < bx + bw) {
          var frac = (x - bx) / bw;
          var decay = Math.exp(-kappa * W_NM * frac);
          y = eY + amp * decay * Math.sin(phase * 0.7);
        } else {
          var att = Math.max(0.05, Math.sqrt(T));
          y = eY + amp * att * Math.sin(k * (x - bx - bw) + phase);
        }
        if (first) { ctx.moveTo(x, y); first = false; } else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = 'rgba(247,178,63,0.9)';
      ctx.lineWidth = 1.6;
      ctx.stroke();

      // transmitted particle puffs
      ctx.fillStyle = 'rgba(91,217,122,0.9)';
      for (var i = 0; i < 5; i++) {
        var span = Math.max(60, w - bx - bw - 40);
        var px = bx + bw + 22 + ((phase * 40 + i * 70) % span);
        var py = eY + 30 + (i % 3) * 9;
        ctx.globalAlpha = 0.35 + 0.4 * ((i % 3) / 3);
        ctx.beginPath(); ctx.arc(px, py, 2.2, 0, Math.PI * 2); ctx.fill();
      }
      ctx.globalAlpha = 1;

      // T gauge
      var gx = 24, gy = 26, gw = Math.min(240, w * 0.34);
      ctx.fillStyle = 'rgba(255,255,255,0.06)';
      ctx.fillRect(gx, gy, gw, 8);
      var fill = Math.max(0.004, Math.min(1, (Math.log10(Math.max(T, 1e-12)) + 12) / 12));
      ctx.fillStyle = 'rgba(55,214,194,0.9)';
      ctx.fillRect(gx, gy, gw * fill, 8);
      ctx.font = '700 12px "Noto Kufi Arabic",system-ui,sans-serif';
      ctx.fillStyle = '#eaf1fa';
      ctx.textAlign = 'left';
      ctx.fillText('T = ' + sci(T), gx, gy + 30);

      mT.set(sci(T));
      var inv = T > 0 ? 1 / T : 0;
      mOne.set(T > 0 ? '1 / ' + (inv < 1e5 ? Math.round(inv).toLocaleString('en-US') : sci(inv)) : '—');
      mFired.set(api.fmt(fired));
      mPassed.set(api.fmt(passed));
      mPassed.tone(passed > 0 ? '#5bd97a' : '');
    }

    // الخلاصة المكتوبة للطالب: النفق ليس حظًا، بل تناقص أُسّي في احتمال العبور.
    api.setTakeaway(api.t(
      '<b>الخلاصة:</b> الجسيم مش «بيمرّ من الحيطة» بالحظ: دالته الموجية بتنكمش جوه الحاجز، وكل نانومتر زيادة في العرض بيقلّل احتمال العبور أُسّيًا.',
      '<b>Takeaway:</b> The particle does not sneak through by luck: its wavefunction shrinks inside the barrier, and every extra nanometre of width cuts the transmission probability exponentially.'));

    api.anim(function (dt) { phase += dt * 3.2; draw(); });
    draw();
  }
});
