(function () {
  var A = window.App, D = A.D, box = A.$('#saved'), KEY = 'memo';
  var memo = A.store.get(KEY, {});
  function draw() {
    var ds = A.list('saved').map(A.device);
    A.$('#empty').hidden = ds.length > 0;
    box.innerHTML = ds.map(function (d) {
      return '<li class="row"><span class="pic">' + PICS(d.id) + '</span><h3><a href="device.html#' + d.id + '">' + d.name + '</a></h3><div><p>상담할 때 물어볼 것</p>' +
        d.checks.map(function (c, i) { var id = d.id + i; return '<label class="pick"><input type="checkbox" data-ask="' + id + '"' + ((memo.ask || []).indexOf(id) >= 0 ? ' checked' : '') + '><span>' + c + '</span></label>'; }).join('') +
        '</div><div class="btns no-print"><button type="button" class="btn" data-out="' + d.id + '">빼기<span class="sr"> ' + d.name + '</span></button></div></li>';
    }).join('');
  }
  A.$$('[data-memo]').forEach(function (f) {
    f.value = memo[f.dataset.memo] || '';
    f.addEventListener('input', function () { memo[f.dataset.memo] = f.value; A.store.set(KEY, memo); });
  });
  box.addEventListener('change', function () { memo.ask = A.$$('[data-ask]:checked').map(function (c) { return c.dataset.ask; }); A.store.set(KEY, memo); });
  box.addEventListener('click', function (e) { var b = e.target.closest('[data-out]'); if (b) A.toggle('saved', b.dataset.out); });
  document.addEventListener('note:list', draw);

  function text() {
    var t = ['보조기기 상담 메모', ''];
    A.$$('[data-memo]').forEach(function (f) { if (f.value.trim()) t.push(A.$('label[for="' + f.id + '"]').textContent + ': ' + f.value.trim()); });
    A.list('saved').map(A.device).forEach(function (d) {
      t.push('', '[' + d.name + ']');
      d.checks.forEach(function (c, i) { t.push(((memo.ask || []).indexOf(d.id + i) >= 0 ? '(확인) ' : '- ') + c); });
    });
    return t.join('\n');
  }
  A.$('#print').addEventListener('click', function () { window.print(); });
  A.$('#copy').addEventListener('click', function () {
    if (!navigator.clipboard) { A.toast('이 브라우저에서는 복사할 수 없습니다. 인쇄를 이용해 주세요.'); return; }
    navigator.clipboard.writeText(text()).then(function () { A.toast('메모를 복사했습니다'); }, function () { A.toast('복사하지 못했습니다. 인쇄를 이용해 주세요.'); });
  });
  A.$('#wipe').addEventListener('click', function () {
    if (!confirm('담은 기기와 적은 내용을 모두 지울까요? 되돌릴 수 없습니다.')) return;
    memo = {}; A.store.set(KEY, memo); A.store.set('saved', []);
    A.$$('[data-memo]').forEach(function (f) { f.value = ''; }); draw(); A.toast('모두 지웠습니다');
  });
  draw();
})();
