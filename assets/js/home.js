(function () {
  var A = window.App;
  A.$('#areas').innerHTML = A.D.areas.map(function (a) {
    return '<li><a class="door" data-area="' + a.id + '" href="devices.html#' + a.id + '">' + PICS('area-' + a.id) + '<strong>' + a.name + '</strong><span>' + a.hint + '</span></a></li>';
  }).join('');
})();
