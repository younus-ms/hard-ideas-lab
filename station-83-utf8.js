LAB.define({
  id: 'utf8', num: 83,
  category: 'computing',
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><rect x="3" y="4" width="8" height="8" rx="1.5"/><rect x="13" y="4" width="8" height="8" rx="1.5"/><path d="M7 12v3M7 15h6M13 15v3"/><rect x="3" y="16" width="18" height="4" rx="1"/></svg>',
  title: { ar: 'الحرف الواحد بياخد كام بايت', en: 'How many bytes is one character' },
  subtitle: { ar: 'الترميز UTF-8', en: 'UTF-8 encoding' },
  card: { ar: 'الحرف الإنجليزي بايت واحد، العربي بايتين، والإيموجي 4 بايت. نفس النص بياخد أحجام مختلفة حسب الحروف.', en: 'A Latin letter is one byte, an Arabic letter two, an emoji four. The same text takes a different size depending on its characters.' },
  fact: {
    ar: 'UTF-8 بيستخدم من 1 لـ 4 بايت لكل حرف: الحروف اللاتينية (U+0000–U+007F) بايت واحد، معظم حروف العالم ومنها العربي (U+0080–U+07FF) بايتين، الصيني والياباني (حتى U+FFFF) 3 بايتات، والإيموجي 4 بايتات. أول بايت في الحرف بيقول طوله من عدد الوحدات اللي في أوله، والباقي بيبدأ بـ 10. ميزة الترميز ده إن نص ASCII القديم بيفضل زي ما هو بايت-بايت، فمفيش كسر للنصوص القديمة. الحرف العربي «م» = D9 85، والإيموجي 😀 = F0 9F 98 80.',
    en: 'UTF-8 uses one to four bytes per character: Latin letters (U+0000 to U+007F) take one byte, most of the world’s scripts including Arabic (U+0080 to U+07FF) take two, Chinese and Japanese up to U+FFFF take three, and emoji take four. The first byte states the length in its leading bits and the rest begin with 10. The design keeps old ASCII byte-for-byte identical, so nothing legacy breaks. The Arabic letter م is D9 85 and the emoji 😀 is F0 9F 98 80.'
  },
  tryThis: {
    ar: '<b>جرّب:</b> اكتب اسمك أو جملة عربية أو إيموجي في الخانة وشوف البايتات وهي بتزيد — كل حرف عربي بيستهلك ضعف الإنجليزي.',
    en: '<b>Try this:</b> type your name, an Arabic sentence or an emoji and watch the bytes grow: each Arabic letter costs twice a Latin one.'
  },
  schematic: false,
  source: { label: 'UTF-8 — Wikipedia', url: 'https://en.wikipedia.org/wiki/UTF-8' },

  init: function (api) {
    var st = api.stage({ ratio: 0.46 });
    var text = 'Hi مرحبا 😀';

    var mChars = api.metric({ label: { ar: 'عدد الحروف', en: 'Characters' } });
    var mBytes = api.metric({ label: { ar: 'عدد البايتات', en: 'Bytes' } });
    var mAvg = api.metric({ label: { ar: 'متوسط البايت/حرف', en: 'Bytes per character' } });

    api.ui.text(api.panel, {
      label: { ar: 'اكتب نص', en: 'Type some text' }, value: text, maxLength: 24,
      oninput: function (v) { text = v; draw(); }
    });

    // تحويل نقطة كود إلى بايتات UTF-8 حسب عدد البتات المطلوبة:
    // 7 بت = بايت، 11 = بايتين، 16 = 3، 21 = 4. كل بايت إضافي يبدأ بـ 10.
    function utf8Bytes(cp) {
      if (cp < 0x80) return [cp];
      if (cp < 0x800) return [0xC0 | (cp >> 6), 0x80 | (cp & 63)];
      if (cp < 0x10000) return [0xE0 | (cp >> 12), 0x80 | ((cp >> 6) & 63), 0x80 | (cp & 63)];
      return [0xF0 | (cp >> 18), 0x80 | ((cp >> 12) & 63), 0x80 | ((cp >> 6) & 63), 0x80 | (cp & 63)];
    }
    function hex(b) { return (b < 16 ? '0' : '') + b.toString(16).toUpperCase(); }

    function draw() {
      var ctx = st.ctx, w = st.w, h = st.h;
      ctx.clearRect(0, 0, w, h);
      var bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, '#050a14'); bg.addColorStop(1, '#03060c');
      ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);

      var chars = Array.from(text || ' ').slice(0, 16);
      var perRow = 8;
      var cellW = (w * 0.88) / perRow;
      var x0 = w * 0.06, y0 = h * 0.14;

      var total = 0;
      for (var i = 0; i < chars.length; i++) {
        var cp = chars[i].codePointAt(0);
        var bytes = utf8Bytes(cp);
        total += bytes.length;
        var col = i % perRow, row = Math.floor(i / perRow);
        var cx = x0 + col * cellW, cy = y0 + row * (h * 0.36);

        // خانة الحرف نفسه
        ctx.fillStyle = 'rgba(120,150,185,0.14)';
        ctx.fillRect(cx, cy, cellW - 6, h * 0.16);
        ctx.strokeStyle = 'rgba(120,150,185,0.35)'; ctx.lineWidth = 1;
        ctx.strokeRect(cx, cy, cellW - 6, h * 0.16);
        ctx.fillStyle = 'rgba(230,240,255,0.95)';
        ctx.textAlign = 'center';
        ctx.font = '700 15px "Noto Kufi Arabic",system-ui,sans-serif';
        ctx.fillText(chars[i] === ' ' ? '␣' : chars[i], cx + (cellW - 6) / 2, cy + h * 0.105);

        // نقطة الكود تحت الحرف
        ctx.font = '600 9px ui-monospace,monospace';
        ctx.fillStyle = 'rgba(160,185,215,0.6)';
        ctx.fillText('U+' + cp.toString(16).toUpperCase().padStart(4, '0'), cx + (cellW - 6) / 2, cy + h * 0.145);

        // بايتات الحرف: خانة لكل بايت بلون حسب طوله
        var bw = Math.min(cellW - 6, 34);
        for (var b = 0; b < bytes.length; b++) {
          var bx = cx + b * (bw + 2);
          var tone = bytes.length === 1 ? 'rgba(91,217,122,0.75)' : bytes.length === 2 ? 'rgba(55,214,194,0.75)' : bytes.length === 3 ? 'rgba(247,178,63,0.75)' : 'rgba(239,100,114,0.8)';
          ctx.fillStyle = tone;
          ctx.fillRect(bx, cy + h * 0.20, bw, h * 0.085);
          ctx.fillStyle = '#04121a';
          ctx.font = '700 10px ui-monospace,monospace';
          ctx.fillText(hex(bytes[b]), bx + bw / 2, cy + h * 0.26);
        }
      }

      // مفتاح الألوان
      ctx.textAlign = 'left';
      ctx.font = '600 10px "Noto Kufi Arabic",system-ui,sans-serif';
      var legend = [
        ['rgba(91,217,122,0.75)', api.t('1 بايت (لاتيني)', '1 byte (Latin)')],
        ['rgba(55,214,194,0.75)', api.t('2 بايت (عربي)', '2 bytes (Arabic)')],
        ['rgba(247,178,63,0.75)', api.t('3 بايت (صيني/ياباني)', '3 bytes (CJK)')],
        ['rgba(239,100,114,0.8)', api.t('4 بايت (إيموجي)', '4 bytes (emoji)')]
      ];
      var lx = w * 0.06;
      for (var k = 0; k < legend.length; k++) {
        ctx.fillStyle = legend[k][0];
        ctx.fillRect(lx, h * 0.86, 10, 10);
        ctx.fillStyle = 'rgba(160,185,215,0.8)';
        ctx.fillText(legend[k][1], lx + 15, h * 0.94);
        lx += w * 0.225;
      }

      var all = Array.from(text || '');
      mChars.set(String(all.length));
      mBytes.set(String(total));
      mAvg.set(all.length ? (total / all.length).toFixed(2) : '0');
    }

    api.setTakeaway(api.t(
      '<b>الخلاصة:</b> طول الحرف في UTF-8 مش ثابت. الحجم بالبايت بيتوقف على الحروف نفسها، وده بيفرق في حدود قواعد البيانات وقص النصوص.',
      '<b>Takeaway:</b> In UTF-8 a character has no fixed width. Size in bytes depends on the characters themselves, which is why database column limits and text truncation surprise people.'));

    api.anim(function () { draw(); });
    draw();
  }
});
