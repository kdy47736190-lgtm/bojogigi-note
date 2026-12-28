(function () {
  var A = window.App, D = A.D, $ = A.$;
  var q = $('#q'), aid = $('#aid'), more = $('#more'), area = '', situ = -1;

  aid.innerHTML += D.schemes.map(function (s) { return '<option value="' + s.id + '">' + s.name + '</option>'; }).join('');
  function chip(text, on, attr) { return '<button type="button" class="chip" aria-pressed="' + on + '" ' + attr + '>' + text + '</button>'; }
  function inArea(a) { return D.situations.filter(function (s) { return s.area === a; }); }

  function pickList() {
    var out = [];
    if (area) inArea(area).forEach(function (s, i) { if (situ < 0 || situ === i) s.devices.forEach(function (id) { if (out.indexOf(id) < 0) out.push(id); }); });
    else out = D.devices.map(function (d) { return d.id; });
    return out.map(A.device).filter(function (d) {
      var word = q.value.trim(), cho = /^[ㄱ-ㅎ\s]+$/.test(word);
      var hay = cho ? d.name + ' ' + d.keys : [d.name, d.keys, d.line].concat(D.situations.filter(function (s) { return s.devices.indexOf(d.id) >= 0; }).map(function (s) { return s.text; })).join(' ');
      return A.matches(hay, word) && (!aid.value || d.support.some(function (s) { return s[0] === aid.value; }));
    });
  }
  function draw() {
    var a = area && A.find(D.areas, area), hit = pickList();
    $('#title').textContent = a ? a.title : '기기 찾기';
    document.title = (a ? a.title + ' 쓰는 기기' : '기기 찾기') + ' | 보조기기 노트';
    $('#areas').innerHTML = chip('모두', !area, 'data-area-pick=""') + D.areas.map(function (x) { return chip(x.name, area === x.id, 'data-area="' + x.id + '" data-area-pick="' + x.id + '"'); }).join('');
    $('#situ-box').hidden = !a || inArea(area).length < 2;
    $('#situ').innerHTML = a ? inArea(area).map(function (s, i) { return '<li><button type="button" class="choice" data-situ="' + i + '" aria-pressed="' + (situ === i) + '">' + s.text + '</button></li>'; }).join('') : '';
    $('#count').textContent = hit.length ? '맞는 기기 ' + hit.length + '가지' : '조건에 맞는 기기가 없습니다';
    $('#none').hidden = hit.length > 0;
    $('#rows').innerHTML = hit.map(function (d) {
      return '<li class="row"><span class="pic">' + PICS(d.id) + '</span><h3><a href="device.html#' + d.id + '">' + d.name + '</a></h3><p>' + d.line + '</p><div class="btns">' + A.compareButton(d.id) + '</div></li>';
    }).join('');
  }
  function fromHash() {
    var h = location.hash.slice(1);
    area = A.find(D.areas, h) ? h : ''; situ = -1;
    if (h === 'find') { more.open = true; q.focus(); }
    draw();
  }
  $('#areas').addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    area = b.dataset.areaPick; situ = -1;
    history.replaceState(null, '', area ? '#' + area : location.pathname + location.search);
    draw();
    $('#areas [data-area-pick="' + area + '"]').focus();
  });
  $('#situ').addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    var i = +b.dataset.situ; situ = situ === i ? -1 : i; draw();
    $('#situ [data-situ="' + i + '"]').focus();
  });
  q.addEventListener('input', draw); aid.addEventListener('change', draw);
  $('#clear').addEventListener('click', function () { q.value = ''; aid.value = ''; area = ''; situ = -1; draw(); });
  window.addEventListener('hashchange', fromHash);

  /* 신호 변환표 */
  $('#matrix').innerHTML = D.inputs.map(function (i) {
    return '<tr><th scope="row">' + i.name + '</th>' + D.outputs.map(function (o) {
      var ds = D.devices.filter(function (d) { return d.map.some(function (m) { return m[0] === i.id && m[1] === o.id; }); });
      return ds.length ? '<td data-out="' + o.name + '"><ul>' + ds.map(function (d) { return '<li><a href="device.html#' + d.id + '">' + d.name + '</a></li>'; }).join('') + '</ul></td>' : '<td class="empty" data-out="' + o.name + '">없음</td>';
    }).join('') + '</tr>';
  }).join('');

  /* 비교 */
  var dlg = $('#compare');
  function ul(a) { return '<ul>' + a.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul>'; }
  function compare() {
    var ds = A.compared().map(A.device);
    function row(t, fn) { return '<tr><th scope="row">' + t + '</th>' + ds.map(function (d) { return '<td>' + fn(d) + '</td>'; }).join('') + '</tr>'; }
    $('#compare-table').innerHTML = '<thead><tr><th scope="col">항목</th>' + ds.map(function (d) { return '<th scope="col"><a href="device.html#' + d.id + '">' + d.name + '</a></th>'; }).join('') + '</tr></thead><tbody>' +
      row('하는 일', function (d) { return d.line; }) +
      row('신호 변환', function (d) { return d.map.map(function (m) { return A.find(D.inputs, m[0]).obj + ' ' + A.find(D.outputs, m[1]).name; }).join('<br>'); }) +
      row('핵심 부품과 기술', function (d) { return d.steps.slice(1).map(function (s) { return s[0]; }).join(', '); }) +
      row('확인할 것', function (d) { return ul(d.checks); }) +
      row('지원 제도', function (d) { return d.support.length ? ul(d.support.map(function (s) { return A.find(D.schemes, s[0]).name; })) : '따로 확인한 제도 없음'; }) + '</tbody>';
  }
  function tray() {
    var n = A.compared().length;
    $('#tray').hidden = !n;
    $('#tray-text').textContent = n < 2 ? '비교할 기기를 하나 더 고르세요' : '비교할 기기 ' + n + '가지';
    $('#open-compare').disabled = n < 2;
  }
  $('#open-compare').addEventListener('click', function () { compare(); dlg.showModal(); });
  $('#empty-compare').addEventListener('click', function () { A.store.set('compare', []); document.dispatchEvent(new Event('note:compare')); dlg.close(); });
  document.addEventListener('note:compare', tray);

  fromHash(); tray();
})();
