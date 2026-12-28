(function () {
  var A = window.App, D = A.D, box = A.$('#device');

  var piezo = '<div class="figure" id="piezo"><svg viewBox="0 0 640 250" role="img" aria-label="왼쪽이 고정된 압전 막대와 그 끝에 놓인 점자 핀">' +
    '<g fill="none" stroke="currentColor" stroke-width="4" style="color:var(--ink)">' +
    '<rect x="20" y="112" width="58" height="84" fill="currentColor"/>' +
    '<path id="pz-a"/><path id="pz-b"/>' +
    '<path d="M430 92h70M556 92h64" stroke-width="10"/>' +
    '<path id="pz-pin" stroke-width="22" stroke-linecap="round"/></g>' +
    '<g font-size="21" font-weight="700" style="fill:var(--ink)"><text x="20" y="226">고정된 쪽</text><text x="210" y="226">압전 막대(바이모프)</text><text x="566" y="60">핀</text><text x="578" y="126">덮개</text></g></svg>' +
    '<p id="pz-text" aria-live="polite"></p><p class="btns gap-top"><button type="button" class="btn solid" id="pz-btn">전압 걸기</button></p></div>';

  function piezoSetup() {
    var on = false, lift = 0, raf;
    function draw() {
      var y = 160 - lift * 46, m = 160 - lift * 6;
      A.$('#pz-a').setAttribute('d', 'M78 ' + 148 + ' Q 330 ' + (m - 12) + ' 540 ' + (y - 12) + ' L540 ' + y + ' Q330 ' + m + ' 78 160Z');
      A.$('#pz-b').setAttribute('d', 'M78 160 Q 330 ' + m + ' 540 ' + y + ' L540 ' + (y + 12) + ' Q330 ' + (m + 12) + ' 78 172Z');
      A.$('#pz-pin').setAttribute('d', 'M528 ' + (y - 24) + 'V' + (y - 60));
    }
    function text() {
      A.$('#pz-text').textContent = on ? '위쪽 판은 줄고 아래쪽 판은 늘어 막대가 위로 휩니다. 핀이 덮개 밖으로 올라왔습니다. 알아보기 쉽게 움직임을 크게 그렸습니다.' : '전압이 없어 막대가 곧습니다. 핀은 덮개 아래에 있습니다.';
      A.$('#pz-btn').textContent = on ? '전압 끄기' : '전압 걸기';
    }
    function go() {
      cancelAnimationFrame(raf);
      var target = on ? 1 : 0;
      if (document.documentElement.dataset.motion === 'off' || matchMedia('(prefers-reduced-motion: reduce)').matches) { lift = target; draw(); return; }
      (function step() { lift += (target - lift) * .22; if (Math.abs(target - lift) < .01) lift = target; draw(); if (lift !== target) raf = requestAnimationFrame(step); })();
    }
    A.$('#pz-btn').addEventListener('click', function () { on = !on; text(); go(); });
    draw(); text();
  }

  function supportHtml(d) {
    if (!d.support.length) return '<p>따로 확인한 지원 제도가 없습니다. 무료로 쓸 수 있는 앱이나 휴대폰 기본 기능을 먼저 찾아보세요.</p>';
    return d.support.map(function (x) {
      var s = D.schemes.filter(function (k) { return k.id === x[0]; })[0];
      return '<div class="aid"><h3><a href="support.html#' + s.id + '">' + s.name + '</a></h3><p>' + (x[1] ? x[1] : s.amount) + '</p></div>';
    }).join('') + '<p class="small gap-top">2026년 자료입니다. 기준액은 지원 한도를 정하는 금액이며 제품 가격과 다릅니다. 정보통신보조기기는 해마다 품목이 바뀌므로 누리집에서 확인해 주세요.</p>';
  }

  function show() {
    var d = A.device(decodeURIComponent(location.hash.slice(1)));
    if (!d) {
      document.title = '기기 설명 | 보조기기 노트';
      box.innerHTML = '<div class="wrap page-head"><h1>기기를 찾을 수 없습니다</h1><p>주소가 바뀌었을 수 있습니다. 목록에서 다시 골라 주세요.</p><p class="gap-top"><a class="btn" href="devices.html">기기 목록 보기</a></p></div>';
      return;
    }
    document.title = d.name + ' | 보조기기 노트';
    function near(x) { return D.situations.filter(function (t) { return t.devices.indexOf(d.id) >= 0 && t.devices.indexOf(x.id) >= 0; }).length; }
    var same = D.devices.filter(function (x) { return x.id !== d.id && (near(x) || x.areas.some(function (a) { return d.areas.indexOf(a) >= 0; })); })
      .sort(function (a, b) { return near(b) - near(a); }).slice(0, 5);
    box.innerHTML = '<div class="wrap page-head detail-head"><span class="pic">' + PICS(d.id) + '</span><div><h1 tabindex="-1">' + d.name + '</h1><p>' + d.line + '</p>' +
      '<div class="btns gap-top">' + A.pickButtons(d.id) + '<button type="button" class="btn" id="listen">설명 듣기</button><button type="button" class="btn" id="copy">주소 복사</button></div></div></div>' +
      '<section class="part gray" data-area="' + d.areas[0] + '"><div class="wrap"><h2>어떻게 작동하나</h2><p>' + d.about + '</p><ol class="track">' +
      d.steps.map(function (s) { return '<li><strong>' + s[0] + '</strong><p>' + s[1] + '</p></li>'; }).join('') + '</ol>' +
      (d.figure === 'piezo' ? piezo : '') +
      (d.tryLink ? '<p class="gap-top"><a class="btn solid" href="' + d.tryLink[0] + '">' + d.tryLink[1] + '</a></p>' : '') +
      (d.phone ? '<p class="gap-top"><a class="btn solid" href="tel:' + d.phone[0] + '">' + d.phone[1] + ' ' + d.phone[0] + '</a></p>' : '') +
      (d.source ? '<p class="small gap-top">참고: ' + d.source + '</p>' : '') + '</div></section>' +
      '<section class="part"><div class="wrap two"><div><h2>고르기 전에 확인할 것</h2><ul class="checks gap-top">' + d.checks.map(function (c) { return '<li>' + c + '</li>'; }).join('') + '</ul></div>' +
      '<div><h2>지원받을 수 있는 제도</h2><div class="gap-top">' + supportHtml(d) + '</div></div></div></section>' +
      (same.length ? '<section class="part"><div class="wrap"><h2>비슷한 상황에서 쓰는 기기</h2><ul class="toc">' + same.map(function (x) { return '<li><a href="#' + x.id + '">' + x.name + '</a></li>'; }).join('') + '</ul></div></section>' : '');
    if (d.figure === 'piezo') piezoSetup();
    var talking = false, l = A.$('#listen');
    l.addEventListener('click', function () {
      if (talking) { A.speech.stop(); talking = false; l.textContent = '설명 듣기'; return; }
      talking = true; l.textContent = '그만 듣기';
      A.speech.say([d.name, d.line, d.about].concat(d.steps.map(function (s) { return s[0] + '. ' + s[1]; })).join('. '), null, function () { talking = false; l.textContent = '설명 듣기'; });
    });
    A.$('#copy').addEventListener('click', function () {
      navigator.clipboard ? navigator.clipboard.writeText(location.href).then(function () { A.toast('주소를 복사했습니다'); }, function () { A.toast('복사하지 못했습니다. 주소창에서 직접 복사해 주세요.'); }) : A.toast('복사하지 못했습니다. 주소창에서 직접 복사해 주세요.');
    });
  }
  window.addEventListener('hashchange', function () { A.speech.stop(); show(); scrollTo(0, 0); var h = A.$('h1', box); if (h) h.focus({ preventScroll: true }); });
  show();
})();
