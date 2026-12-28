(function () {
  var A = window.App, q = A.$('#q');
  var words = A.D.words.slice().sort(function (a, b) { return a[0].localeCompare(b[0], 'ko'); });
  function draw() {
    var hit = words.filter(function (w) { return A.matches(/^[ㄱ-ㅎ\s]+$/.test(q.value.trim()) ? w[0] : w.join(' '), q.value); });
    A.$('#count').textContent = hit.length ? '용어 ' + hit.length + '개' : '찾는 용어가 없습니다. 다른 말로 찾아보세요.';
    A.$('#rows').innerHTML = hit.map(function (w) { return '<div><dt>' + w[0] + '</dt><dd>' + w[1] + '</dd></div>'; }).join('');
  }
  q.addEventListener('input', draw); draw();
})();
