(function () {
  var A = window.App, D = A.D;

  function status(s) {
    if (!s.window) return '';
    var t = new Date(), a = new Date(s.window[0] + 'T00:00:00+09:00'), b = new Date(s.window[1] + 'T23:59:59+09:00');
    return '<span class="status">' + (t < a ? '접수 전' : t > b ? D.dataYear + '년 접수 끝남' : '접수 중') + '</span> ';
  }
  A.$('#list').innerHTML = D.schemes.map(function (s, i) {
    return '<section class="part' + (i % 2 ? ' gray' : '') + ' scheme" id="' + s.id + '"><div class="wrap"><h2>' + s.name + '</h2><p class="small">' + s.org + '</p><dl>' +
      '<div><dt>대상</dt><dd>' + s.who + '</dd></div><div><dt>지원 내용</dt><dd>' + s.amount + '</dd></div>' +
      '<div><dt>시기</dt><dd>' + status(s) + s.period + '</dd></div>' +
      '<div><dt>신청 순서</dt><dd><ol class="numbered">' + s.how.map(function (h) { return '<li>' + h + '</li>'; }).join('') + '</ol></dd></div>' +
      '<div><dt>준비할 것</dt><dd>' + s.docs.map(function (d, k) {
        var id = s.id + k; return '<label class="pick"><input type="checkbox" data-doc="' + id + '"><span>' + d + '</span></label>';
      }).join('') + '</dd></div><div><dt>알아 둘 점</dt><dd>' + s.note + '</dd></div>' +
      '<div><dt>해당 기기</dt><dd>' + D.devices.filter(function (d) { return d.support.some(function (x) { return x[0] === s.id; }); }).map(function (d) { return '<a href="device.html#' + d.id + '">' + d.name + '</a>'; }).join(', ') + '</dd></div></dl>' +
      '<p class="btns gap-top">' + (s.phone ? '<a class="btn solid" href="tel:' + s.phone[0] + '">' + s.phone[1] + ' ' + s.phone[0] + '</a>' : '') + (s.link ? '<a class="btn" href="' + s.link[0] + '" target="_blank" rel="noopener">' + s.link[1] + '<span class="sr"> (새 창)</span></a>' : '') + '</p></div></section>';
  }).join('');
  var done = A.store.get('docs', []);
  A.$$('[data-doc]').forEach(function (c) { c.checked = done.indexOf(c.dataset.doc) >= 0; });
  document.addEventListener('change', function (e) {
    if (e.target.matches('[data-doc]')) A.store.set('docs', A.$$('[data-doc]:checked').map(function (c) { return c.dataset.doc; }));
  });
  if (location.hash.length > 1) { var t = document.getElementById(location.hash.slice(1)); if (t) t.scrollIntoView(); }

  /* 어떤 제도를 먼저 볼지 */
  var f = A.$('#check'), out = A.$('#check-out');
  f.addEventListener('submit', function (e) {
    e.preventDefault();
    var v = new FormData(f), reg = v.get('reg'), low = v.get('low'), need = v.get('need'), r = [];
    if (!reg || !low || !need) { out.innerHTML = '<p>세 질문에 모두 답해 주세요.</p>'; return; }
    function add(id, why) { r.push('<li><strong><a href="#' + id + '">' + A.name(D.schemes, id) + '</a></strong><br>' + why + '</li>'); }
    if (reg === 'no') {
      out.innerHTML = '<p>이 쪽에 있는 네 제도는 장애인 등록이나 상이등급이 필요합니다. 등록 방법은 주민센터에 물어보고, 기기 상담은 <a href="centers.html">보조기기센터</a>에서 받을 수 있는지 확인해 보세요. 휴대폰에 들어 있는 화면낭독, 글자 확대, 실시간 자막 기능은 등록과 관계없이 쓸 수 있습니다.</p>';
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
    if (!p) { sum.innerHTML = '<p>제품 가격을 쓰면 계산합니다.</p>'; return; }
    var mine = p * (lowBox.checked ? .1 : .2);
    sum.innerHTML = '<p>내가 낼 돈</p><p class="sum">' + won(mine) + '</p><p>지원받는 돈 ' + won(p - mine) + '</p>';
  }
  price.addEventListener('input', calc); lowBox.addEventListener('change', calc); calc();
})();
