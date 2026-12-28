(function () {
  var A = window.App, B = window.Braille, $ = A.$;

  /* 1. 점자 */
  var say = $('#t-braille');
  function braille() { $('#t-pins').innerHTML = A.pins(B.convert(say.value.trim())); }
  say.addEventListener('input', braille); braille();
  $('#t-copy').addEventListener('click', function () {
    var u = B.toUnicode(B.convert(say.value.trim()));
    if (!u) { A.toast('바꿀 글자를 먼저 써 주세요'); return; }
    navigator.clipboard ? navigator.clipboard.writeText(u).then(function () { A.toast('점자를 복사했습니다'); }, function () { A.toast('복사하지 못했습니다'); }) : A.toast('이 브라우저에서는 복사할 수 없습니다');
  });

  var score = { right: 0, all: 0 }, answer;
  var pool = '가나다마바사자카타파하고노도모보소오조초코토포호구누두무부수우주추쿠투푸후기니디미비시이지치키티피히'.split('');
  function quiz() {
    answer = pool[Math.floor(Math.random() * pool.length)];
    var set = [answer];
    while (set.length < 4) { var c = pool[Math.floor(Math.random() * pool.length)]; if (set.indexOf(c) < 0) set.push(c); }
    set.sort(function () { return Math.random() - .5; });
    $('#q-pins').innerHTML = A.pins([{ src: '?', cells: B.convert(answer)[0].cells }]);
    $('#q-pins').setAttribute('aria-label', '점 번호 ' + B.convert(answer)[0].cells.map(function (x) { return x.split('').join(', '); }).join(' 다음 칸 '));
    $('#q-choices').innerHTML = set.map(function (c) { return '<button type="button" class="btn">' + c + '</button>'; }).join('');
    $('#q-next').hidden = true;
  }
  $('#q-choices').addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b || !$('#q-next').hidden) return;
    var ok = b.textContent === answer; score.all++; if (ok) score.right++;
    $('#q-say').textContent = (ok ? '맞았습니다. ' : '정답은 ' + answer + '입니다. ') + score.all + '문제 중 ' + score.right + '문제를 맞혔습니다.';
    A.$$('button', this).forEach(function (x) { x.disabled = x.textContent !== answer; if (x.textContent === answer) x.classList.add('solid'); });
    $('#q-next').hidden = false; $('#q-next').focus();
  });
  $('#q-next').addEventListener('click', function () { quiz(); $('#q-choices button').focus(); });
  quiz();

  /* 2. 읽는 속도 */
  var rate = $('#t-rate');
  function rateText() { $('#t-rate-out').textContent = Number(rate.value).toFixed(1) + '배'; }
  rate.addEventListener('input', rateText); rateText();
  $('#t-speak').addEventListener('click', function () { A.speech.say($('#t-text').value.trim() || '읽을 문장을 써 주세요', +rate.value); });
  $('#t-stop').addEventListener('click', A.speech.stop);

  /* 3. 소리를 불빛으로. 불빛은 켜지면 1초 이상 유지해 빠르게 깜박이지 않게 한다 */
  var ctx, stream, raf, until = 0, lit = false;
  var lamp = $('#lamp'), limit = $('#limit'), btn = $('#mic');
  function mark() { $('#meter b').style.left = limit.value + '%'; $('#limit-out').textContent = limit.value; }
  limit.addEventListener('input', mark); mark();
  function lampSet(on) {
    if (on === lit) return; lit = on;
    lamp.classList.toggle('on', on); lamp.textContent = on ? '소리가 났습니다' : '조용합니다';
    if (on && navigator.vibrate) navigator.vibrate(300);
  }
  function micStop() {
    cancelAnimationFrame(raf);
    if (stream) stream.getTracks().forEach(function (t) { t.stop(); });
    if (ctx) ctx.close();
    stream = ctx = null; lit = false; lamp.classList.remove('on'); lamp.textContent = '마이크가 꺼져 있습니다'; btn.textContent = '마이크 켜기'; $('#meter i').style.width = 0;
  }
  btn.addEventListener('click', function () {
    if (stream) { micStop(); return; }
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { lamp.textContent = '이 브라우저에서는 마이크를 쓸 수 없습니다'; return; }
    navigator.mediaDevices.getUserMedia({ audio: true }).then(function (s) {
      stream = s; ctx = new (window.AudioContext || window.webkitAudioContext)();
      var an = ctx.createAnalyser(); an.fftSize = 1024; ctx.createMediaStreamSource(s).connect(an);
      var buf = new Uint8Array(an.fftSize); btn.textContent = '마이크 끄기'; lit = true; lampSet(false);
      (function loop() {
        an.getByteTimeDomainData(buf);
        var sum = 0; for (var i = 0; i < buf.length; i++) { var x = (buf[i] - 128) / 128; sum += x * x; }
        var db = 20 * Math.log10(Math.sqrt(sum / buf.length) + 1e-5), level = Math.max(0, Math.min(100, (db + 60) * 1.9));
        $('#meter i').style.width = level + '%';
        var now = performance.now(); if (level > +limit.value) until = now + 1200;
        lampSet(now < until); raf = requestAnimationFrame(loop);
      })();
    }).catch(function () { lamp.textContent = '마이크를 켤 수 없습니다. 브라우저 설정에서 마이크 사용을 허용해 주세요.'; });
  });
  window.addEventListener('pagehide', micStop);

  /* 4. 버튼 하나로 고르기 */
  var WORDS = ['네', '아니요', '잠깐만요', '물 주세요', '아파요', '화장실', '도와주세요', '고마워요', '다시 말해 주세요'];
  var board = $('#board'), go = $('#press'), speed = $('#scan'), said = $('#said'), mode = 'off', row = 0, col = 0, timer, rounds = 0;
  board.innerHTML = WORDS.map(function (w) { return '<div>' + w + '</div>'; }).join('');
  var cells = A.$$('div', board);
  function paint() { cells.forEach(function (c, i) { c.classList.toggle('hot', mode === 'row' ? Math.floor(i / 3) === row : mode === 'col' && i === row * 3 + col); }); }
  function tick() {
    clearTimeout(timer);
    timer = setTimeout(function () {
      if (mode === 'row') { row = (row + 1) % 3; if (!row && ++rounds > 5) { stop('한동안 누르지 않아 멈췄습니다'); return; } }
      else { col = (col + 1) % 3; if (!col && ++rounds > 2) { mode = 'row'; rounds = 0; } }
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

  /* 5. 대비. 계산식은 웹 콘텐츠 접근성 지침(WCAG 2.1)의 상대 휘도를 따른다 */
  var fg = $('#fg'), bg = $('#bg');
  function lum(h) {
    var c = [1, 3, 5].map(function (i) { var v = parseInt(h.substr(i, 2), 16) / 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); });
    return .2126 * c[0] + .7152 * c[1] + .0722 * c[2];
  }
  function contrast() {
    var a = lum(fg.value), b = lum(bg.value), r = (Math.max(a, b) + .05) / (Math.min(a, b) + .05), s = $('#swatch');
    s.style.background = bg.value; s.style.color = fg.value;
    $('#ratio').textContent = (Math.floor(r * 100) / 100).toFixed(2) + ' 대 1';
    $('#verdict').innerHTML = [['본문 글자', 4.5], ['큰 글자', 3], ['더 엄격한 기준의 본문', 7]].map(function (x) { return '<li><b>' + (r >= x[1] ? '충분함' : '부족함') + '</b><span>' + x[0] + ' (' + x[1] + ' 대 1 이상)</span></li>'; }).join('');
  }
  fg.addEventListener('input', contrast); bg.addEventListener('input', contrast);
  $('#swap').addEventListener('click', function () { var t = fg.value; fg.value = bg.value; bg.value = t; contrast(); });
  contrast();

  /* 6. 화면낭독 기록 */
  var ITEMS = ['이름 없이 “버튼”이나 “링크”라고만 읽힌 곳', '사진인데 설명이 없거나 파일 이름을 읽은 곳', '읽는 순서가 뒤섞인 곳', '손가락으로 넘겨도 갈 수 없던 곳'];
  var rec = A.store.get('audit', { n: [0, 0, 0, 0], site: '', memo: '' });
  function audit() {
    $('#audit').innerHTML = ITEMS.map(function (t, i) {
      return '<div class="counter"><span id="a' + i + '">' + t + '</span><span><button type="button" class="btn" data-i="' + i + '" data-d="-1" aria-label="' + t + ' 하나 빼기">-</button><output aria-live="polite">' + rec.n[i] + '</output><button type="button" class="btn" data-i="' + i + '" data-d="1" aria-label="' + t + ' 하나 더하기">+</button></span></div>';
    }).join('');
  }
  $('#audit').addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    var i = +b.dataset.i; rec.n[i] = Math.max(0, rec.n[i] + +b.dataset.d); A.store.set('audit', rec);
    b.parentNode.querySelector('output').textContent = rec.n[i];
  });
  ['site', 'memo'].forEach(function (k) { var f = $('#audit-' + k); f.value = rec[k]; f.addEventListener('input', function () { rec[k] = f.value; A.store.set('audit', rec); }); });
  $('#audit-copy').addEventListener('click', function () {
    var t = ['화면낭독 확인 기록', '확인한 곳: ' + (rec.site || '적지 않음')].concat(ITEMS.map(function (x, i) { return '- ' + x + ': ' + rec.n[i] + '곳'; }), rec.memo ? ['메모: ' + rec.memo] : []).join('\n');
    navigator.clipboard ? navigator.clipboard.writeText(t).then(function () { A.toast('기록을 복사했습니다'); }, function () { A.toast('복사하지 못했습니다'); }) : A.toast('이 브라우저에서는 복사할 수 없습니다');
  });
  audit();
  if (location.hash.length > 1) { var h = document.getElementById(location.hash.slice(1)); if (h) h.scrollIntoView(); }
})();
