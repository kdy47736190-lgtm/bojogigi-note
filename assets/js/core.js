/* 모든 페이지에서 함께 쓰는 기능: 메뉴, 보기 설정, 읽어주기, 비교 목록, 용어 풀이 */
(function () {
  var D = window.NOTE, root = document.documentElement;

  var store = {
    get: function (k, d) { try { var v = JSON.parse(localStorage.getItem('note.' + k)); return v === null ? d : v; } catch (e) { return d; } },
    set: function (k, v) { try { localStorage.setItem('note.' + k, JSON.stringify(v)); return true; } catch (e) { return false; } }
  };
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function find(list, id) { return list.filter(function (x) { return x.id === id; })[0]; }
  function device(id) { return find(D.devices, id); }
  /* 받침이 있으면 '을', 없으면 '를' */
  function eul(w) { var c = w.charCodeAt(w.length - 1) - 0xAC00; return w + (c >= 0 && c % 28 === 0 ? '를' : '을'); }

  var toastTimer;
  function toast(msg) {
    var t = $('#toast');
    t.textContent = msg; t.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.hidden = true; }, 3200);
  }
  function copy(text, done) {
    if (!navigator.clipboard) { toast('이 브라우저에서는 복사할 수 없습니다'); return; }
    navigator.clipboard.writeText(text).then(function () { toast(done); }, function () { toast('복사하지 못했습니다'); });
  }

  /* 초성 검색: 'ㅂㅊㄱ'으로도 '보청기'를 찾는다 */
  var CHO = 'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ';
  function initials(t) {
    return t.replace(/[가-힣]/g, function (c) { return CHO[Math.floor((c.charCodeAt(0) - 0xAC00) / 588)]; });
  }
  function matches(text, query) {
    var q = query.replace(/\s+/g, '').toLowerCase(), t = text.replace(/\s+/g, '').toLowerCase();
    if (!q) return true;
    if (/^[ㄱ-ㅎ]+$/.test(q)) return initials(t).indexOf(q) >= 0;
    return t.indexOf(q) >= 0;
  }

  /* 비교 목록 */
  function compared() { return store.get('compare', []).filter(device); }
  function toggleCompare(id) {
    var now = compared(), at = now.indexOf(id), n = device(id).name;
    if (at >= 0) { now.splice(at, 1); toast(eul(n) + ' 비교에서 뺐습니다'); }
    else if (now.length >= 3) { toast('비교는 세 가지까지 할 수 있습니다. 하나를 먼저 빼 주세요.'); return; }
    else { now.push(id); toast(eul(n) + ' 비교에 넣었습니다'); }
    if (!store.set('compare', now)) toast('이 브라우저에서는 저장할 수 없습니다. 개인정보 보호 모드인지 확인해 주세요.');
    document.dispatchEvent(new Event('note:compare'));
  }
  function compareButton(id) {
    var on = compared().indexOf(id) >= 0;
    return '<button type="button" class="btn" data-compare="' + id + '" aria-pressed="' + on + '">' + (on ? '비교에서 빼기' : '비교에 넣기') + '<span class="sr"> ' + esc(device(id).name) + '</span></button>';
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-compare]');
    if (b) toggleCompare(b.dataset.compare);
  });
  document.addEventListener('note:compare', function () {
    $$('[data-compare]').forEach(function (b) {
      var on = compared().indexOf(b.dataset.compare) >= 0;
      b.setAttribute('aria-pressed', on);
      b.firstChild.nodeValue = on ? '비교에서 빼기' : '비교에 넣기';
    });
  });

  /* 용어 풀이: 설명에 처음 나오는 용어를 누르면 바로 뒤에 뜻이 열린다 */
  function terms(box) {
    var left = D.words.slice().sort(function (a, b) { return b[0].length - a[0].length; });
    $$('p, li, dd', box).forEach(function (el) {
      if (el.closest('.no-terms')) return;
      Array.prototype.slice.call(el.childNodes).forEach(function scan(node) {
        if (node.nodeType !== 3) return;
        for (var i = 0; i < left.length; i++) {
          var w = left[i][0], at = node.nodeValue.indexOf(w);
          if (at < 0 || (at > 0 && /[가-힣A-Za-z]/.test(node.nodeValue[at - 1]))) continue;
          var rest = node.splitText(at); rest.nodeValue = rest.nodeValue.slice(w.length);
          var b = document.createElement('span');
          b.setAttribute('role', 'button'); b.tabIndex = 0; b.className = 'term'; b.textContent = w; b.setAttribute('aria-expanded', 'false');
          var d = document.createElement('span');
          d.className = 'term-def'; d.hidden = true; d.textContent = left[i][1];
          node.parentNode.insertBefore(b, rest); node.parentNode.appendChild(d);
          b.addEventListener('click', function () { d.hidden = !d.hidden; b.setAttribute('aria-expanded', !d.hidden); });
          b.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); b.click(); } });
          left.splice(i, 1); scan(node); scan(rest); return;
        }
      });
    });
  }

  /* 지역 센터 */
  var CITY = ['서울', '세종', '대구', '부산', '인천', '광주', '대전', '울산'];
  function regions() { return D.centers.map(function (c) { return c[0]; }).filter(function (r, i, a) { return a.indexOf(r) === i; }); }
  function centerItems(region) {
    return D.centers.filter(function (c) { return !region || c[0] === region; }).map(function (c) {
      var map = /[0-9]/.test(c[3]) ? ' <a href="https://map.naver.com/p/search/' + encodeURIComponent((CITY.indexOf(c[0]) >= 0 ? c[0] + ' ' : '') + c[3].split(',')[0]) + '" target="_blank" rel="noopener">지도<span class="sr"> ' + c[1] + ' 새 창</span></a>' : '';
      return '<li><strong>' + (region ? '' : c[0] + ' ') + c[1] + '</strong><a class="tel" href="tel:' + c[2] + '">' + c[2] + '</a><span>' + c[3] + map + '</span></li>';
    }).join('');
  }

  /* 소리 내어 읽기 */
  var speech = {
    ok: 'speechSynthesis' in window,
    say: function (text, rate, done) {
      if (!speech.ok) { toast('이 브라우저는 읽어주기를 지원하지 않습니다.'); return; }
      speechSynthesis.cancel();
      var u = new SpeechSynthesisUtterance(text);
      u.lang = 'ko-KR'; u.rate = rate || store.get('rate', 1);
      var v = speechSynthesis.getVoices().filter(function (x) { return /^ko/i.test(x.lang); })[0];
      if (v) u.voice = v;
      u.onend = function () { if (done) done(); };
      u.onerror = function (e) { if (e.error !== 'canceled' && e.error !== 'interrupted') toast('소리를 낼 수 없습니다. 기기의 음성 설정을 확인해 주세요.'); };
      speechSynthesis.speak(u);
    },
    stop: function () { if (speech.ok) speechSynthesis.cancel(); }
  };
  var reading = false;
  function unmark() { $$('.reading').forEach(function (n) { n.classList.remove('reading'); }); }
  function readPage() {
    var btn = $('#read-page');
    if (reading) { reading = false; speech.stop(); unmark(); btn.textContent = '이 페이지 읽어주기'; return; }
    var parts = $$('main h1, main h2, main h3, main p, main li, main dt, main dd, main th, main td').filter(function (n) {
      return n.offsetParent && !n.closest('[aria-hidden="true"]') && !$('p, li, h3, dl', n) && n.textContent.trim();
    });
    reading = true; btn.textContent = '읽기 멈추기'; $('#view').close();
    toast('읽기 시작합니다. 멈추려면 보기 설정을 여세요.');
    (function next(i) {
      unmark();
      if (!reading || i >= parts.length) { reading = false; btn.textContent = '이 페이지 읽어주기'; return; }
      parts[i].classList.add('reading');
      parts[i].scrollIntoView({ block: 'center' });
      speech.say(parts[i].textContent.trim(), null, function () { next(i + 1); });
    })(0);
  }

  /* 보기 설정 */
  var VIEW = { size: '1', color: 'light', lines: 'normal', motion: 'on' };
  function applyView() {
    var v = Object.assign({}, VIEW, store.get('view', {}));
    Object.keys(VIEW).forEach(function (k) { root.dataset[k] = v[k]; var r = $('#view [name="' + k + '"][value="' + v[k] + '"]'); if (r) r.checked = true; });
  }
  applyView();

  document.addEventListener('DOMContentLoaded', function () {
    applyView();
    var dlg = $('#view');
    $('.view-btn').addEventListener('click', function () { dlg.showModal(); });
    $$('dialog').forEach(function (d) { d.addEventListener('click', function (e) { if (e.target === d || e.target.closest('[data-close]')) d.close(); }); });
    dlg.addEventListener('change', function (e) {
      if (e.target.name === 'rate') { store.set('rate', +e.target.value); return; }
      var v = store.get('view', {}); v[e.target.name] = e.target.value; store.set('view', v); applyView();
    });
    $('#rate').value = store.get('rate', 1);
    $('#view-reset').addEventListener('click', function () { store.set('view', {}); store.set('rate', 1); $('#rate').value = 1; applyView(); toast('처음 설정으로 돌렸습니다'); });
    $('#read-page').addEventListener('click', readPage);
    window.addEventListener('pagehide', speech.stop);

    /* 해가 바뀌면 제도 내용이 지난 자료라는 것을 알린다 */
    if (new Date().getFullYear() > D.dataYear) {
      $('#stale').hidden = false;
      $('#stale p').textContent = '지원 제도의 금액과 접수 기간은 ' + D.dataYear + '년 자료입니다. 신청하기 전에 각 문의처에서 올해 내용을 확인해 주세요.';
    }
    $$('[data-issue]').forEach(function (a) {
      a.href = 'https://github.com/' + D.repo + '/issues/new?template=correction.yml&page=' + encodeURIComponent(document.title);
    });
    $$('[data-repo]').forEach(function (a) { a.href = 'https://github.com/' + D.repo; });
    $$('[data-checked]').forEach(function (n) { n.textContent = D.checked; });
  });

  function still() { return root.dataset.motion === 'off' || matchMedia('(prefers-reduced-motion: reduce)').matches; }

  window.App = { D: D, $: $, $$: $$, esc: esc, store: store, toast: toast, copy: copy, matches: matches, find: find, device: device, compared: compared, compareButton: compareButton, terms: terms, regions: regions, centerItems: centerItems, speech: speech, still: still };
})();
