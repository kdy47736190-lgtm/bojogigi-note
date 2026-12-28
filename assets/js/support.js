(function () {
  var A = window.App, D = A.D;

  function status(s) {
    if (!s.window) return '';
    var t = new Date(), a = new Date(s.window[0] + 'T00:00:00+09:00'), b = new Date(s.window[1] + 'T23:59:59+09:00');
    return '<span class="status">' + (t < a ? '접수 전' : t > b ? D.dataYear + '년 접수 끝남' : '접수 중') + '</span> ';
  }
  A.$('#list').innerHTML = D.schemes.map(function (s) {
    return '<details class="scheme" id="' + s.id + '"><summary><h3>' + s.name + '</h3><span>' + s.amount + '</span></summary><dl>' +
      '<div><dt>대상</dt><dd>' + s.who + '</dd></div>' +
      '<div><dt>시기</dt><dd>' + status(s) + s.period + '</dd></div>' +
      (s.id === 'ict' ? '<div class="no-terms"><dt>내가 낼 돈</dt><dd><label for="price">제품 가격(원)</label><input class="field" id="price" inputmode="numeric" autocomplete="off"><label class="pick"><input type="checkbox" id="low"><span>기초생활수급자나 차상위계층입니다</span></label><div id="sum" role="status"></div></dd></div>' : '') +
      '<div><dt>신청 순서</dt><dd><ol class="numbered">' + s.how.map(function (h) { return '<li>' + h + '</li>'; }).join('') + '</ol></dd></div>' +
      '<div class="no-terms"><dt>준비할 것</dt><dd>' + s.docs.map(function (d, k) {
        return '<label class="pick"><input type="checkbox" data-doc="' + s.id + k + '"><span>' + d + '</span></label>';
      }).join('') + '</dd></div><div><dt>알아 둘 점</dt><dd>' + s.note + '</dd></div>' +
      '<div><dt>해당 기기</dt><dd>' + D.devices.filter(function (d) { return d.support.some(function (x) { return x[0] === s.id; }); }).map(function (d) { return '<a href="device.html#' + d.id + '">' + d.name + '</a>'; }).join(', ') + '</dd></div>' +
      '<div><dt>문의</dt><dd>' + (s.phone ? '<a class="tel" href="tel:' + s.phone[0] + '">' + s.phone[0] + '</a> ' + s.phone[1] : '공고가 나온 뒤 주민센터에 문의하세요.') + (s.link ? '<br><a href="' + s.link[0] + '" target="_blank" rel="noopener">' + s.link[1] + '<span class="sr"> 새 창</span></a>' : '') + '</dd></div></dl></details>';
  }).join('');
  A.terms(A.$('#list'));
  var done = A.store.get('docs', []);
  A.$$('[data-doc]').forEach(function (c) { c.checked = done.indexOf(c.dataset.doc) >= 0; });
  document.addEventListener('change', function (e) {
    if (e.target.matches('[data-doc]')) A.store.set('docs', A.$$('[data-doc]:checked').map(function (c) { return c.dataset.doc; }));
  });
  function open() {
    var t = location.hash.length > 1 && document.getElementById(location.hash.slice(1));
    if (!t) return;
    if (t.tagName === 'DETAILS') t.open = true;
    t.scrollIntoView();
  }
  window.addEventListener('hashchange', open);
  document.addEventListener('click', function (e) { var a = e.target.closest('a[href^="#"]'); if (a && a.hash === location.hash) open(); });

  /* 지역 센터 */
  var region = A.$('#region');
  region.innerHTML += A.regions().map(function (r) { return '<option>' + r + '</option>'; }).join('');
  region.value = A.store.get('region', '');
  function centers() { A.$('#center').innerHTML = A.centerItems(region.value); }
  region.addEventListener('change', function () { A.store.set('region', region.value); centers(); });
  centers();

  /* 어떤 제도를 먼저 볼지 */
  var f = A.$('#check'), out = A.$('#check-out');
  f.addEventListener('submit', function (e) {
    e.preventDefault();
    var v = new FormData(f), reg = v.get('reg'), low = v.get('low'), need = v.get('need'), r = [];
    if (!reg || !low || !need) { out.innerHTML = '<p>세 질문에 모두 답해 주세요.</p>'; return; }
    function add(id, why) { r.push('<li><strong><a href="#' + id + '">' + A.find(D.schemes, id).name + '</a></strong><br>' + why + '</li>'); }
    if (reg === 'no') {
      out.innerHTML = '<p>이 페이지에 있는 네 제도는 장애인 등록이나 상이등급이 필요합니다. 등록 방법은 주민센터에 물어보고, 기기 상담은 <a href="#centers">보조기기센터</a>에서 받을 수 있는지 확인해 보세요. 휴대폰에 들어 있는 화면낭독, 글자 확대, 실시간 자막 기능은 등록과 관계없이 쓸 수 있습니다.</p>';
      return;
    }
    if (reg === 'yes' && low === 'yes') add('grant', '수급자나 차상위계층이면 품목에 따라 기기를 직접 받을 수 있습니다. 필요한 품목이 장애 유형에 맞는지 확인하세요.');
    if (need !== 'move') add('ict', low === 'yes' ? '제품 가격의 10%를 냅니다. 접수 기간이 정해져 있습니다.' : '제품 가격의 20%를 냅니다. 접수 기간이 정해져 있습니다.');
    if (reg === 'yes' && (need === 'hear' || need === 'move')) add('nhis', need === 'hear' ? '보청기를 살 때 확인하세요.' : '전동휠체어는 사기 전에 사전승인을 받아야 합니다.');
    if (need === 'see' || need === 'hear') add('tv', '방송을 보기 어려울 때 확인하세요. 시각·청각장애인이 대상입니다.');
    if (low === 'unknown') r.push('<li>수급자나 차상위계층에 해당하는지는 주민센터에서 확인할 수 있습니다. 해당하면 교부사업도 신청할 수 있습니다.</li>');
    out.innerHTML = r.length ? '<h3>먼저 확인할 제도</h3><ul class="gap-top">' + r.join('') + '</ul><p class="small gap-top">받을 수 있다는 뜻은 아닙니다. 실제 대상인지는 신청을 받는 기관이 정합니다.</p>' : '<p>국가유공자는 보훈 제도에서 따로 지원하는 보조기기가 있을 수 있습니다. 가까운 보훈지청에 문의해 보세요.</p>';
  });

  /* 본인부담금 */
  var price = A.$('#price'), lowBox = A.$('#low'), sum = A.$('#sum');
  function won(n) { return Math.round(n).toLocaleString('ko-KR') + '원'; }
  function calc() {
    var p = Number(price.value.replace(/[^0-9]/g, ''));
    if (price.value) price.value = p ? p.toLocaleString('ko-KR') : '';
    if (!p) { sum.innerHTML = '<p class="small">가격을 쓰면 계산합니다.</p>'; return; }
    var mine = p * (lowBox.checked ? .1 : .2);
    sum.innerHTML = '<p class="sum">' + won(mine) + '</p><p>지원받는 돈은 ' + won(p - mine) + '입니다.</p>';
  }
  price.addEventListener('input', calc); lowBox.addEventListener('change', calc); calc();
  open();
})();
