(function () {
  var A = window.App, D = A.D, B = window.Braille;
  var input = A.$('#say'), out = A.$('#pins'), note = A.$('#pins-note');
  function draw() {
    var g = B.convert(input.value.trim());
    out.innerHTML = A.pins(g);
    var miss = g.filter(function (x) { return !x.space && !x.cells && !/[ㄱ-ㅣ]/.test(x.src); }).map(function (x) { return x.src; });
    note.textContent = miss.length ? '“' + miss.join('') + '”은(는) 바꾸지 못했습니다. 한글, 숫자, 기본 문장부호만 됩니다.' : '';
  }
  input.addEventListener('input', draw); draw();

  A.$('#matrix').innerHTML = D.inputs.map(function (i) {
    return '<tr><th scope="row">' + i.name + '</th>' + D.outputs.map(function (o) {
      var ds = D.devices.filter(function (d) { return d.map.some(function (m) { return m[0] === i.id && m[1] === o.id; }); });
      if (!ds.length) return '<td class="empty none" data-out="' + o.name + '">없음</td>';
      return '<td data-out="' + o.name + '"><ul>' + ds.map(function (d) { return '<li><a href="device.html#' + d.id + '">' + d.name + '</a></li>'; }).join('') + '</ul></td>';
    }).join('') + '</tr>';
  }).join('');

  A.$('#situ').innerHTML = D.areas.map(function (a) {
    return '<section data-area="' + a.id + '"><h3>' + a.name + '</h3><ul>' + D.situations.filter(function (s) { return s.area === a.id; }).map(function (s) {
      return '<li><span>' + s.text + '</span>' + s.devices.map(function (id) { return '<a href="device.html#' + id + '">' + A.device(id).name + '</a>'; }).join(' ') + '</li>';
    }).join('') + '</ul></section>';
  }).join('');

  A.$('#schemes').innerHTML = D.schemes.map(function (s) {
    return '<tr><th scope="row"><a href="support.html#' + s.id + '">' + s.name + '</a></th><td data-label="대상">' + s.who + '</td><td data-label="지원">' + s.amount + '</td></tr>';
  }).join('');
})();
