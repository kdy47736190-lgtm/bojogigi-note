/* 기기 페이지의 '직접 해 보기'. 열 때 setup을 부르고, 다른 기기로 옮기면 돌려받은 함수로 정리한다 */
window.DEMOS = (function () {
  var A = window.App, B = window.Braille, $ = A.$;

  function pins(groups) {
    return groups.map(function (g) {
      if (g.space) return '<span class="gap"></span>';
      if (!g.cells) return '';
      return '<span class="syl"><span class="cells">' + g.cells.map(function (c) {
        return '<span class="cell">' + [1, 2, 3, 4, 5, 6].map(function (n) { return '<i' + (c.indexOf(n) >= 0 ? ' class="up"' : '') + '></i>'; }).join('') + '</span>';
      }).join('') + '</span><span>' + A.esc(g.src) + '</span></span>';
    }).join('');
  }

  var braille = {
    intro: '글자를 쓰면 어느 핀이 올라오는지 보여 줍니다. 큰 점이 올라온 핀입니다. 자주 쓰는 글자는 약자로 줄여 적습니다.',
    html: '<label for="say">점자로 바꿀 말</label><input class="field" id="say" value="안녕하세요" maxlength="24" autocomplete="off">' +
      '<div class="pins" id="pins" aria-hidden="true"></div><p id="pins-note" aria-live="polite"></p><p class="btns"><button type="button" class="btn" id="pins-copy">점자로 복사</button></p>',
    setup: function () {
      var say = $('#say');
      function draw() {
        var g = B.convert(say.value.trim());
        $('#pins').innerHTML = pins(g);
        var miss = g.filter(function (x) { return !x.space && !x.cells && !/[ㄱ-ㅣ]/.test(x.src); }).map(function (x) { return x.src; });
        $('#pins-note').textContent = miss.length ? '“' + miss.join('') + '” 부분은 바꾸지 못했습니다. 한글, 숫자, 기본 문장부호만 됩니다.' : '';
      }
      say.addEventListener('input', draw); draw();
      $('#pins-copy').addEventListener('click', function () {
        var u = B.toUnicode(B.convert(say.value.trim()));
        if (u) A.copy(u, '점자를 복사했습니다'); else A.toast('바꿀 말을 먼저 써 주세요');
      });
    }
  };

  var voice = {
    intro: '화면낭독 프로그램은 화면의 글자와 버튼을 이렇게 읽습니다. 오래 쓴 사람은 보통 말보다 훨씬 빠르게 듣기도 합니다.',
    html: '<label for="text">읽을 문장</label><textarea class="field" id="text" rows="3">새 메시지 한 개. 내일 두 시에 도서관 앞에서 만나요. 답장, 버튼.</textarea>' +
      '<label for="speed" class="gap-top block">속도 <output id="speed-out">1.0배</output></label><input type="range" id="speed" min="0.5" max="4" step="0.1" value="1">' +
      '<p class="btns"><button type="button" class="btn solid" id="play">듣기</button><button type="button" class="btn" id="stop">멈추기</button></p>' +
      '<h3 class="gap-top">내 휴대폰에서 켜 보기</h3><p>켜면 손가락 조작이 달라지니 끄는 방법을 먼저 읽어 주세요.</p>' +
      '<div class="halves"><div><strong>아이폰과 아이패드, VoiceOver</strong><ol class="numbered"><li>설정, 손쉬운 사용, 손쉬운 사용 단축키에서 VoiceOver를 고릅니다.</li><li>측면 버튼이나 홈 버튼을 세 번 누르면 켜지고, 다시 세 번 누르면 꺼집니다. 홈 버튼이 없는 아이패드는 위쪽 버튼입니다.</li><li>한 번 누르면 읽고, 두 번 두드리면 실행합니다.</li></ol></div>' +
      '<div><strong>안드로이드폰, TalkBack</strong><ol class="numbered"><li>설정, 접근성, TalkBack에서 음량 버튼 단축키를 켭니다. 메뉴 이름은 기종마다 조금 다릅니다.</li><li>음량 올리기와 내리기를 함께 몇 초 누르면 켜지고, 같은 방법으로 꺼집니다.</li><li>한 번 누르면 읽고, 두 번 두드리면 실행합니다.</li></ol></div></div>',
    setup: function () {
      var r = $('#speed');
      r.addEventListener('input', function () { $('#speed-out').textContent = Number(r.value).toFixed(1) + '배'; });
      $('#play').addEventListener('click', function () { A.speech.say($('#text').value.trim() || '읽을 문장을 써 주세요', +r.value); });
      $('#stop').addEventListener('click', A.speech.stop);
    }
  };

  /* 불빛은 켜지면 1초 이상 유지해 빠르게 깜박이지 않게 한다 */
  var light = {
    intro: '마이크로 들어온 소리가 기준보다 크면 불이 켜집니다. 안드로이드폰에서는 진동도 울립니다. 소리는 녹음하거나 보내지 않습니다.',
    html: '<div class="lamp" id="lamp" role="status">마이크가 꺼져 있습니다</div><div class="meter" id="meter" aria-hidden="true"><i></i><b></b></div>' +
      '<label for="limit">기준 크기 <output id="limit-out"></output></label><input type="range" id="limit" min="5" max="95" value="55">' +
      '<p class="btns"><button type="button" class="btn solid" id="mic">마이크 켜기</button></p>' +
      '<p class="gap-top">기준을 낮추면 말소리에도 켜지고, 높이면 진짜 초인종을 놓칠 수 있습니다. 그래서 실제 기기는 소리의 크기뿐 아니라 특징도 봅니다.</p>',
    setup: function () {
      var ctx, stream, raf, until = 0, lit = false, gone = false;
      var lamp = $('#lamp'), limit = $('#limit'), btn = $('#mic'), bar = $('#meter i');
      function mark() { $('#meter b').style.left = limit.value + '%'; $('#limit-out').textContent = limit.value; }
      limit.addEventListener('input', mark); mark();
      function set(on) {
        if (on === lit) return; lit = on;
        lamp.classList.toggle('on', on); lamp.textContent = on ? '소리가 났습니다' : '조용합니다';
        if (on && navigator.vibrate) navigator.vibrate(300);
      }
      function off() {
        cancelAnimationFrame(raf);
        if (stream) stream.getTracks().forEach(function (t) { t.stop(); });
        if (ctx) ctx.close();
        stream = ctx = null; lit = false; lamp.classList.remove('on'); lamp.textContent = '마이크가 꺼져 있습니다'; btn.textContent = '마이크 켜기'; bar.style.width = 0;
      }
      btn.addEventListener('click', function () {
        if (stream) { off(); return; }
        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { lamp.textContent = '이 브라우저에서는 마이크를 쓸 수 없습니다'; return; }
        navigator.mediaDevices.getUserMedia({ audio: true }).then(function (s) {
          stream = s;
          if (gone) { off(); return; }
          ctx = new (window.AudioContext || window.webkitAudioContext)();
          if (ctx.resume) ctx.resume();
          var an = ctx.createAnalyser(); an.fftSize = 1024; ctx.createMediaStreamSource(s).connect(an);
          var buf = new Uint8Array(an.fftSize); btn.textContent = '마이크 끄기'; lit = true; set(false);
          (function loop() {
            an.getByteTimeDomainData(buf);
            var sum = 0; for (var i = 0; i < buf.length; i++) { var x = (buf[i] - 128) / 128; sum += x * x; }
            var db = 20 * Math.log10(Math.sqrt(sum / buf.length) + 1e-5), level = Math.max(0, Math.min(100, (db + 60) * 1.9));
            bar.style.width = level + '%';
            var now = performance.now(); if (level > +limit.value) until = now + 1200;
            set(now < until); raf = requestAnimationFrame(loop);
          })();
        }).catch(function () { lamp.textContent = '마이크를 켤 수 없습니다. 브라우저 설정에서 마이크 사용을 허용해 주세요.'; });
      });
      window.addEventListener('pagehide', off);
      return function () { gone = true; off(); window.removeEventListener('pagehide', off); };
    }
  };

  var WORDS = ['네', '아니요', '잠깐만요', '물 주세요', '아파요', '화장실', '도와주세요', '고마워요', '다시 말해 주세요'];
  var scan = {
    intro: '노란 표시가 줄을 옮겨 다닙니다. 원하는 줄에서 누르고, 이어서 원하는 칸에서 한 번 더 누르세요. 고른 말을 소리 내어 읽습니다.',
    html: '<div class="board" id="board">' + WORDS.map(function (w) { return '<div>' + w + '</div>'; }).join('') + '</div><button type="button" class="btn solid press" id="press">시작</button><p class="said" id="said" role="status"></p>' +
      '<label for="scan">옮겨 가는 간격 <output id="scan-out">1.2초</output></label><input type="range" id="scan" min="0.5" max="3" step="0.1" value="1.2">',
    setup: function () {
      var go = $('#press'), speed = $('#scan'), said = $('#said'), cells = A.$$('#board div'), mode = 'off', row = 0, col = 0, timer, rounds = 0;
      function paint() { cells.forEach(function (c, i) { c.classList.toggle('hot', mode === 'row' ? Math.floor(i / 3) === row : mode === 'col' && i === row * 3 + col); }); }
      function tick() {
        clearTimeout(timer);
        timer = setTimeout(function () {
          if (mode === 'row') { row = (row + 1) % 3; if (!row && ++rounds > 5) { stop('한동안 누르지 않아 멈췄습니다'); return; } }
          else { col = (col + 1) % 3; if (!col && ++rounds > 2) { mode = 'row'; rounds = 0; said.textContent = '원하는 줄이 노랗게 되면 누르세요'; } }
          paint(); tick();
        }, +speed.value * 1000);
      }
      function stop(msg) { clearTimeout(timer); mode = 'off'; paint(); go.textContent = '시작'; if (msg) said.textContent = msg; }
      go.addEventListener('click', function () {
        if (mode === 'off') { mode = 'row'; row = col = rounds = 0; go.textContent = '누르기'; said.textContent = '원하는 줄이 노랗게 되면 누르세요'; paint(); tick(); return; }
        if (mode === 'row') { mode = 'col'; col = 0; rounds = 0; said.textContent = '이제 원하는 칸에서 누르세요'; paint(); tick(); return; }
        var w = WORDS[row * 3 + col]; stop('고른 말: ' + w); if (A.speech.ok) A.speech.say(w);
      });
      speed.addEventListener('input', function () { $('#scan-out').textContent = Number(speed.value).toFixed(1) + '초'; });
      return function () { clearTimeout(timer); };
    }
  };

  return { 'braille-display': braille, 'screen-reader': voice, 'signal-device': light, 'switch': scan };
})();
