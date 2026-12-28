(function () {
  var A = window.App, D = A.D, form = A.$('#pickers');
  function draw() {
    var now = A.list('compare');
    form.innerHTML = [0, 1, 2].map(function (i) {
      return '<div><label for="c' + i + '">' + ['첫째', '둘째', '셋째'][i] + ' 기기</label><select class="field" id="c' + i + '" data-i="' + i + '"><option value="">고르기</option>' +
        D.devices.map(function (d) { return '<option value="' + d.id + '"' + (now[i] === d.id ? ' selected' : '') + (now.indexOf(d.id) >= 0 && now[i] !== d.id ? ' disabled' : '') + '>' + d.name + '</option>'; }).join('') + '</select></div>';
    }).join('');
    var ds = now.map(A.device), t = A.$('#compare');
    A.$('#empty').hidden = ds.length > 0; t.hidden = !ds.length;
    if (!ds.length) return;
    function row(title, fn) { return '<tr><th scope="row">' + title + '</th>' + ds.map(function (d) { return '<td>' + fn(d) + '</td>'; }).join('') + '</tr>'; }
    function ul(a) { return '<ul>' + a.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul>'; }
    t.innerHTML = '<caption class="sr">고른 기기 비교</caption><thead><tr><th scope="col">항목</th>' + ds.map(function (d) { return '<th scope="col"><a href="device.html#' + d.id + '">' + d.name + '</a></th>'; }).join('') + '</tr></thead><tbody>' +
      row('하는 일', function (d) { return d.line; }) +
      row('쓰는 상황', function (d) { return ul(D.situations.filter(function (s) { return s.devices.indexOf(d.id) >= 0; }).map(function (s) { return s.text; })); }) +
      row('신호 변환', function (d) { return d.map.map(function (m) { return D.inputs.filter(function (i) { return i.id === m[0]; })[0].obj + ' ' + A.name(D.outputs, m[1]); }).join('<br>'); }) +
      row('핵심 부품과 기술', function (d) { return d.steps.slice(1).map(function (s) { return s[0]; }).join(', '); }) +
      row('확인할 것', function (d) { return ul(d.checks); }) +
      row('지원 제도', function (d) { return d.support.length ? ul(d.support.map(function (s) { return '<a href="support.html#' + s[0] + '">' + A.name(D.schemes, s[0]) + '</a>' + (s[1] ? '<br>' + s[1] : ''); })) : '따로 확인한 제도 없음'; }) + '</tbody>';
  }
  form.addEventListener('change', function (e) {
    var now = A.list('compare'), i = +e.target.dataset.i;
    if (e.target.value) { if (i < now.length) now[i] = e.target.value; else now.push(e.target.value); } else now.splice(i, 1);
    A.store.set('compare', now); draw();
    var n = A.$('#c' + i); if (n) n.focus();
  });
  A.$('#reset').addEventListener('click', function () { A.store.set('compare', []); draw(); });
  draw();
})();
