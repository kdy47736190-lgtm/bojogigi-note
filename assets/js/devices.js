(function () {
  var A = window.App, D = A.D;
  var q = A.$('#q'), areaBox = A.$('#areas'), aidSel = A.$('#aid'), area = '';
  var start = new URLSearchParams(location.search);
  if (start.get('q')) q.value = start.get('q');

  areaBox.innerHTML = D.areas.map(function (a) { return '<button type="button" class="chip" data-area="' + a.id + '" aria-pressed="false">' + a.name + '</button>'; }).join('');
  aidSel.innerHTML += D.schemes.map(function (s) { return '<option value="' + s.id + '">' + s.name + '</option>'; }).join('');

  function haystack(d) {
    return [d.name, d.keys, d.line, d.about].concat(d.steps.map(function (s) { return s[0]; }), D.situations.filter(function (s) { return s.devices.indexOf(d.id) >= 0; }).map(function (s) { return s.text; })).join(' ');
  }
  function draw() {
    var hit = D.devices.filter(function (d) {
      var cho = /^[ㄱ-ㅎ\s]+$/.test(q.value.trim()) && q.value.trim();
      return A.matches(cho ? d.name + ' ' + d.keys : haystack(d), q.value) &&
        (!area || d.areas.indexOf(area) >= 0) &&
        (!aidSel.value || d.support.some(function (s) { return s[0] === aidSel.value; }));
    });
    A.$('#count').textContent = hit.length ? '기기 ' + hit.length + '가지' : '조건에 맞는 기기가 없습니다';
    A.$('#none').hidden = hit.length > 0;
    A.$('#rows').innerHTML = hit.map(function (d) {
      return '<li class="row"><span class="pic">' + PICS(d.id) + '</span><h3><a href="device.html#' + d.id + '">' + d.name + '</a></h3><p>' + d.line + '</p>' +
        '<p class="from-to">' + d.areas.map(function (a) { return '<span data-area="' + a + '"><i class="line-dot"></i>' + A.name(D.areas, a) + '</span>'; }).join('') + '</p>' +
        '<div class="btns">' + A.pickButtons(d.id) + '</div></li>';
    }).join('');
  }
  function tray() {
    var c = A.list('compare').length, s = A.list('saved').length;
    A.$('#tray').hidden = !(c || s);
    A.$('#tray-text').textContent = '비교 ' + c + '가지, 담은 기기 ' + s + '가지';
  }
  q.addEventListener('input', draw);
  aidSel.addEventListener('change', draw);
  areaBox.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    area = area === b.dataset.area ? '' : b.dataset.area;
    A.$$('button', areaBox).forEach(function (x) { x.setAttribute('aria-pressed', x.dataset.area === area); });
    draw();
  });
  A.$('#clear').addEventListener('click', function () {
    q.value = ''; aidSel.value = ''; area = '';
    A.$$('button', areaBox).forEach(function (x) { x.setAttribute('aria-pressed', false); });
    draw(); q.focus();
  });
  document.addEventListener('note:list', tray);
  draw(); tray();
})();
