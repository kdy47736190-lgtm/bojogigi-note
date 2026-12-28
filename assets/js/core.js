/* 모든 쪽에서 함께 쓰는 기능: 메뉴, 보기 설정, 읽어주기, 담기, 비교 */
(function () {
  var D = window.NOTE, root = document.documentElement;

  var store = {
    get: function (k, d) { try { var v = JSON.parse(localStorage.getItem('note.' + k)); return v === null ? d : v; } catch (e) { return d; } },
    set: function (k, v) { try { localStorage.setItem('note.' + k, JSON.stringify(v)); return true; } catch (e) { return false; } }
  };
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function device(id) { return D.devices.filter(function (d) { return d.id === id; })[0]; }
  function name(list, id) { return list.filter(function (x) { return x.id === id; })[0].name; }

  var toastTimer;
  function toast(msg) {
    var t = $('#toast');
    t.textContent = msg; t.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.hidden = true; }, 3200);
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

  /* 담기와 비교 */
  function list(kind) { return store.get(kind, []).filter(device); }
  function toggle(kind, id) {
    var now = list(kind), at = now.indexOf(id), d = device(id);
    if (at >= 0) { now.splice(at, 1); toast(d.name + '을(를) ' + (kind === 'saved' ? '메모에서 뺐습니다' : '비교에서 뺐습니다')); }
    else {
      if (kind === 'compare' && now.length >= 3) { toast('비교는 세 가지까지 할 수 있습니다. 하나를 먼저 빼 주세요.'); return false; }
      now.push(id); toast(d.name + '을(를) ' + (kind === 'saved' ? '상담 메모에 담았습니다' : '비교에 넣었습니다'));
    }
    if (!store.set(kind, now)) toast('이 브라우저에서는 저장할 수 없습니다. 사생활 보호 모드인지 확인해 주세요.');
    document.dispatchEvent(new CustomEvent('note:list', { detail: kind }));
    return true;
  }
  function pickButtons(id) {
    var s = list('saved').indexOf(id) >= 0, c = list('compare').indexOf(id) >= 0, n = esc(device(id).name);
    return '<button type="button" class="btn" data-pick="saved" data-id="' + id + '" aria-pressed="' + s + '">' + (s ? '담음' : '담기') + '<span class="sr"> ' + n + '</span></button>' +
           '<button type="button" class="btn" data-pick="compare" data-id="' + id + '" aria-pressed="' + c + '">' + (c ? '비교 중' : '비교') + '<span class="sr"> ' + n + '</span></button>';
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-pick]');
    if (b) toggle(b.dataset.pick, b.dataset.id);
  });
  document.addEventListener('note:list', function () {
    $$('[data-pick]').forEach(function (b) {
      var on = list(b.dataset.pick).indexOf(b.dataset.id) >= 0;
      b.setAttribute('aria-pressed', on);
      b.firstChild.nodeValue = b.dataset.pick === 'saved' ? (on ? '담음' : '담기') : (on ? '비교 중' : '비교');
    });
  });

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
  function readPage() {
    var btn = $('#read-page');
    if (reading) { reading = false; speech.stop(); $$('.reading').forEach(function (n) { n.classList.remove('reading'); }); btn.textContent = '이 쪽 읽어주기'; return; }
    var parts = $$('main h1, main h2, main h3, main p, main li, main dt, main dd, main th, main td').filter(function (n) {
      return n.offsetParent && !n.closest('[aria-hidden="true"]') && !$('p, li, h3, dl', n) && n.textContent.trim();
    });
    reading = true; btn.textContent = '읽기 멈추기'; $('#view').close();
    toast('읽기 시작합니다. 멈추려면 보기 설정을 여세요.');
    (function next(i) {
      $$('.reading').forEach(function (n) { n.classList.remove('reading'); });
      if (!reading || i >= parts.length) { reading = false; btn.textContent = '이 쪽 읽어주기'; return; }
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
    var menuBtn = $('.menu-btn'), menu = $('#menu');
    menuBtn.addEventListener('click', function () {
      var open = menu.classList.toggle('open');
      menuBtn.setAttribute('aria-expanded', open);
      menuBtn.textContent = open ? '메뉴 닫기' : '메뉴';
    });
    var dlg = $('#view');
    $('.view-btn').addEventListener('click', function () { dlg.showModal(); });
    dlg.addEventListener('click', function (e) { if (e.target === dlg || e.target.closest('[data-close]')) dlg.close(); });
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

  function pins(groups) {
    return groups.map(function (g) {
      if (g.space) return '<span class="gap"></span>';
      if (!g.cells) return '';
      return '<span class="syl"><span class="cells">' + g.cells.map(function (c) {
        return '<span class="cell">' + [1, 2, 3, 4, 5, 6].map(function (n) { return '<i' + (c.indexOf(n) >= 0 ? ' class="up"' : '') + '></i>'; }).join('') + '</span>';
      }).join('') + '</span><span>' + esc(g.src) + '</span></span>';
    }).join('');
  }

  window.App = { D: D, $: $, $$: $$, esc: esc, store: store, toast: toast, matches: matches, device: device, name: name, list: list, toggle: toggle, pickButtons: pickButtons, speech: speech, pins: pins };
})();
