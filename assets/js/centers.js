(function () {
  var A = window.App, D = A.D, sel = A.$('#region');
  var regions = D.centers.map(function (c) { return c[0]; }).filter(function (r, i, a) { return a.indexOf(r) === i; });
  sel.innerHTML += regions.map(function (r) { return '<option>' + r + '</option>'; }).join('');
  sel.value = A.store.get('region', '');
  function draw() {
    var rows = D.centers.filter(function (c) { return !sel.value || c[0] === sel.value; });
    A.$('#rows').innerHTML = rows.map(function (c) {
      var map = /[0-9]/.test(c[3]) ? ' <a href="https://map.naver.com/p/search/' + encodeURIComponent(({ '서울': '서울 ', '세종': '세종 ', '대구': '대구 ', '부산': '부산 ', '인천': '인천 ', '광주': '광주 ', '대전': '대전 ', '울산': '울산 ' }[c[0]] || '') + c[3].split(',')[0]) + '" target="_blank" rel="noopener">지도<span class="sr"> ' + c[1] + ' 새 창</span></a>' : '';
      return '<tr><th scope="row">' + c[0] + '</th><td>' + c[1] + '</td><td data-label="전화"><a href="tel:' + c[2] + '">' + c[2] + '</a></td><td data-label="주소"><span>' + c[3] + map + '</span></td></tr>';
    }).join('');
    A.$('#count').textContent = (sel.value || '전국') + ' ' + rows.length + '곳';
  }
  sel.addEventListener('change', function () { A.store.set('region', sel.value); draw(); });
  draw();
})();
