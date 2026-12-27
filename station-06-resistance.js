LAB.define({
  // المحطة 6 — مقاومة المضاد الحيوي (Antibiotic resistance)
  // الفكرة: الجرعة لا تصنع مقاومة، بل تزيل المنافسة، فتتكاثر المقاومة الموجودة أصلًا.
  // التفاعل: قوة الجرعة وعدد الأجيال.
  // الرسم: طبق بتري بنقاط حساسة/مقاومة، ومنحنى نسبة المقاومة عبر الأجيال.
  id: 'resistance', num: 6,
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><circle cx="12" cy="12" r="8.4"/><circle cx="9" cy="10" r="1.2"/><circle cx="14" cy="9" r="1.2"/><circle cx="15" cy="14" r="1.2"/><circle cx="9.5" cy="15" r="1.2"/><path d="M6 6l12 12" opacity=".45"/></svg>',
  title: { ar: 'مقاومة المضاد الحيوي: انتقاء طبيعي في عشرات الأجيال', en: 'Antibiotic resistance: natural selection in a few dozen generations' },
  subtitle: { ar: 'الانتقاء', en: 'Selection' },
  card: { ar: 'المضاد بيقتل الحساس، والبكتيريا المقاومة اللي كانت موجودة أصلًا بتفضل وتتكاثر لحد ما تبقى هي الأغلبية.', en: 'The drug kills the susceptible cells; the resistant few that already existed survive and multiply until they are the majority.' },
  fact: {
    ar: 'المقاومة مش «بكتيريا بتتعلم»: في كل مستعمرة فيه فرد أو اتنين عندهم طفرة بتحميهم. الجرعة بتقتل الأغلبية الحساسة، والسطح بيبقى فاضي للباقيين، فبيتكاثروا بسرعة. كل جيل بيضاعف نسبتهم، وبعد عشرات الأجيال المستعمرة كلها مقاومة — وده اللي بيخلّي نفس المضاد يفشل. عشان كده بناخد الكورس كامل وبالجرعة الصح، وبنقلّل استخدام المضادات بلا داعي.',
    en: 'Resistance is not a bacterium learning: a few cells in every colony already carry a protective mutation. A dose kills the susceptible majority and frees the space for the survivors, which then multiply. Each generation doubles their share, and after a few dozen generations the colony is resistant, which is why the same drug stops working. That is why a course is finished at the right dose and unnecessary use is avoided.'
  },
  tryThis: {
    ar: '<b>جرّب:</b> اضغط «20 جيل» بجرعة 100%، وشوف نسبة المقاومة وهي بتقفز من 1% لحاجة قريبة من 100%.',
    en: '<b>Try this:</b> run 20 generations at a 100% dose and watch the resistant share jump from 1% to nearly 100%.'
  },
  schematic: true,
  source: { label: 'WHO — antimicrobial resistance fact sheet', url: 'https://www.who.int/news-room/fact-sheets/detail/antimicrobial-resistance' },

  init: function (api) {
    var st = api.stage({ ratio: 0.54 });
    // الحالة الابتدائية: 1000 خلية حساسة و10 مقاومة = 1% مقاومة، وهو ما يوجد فعليًا
    // في مستعمرة قبل التعرض للمضاد. كل الأرقام على الشاشة نسبية لنموذج تعليمي معلن.
    var ns = 1000, nr = 10, gen = 0, dose = 1.0, lastKill = 0;
    var hist = [{ g: 0, f: nr / (ns + nr) }];

    var mGen = api.metric({ label: { ar: 'الجيل', en: 'Generation' } });
    var mFrac = api.metric({ label: { ar: 'نسبة المقاومة', en: 'Resistant share' } });
    var mPop = api.metric({ label: { ar: 'عدد البكتيريا', en: 'Population' } });
    var mKill = api.metric({ label: { ar: 'قتل آخر جرعة', en: 'Last dose killed' } });

    api.ui.slider(api.panel, {
      label: { ar: 'قوة الجرعة', en: 'Dose strength' }, min: 10, max: 100, step: 5, value: 100,
      format: function (v) { return v + '%'; },
      oninput: function (v) { dose = v / 100; }
    });

    // دورة واحدة = جرعة + جيل تكاثر:
    //   الجرعة تقتل 99.9% من الحساسة (killS = 0.999 × dose)
    //   وتقتل 5% فقط من المقاومة (killR = 0.05 × dose) لأن لديها حماية جزئية.
    //   ثم تتضاعف المجموعتان (جيل واحد)، مع سقف حمل 3000 خلية يمنع انفجار الرقم.
    // الناتج: نسبة المقاومة ترتفع لأن الباقي الحساس قليل، لا لأن المضاد «علّم» أحدًا.
    // هذه نسب النموذج التعليمي وليست قياسًا لسلالة حقيقية — مذكور في SOURCES.md.
    function oneGeneration() {
      var killS = 0.999 * dose;
      var killR = 0.05 * dose;
      var before = ns + nr;
      ns = ns * (1 - killS);
      nr = nr * (1 - killR);
      lastKill = before > 0 ? 1 - (ns + nr) / before : 0;
      // reproduction
      ns *= 2; nr *= 2;
      var total = ns + nr;
      var cap = 3000;
      if (total > cap) { var k = cap / total; ns *= k; nr *= k; }
      ns = Math.max(0.5, ns); nr = Math.max(0.5, nr);
      gen++;
      hist.push({ g: gen, f: nr / (ns + nr) });
      if (hist.length > 400) hist.shift();
    }

    api.ui.button(api.panel, { label: { ar: 'جرعة واحدة + جيل', en: 'One dose + one generation' }, onclick: function () { oneGeneration(); draw(); } });
    api.ui.button(api.panel, { label: { ar: 'شغّل 20 جيل', en: 'Run 20 generations' }, onclick: function () { for (var i = 0; i < 20; i++) oneGeneration(); draw(); } });
    api.ui.button(api.panel, {
      label: { ar: 'إعادة من الأول', en: 'Start over' },
      onclick: function () { ns = 1000; nr = 10; gen = 0; hist = [{ g: 0, f: 1 / 101 }]; draw(); }
    });

    // الرسم: طبق بتري بنقاط موزّعة حلزونيًا (برتقالي = مقاوم، أخضر = حساس)،
    // ومنحنى تاريخي لنسبة المقاومة مع خط 50%، وبطاقات الأرقام أسفل اللوحة.
    function draw() {
      var ctx = st.ctx, w = st.w, h = st.h;
      ctx.clearRect(0, 0, w, h);
      var bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, '#050a14'); bg.addColorStop(1, '#03060c');
      ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);

      var cx = w * 0.28, cy = h * 0.52, R = Math.min(h * 0.40, w * 0.20);
      ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2);
      var dg = ctx.createRadialGradient(cx - R * 0.3, cy - R * 0.35, R * 0.1, cx, cy, R);
      dg.addColorStop(0, 'rgba(30,52,74,0.9)'); dg.addColorStop(1, 'rgba(10,20,32,0.95)');
      ctx.fillStyle = dg; ctx.fill();
      ctx.strokeStyle = 'rgba(120,160,200,0.35)'; ctx.lineWidth = 1.4; ctx.stroke();

      var frac = nr / (ns + nr);
      var total = 300;
      var resistantCount = Math.round(total * frac);
      for (var i = 0; i < total; i++) {
        var a = (i * 2.399963) % (Math.PI * 2);
        var rr = Math.sqrt((i + 0.5) / total) * (R - 10);
        var x = cx + Math.cos(a) * rr, y = cy + Math.sin(a) * rr;
        var isRes = i < resistantCount;
        ctx.fillStyle = isRes ? 'rgba(247,178,63,0.95)' : 'rgba(55,214,194,0.55)';
        ctx.beginPath(); ctx.arc(x, y, isRes ? 2.6 : 2.2, 0, Math.PI * 2); ctx.fill();
      }

      ctx.font = '500 10.5px "Noto Kufi Arabic",system-ui,sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = 'rgba(247,178,63,0.95)';
      ctx.fillText(api.t('مقاومة', 'resistant'), cx - R * 0.45, cy + R + 20);
      ctx.fillStyle = 'rgba(55,214,194,0.9)';
      ctx.fillText(api.t('حساسة', 'susceptible'), cx + R * 0.42, cy + R + 20);

      // chart
      var chX = w * 0.56, chY = h * 0.16, chW = w * 0.38, chH = h * 0.60;
      ctx.strokeStyle = 'rgba(120,155,195,0.32)';
      ctx.beginPath(); ctx.moveTo(chX, chY); ctx.lineTo(chX, chY + chH); ctx.lineTo(chX + chW, chY + chH); ctx.stroke();
      ctx.fillStyle = 'rgba(140,165,195,0.8)';
      ctx.textAlign = 'left';
      ctx.fillText(api.t('نسبة المقاومة مع الأجيال', 'resistant share by generation'), chX, chY - 10);

      var maxG = Math.max(20, gen);
      function px(g) { return chX + (g / maxG) * chW; }
      function py(f) { return chY + chH - f * chH; }

      ctx.beginPath();
      hist.forEach(function (p, i) {
        if (i === 0) ctx.moveTo(px(p.g), py(p.f)); else ctx.lineTo(px(p.g), py(p.f));
      });
      ctx.strokeStyle = 'rgba(247,178,63,0.95)'; ctx.lineWidth = 2; ctx.stroke();

      ctx.setLineDash([3, 4]);
      ctx.strokeStyle = 'rgba(120,155,195,0.3)';
      ctx.beginPath(); ctx.moveTo(chX, py(0.5)); ctx.lineTo(chX + chW, py(0.5)); ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = 'rgba(140,165,195,0.75)';
      ctx.fillText('50%', chX + chW + 4, py(0.5) + 3);

      mGen.set(String(gen));
      mFrac.set((frac * 100).toFixed(1), '%');
      mFrac.tone(frac > 0.5 ? '#ef6472' : '#f7b23f');
      mPop.set(api.fmt(Math.round(ns + nr)));
      mKill.set((lastKill * 100).toFixed(1), '%');
    }

    api.setTakeaway(api.t(
      '<b>الخلاصة:</b> الجرعة مش بتصنع مقاومة، هي بتشيل المنافسة. المقاومين كانوا موجودين قبل الدوا، وكل جيل بيزوّد نسبتهم — فالانتقاء بيشتغل في أيام، مش ملايين السنين.',
      '<b>Takeaway:</b> The dose does not create resistance; it removes the competition. Resistant cells existed before the drug, and every generation raises their share, so selection works in days rather than millions of years.'));

    api.anim(function (dt) { draw(); });
    draw();
  }
});
