/* 기기 페이지. 모든 기기를 같은 순서로 보여 준다: 소개, 작동 원리, 직접 해 보기, 지원 제도, 문의할 곳 */
(function () {
  var A = window.App, D = A.D, box = A.$('#device'), clean;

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
      if (A.still()) { lift = target; draw(); return; }
      (function step() { lift += (target - lift) * .22; if (Math.abs(target - lift) < .01) lift = target; draw(); if (lift !== target) raf = requestAnimationFrame(step); })();
    }
    A.$('#pz-btn').addEventListener('click', function () { on = !on; text(); go(); });
    draw(); text();
  }

  function areaOf(d) {
    return A.find(D.areas, D.situations.filter(function (s) { return s.devices.indexOf(d.id) >= 0; }).map(function (s) { return s.area; })[0] || d.areas[0]);
  }
  function aids(d) {
    if (!d.support.length) return '<p>따로 확인한 지원 제도가 없습니다. 무료로 쓸 수 있는 앱이나 휴대폰 기본 기능을 먼저 찾아보세요.</p>';
    return '<ul class="aids">' + d.support.map(function (x) {
      var s = A.find(D.schemes, x[0]);
      return '<li><h3><a href="support.html#' + s.id + '">' + s.name + '</a></h3><p>' + (x[1] || s.amount) + '</p></li>';
    }).join('') + '</ul><p class="small gap-top">2026년 자료입니다. 기준액은 지원 한도를 정하는 금액이며 제품 가격과 다릅니다.</p>';
  }
  function phones(d) {
    var out = d.phone ? [d.phone] : [];
    d.support.forEach(function (x) { var p = A.find(D.schemes, x[0]).phone; if (p && !out.some(function (o) { return o[0] === p[0]; })) out.push(p); });
    if (!out.some(function (o) { return o[0] === '1670-5529'; })) out.push(['1670-5529', '보조기기센터 대표번호']);
    return out;
  }

  function show() {
    if (clean) { clean(); clean = null; }
    var d = A.device(decodeURIComponent(location.hash.slice(1)));
    if (!d) {
      document.title = '기기 설명 | 보조기기 노트';
      box.innerHTML = '<div class="wrap page-head"><h1 tabindex="-1">기기를 찾을 수 없습니다</h1><p>주소가 바뀌었을 수 있습니다. 목록에서 다시 골라 주세요.</p><p class="gap-top"><a class="btn" href="devices.html">기기 목록 보기</a></p></div>';
      return;
    }
    var area = areaOf(d), demo = DEMOS[d.id], tel = phones(d), memo = A.store.get('ask', {});
    document.title = d.name + ' | 보조기기 노트';
    box.innerHTML =
      '<div class="wrap page-head"><p class="back"><a href="devices.html#' + area.id + '">' + area.title + ' 쓰는 기기</a></p><div class="detail-head"><span class="pic">' + PICS(d.id) + '</span><div><h1 tabindex="-1">' + d.name + '</h1><p class="lead">' + d.line + '</p></div></div>' +
      '<p class="intro">' + d.about + '</p><div class="btns gap-top">' + A.compareButton(d.id) + '<button type="button" class="btn" id="listen">설명 듣기</button></div></div>' +

      '<section class="part gray" id="how" data-area="' + area.id + '"><div class="wrap"><h2>어떻게 작동하나요</h2><ol class="track">' +
      d.steps.map(function (s) { return '<li><strong>' + s[0] + '</strong><p>' + s[1] + '</p></li>'; }).join('') + '</ol>' + (d.figure === 'piezo' ? piezo : '') +
      (d.source ? '<p class="small gap-top">참고: ' + d.source + '</p>' : '') + '</div></section>' +

      (demo ? '<section class="part" id="try"><div class="wrap"><h2>직접 해 보기</h2><p>' + demo.intro + '</p><div class="demo">' + demo.html + '</div></div></section>' : '') +

      '<section class="part' + (demo ? ' gray' : '') + '" id="aid"><div class="wrap"><h2>어떤 지원을 받을 수 있나요</h2>' + aids(d) + '</div></section>' +

      '<section class="part' + (demo ? '' : ' gray') + '" id="ask"><div class="wrap"><h2>어디에 물어보나요</h2><div class="two"><div><h3>전화할 곳</h3><ul class="phones">' +
      tel.map(function (p) { return '<li><a class="tel" href="tel:' + p[0] + '">' + p[0] + '</a><span>' + p[1] + '</span></li>'; }).join('') + '</ul>' +
      '<label for="region" class="gap-top block">가까운 보조기기센터</label><select class="field" id="region"><option value="">지역 고르기</option>' + A.regions().map(function (r) { return '<option>' + r + '</option>'; }).join('') + '</select><ul class="centers" id="center" aria-live="polite"></ul></div>' +
      '<div><h3>고르기 전에 확인할 것</h3><ul class="checks">' + d.checks.map(function (c) { return '<li>' + c + '</li>'; }).join('') + '</ul>' +
      '<label for="mine" class="gap-top block">더 물어볼 것</label><textarea class="field" id="mine" rows="2">' + A.esc(memo[d.id] || '') + '</textarea><p class="small">이 기기에만 저장됩니다.</p>' +
      '<p class="btns"><button type="button" class="btn solid" id="print">확인할 것 인쇄하기</button></p></div></div></div></section>' +

      '<div class="sheet" aria-hidden="true"><h1>' + d.name + '</h1><p>' + d.line + '</p><h2>확인할 것</h2><ul>' + d.checks.map(function (c) { return '<li>' + c + '</li>'; }).join('') + '</ul><h2>더 물어볼 것</h2><p id="sheet-mine"></p><h2>전화할 곳</h2><ul>' + tel.map(function (p) { return '<li>' + p[1] + ' ' + p[0] + '</li>'; }).join('') + '</ul><p>보조기기 노트, 2026년 자료</p></div>';

    A.terms(A.$('.intro', box).parentNode); A.terms(A.$('#how')); A.terms(A.$('#aid'));
    if (d.figure === 'piezo') piezoSetup();
    if (demo) clean = demo.setup();

    var region = A.$('#region');
    function center() { A.$('#center').innerHTML = region.value ? A.centerItems(region.value) : ''; }
    region.value = A.store.get('region', ''); center();
    region.addEventListener('change', function () { A.store.set('region', region.value); center(); });
    A.$('#mine').addEventListener('input', function () { memo[d.id] = this.value; A.store.set('ask', memo); });
    A.$('#print').addEventListener('click', function () { A.$('#sheet-mine').textContent = A.$('#mine').value; window.print(); });

    var talking = false, l = A.$('#listen');
    l.addEventListener('click', function () {
      if (talking) { A.speech.stop(); talking = false; l.textContent = '설명 듣기'; return; }
      talking = true; l.textContent = '그만 듣기';
      A.speech.say([d.name, d.line, d.about].concat(d.steps.map(function (s) { return s[0] + '. ' + s[1]; })).join('. '), null, function () { talking = false; l.textContent = '설명 듣기'; });
    });
  }
  window.addEventListener('hashchange', function () { A.speech.stop(); show(); scrollTo(0, 0); var h = A.$('h1', box); if (h) h.focus({ preventScroll: true }); });
  show();
})();
