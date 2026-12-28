/* 한글을 점자로 바꾸는 부분입니다.
   점 번호는 왼쪽 위에서 아래로 1·2·3, 오른쪽 위에서 아래로 4·5·6입니다.
   한국 점자 규정의 약자와 약어를 쓰고, 한글·숫자·기본 문장부호만 다룹니다. */
(function () {
  var CHO = ['4', '6-4', '14', '24', '6-24', '5', '15', '45', '6-45', '6', '6-6', '', '46', '6-46', '56', '124', '125', '145', '245'];
  var JUNG = ['126', '1235', '345', '345-1235', '234', '1345', '156', '34', '136', '1236', '1236-1235', '13456', '346', '134', '1234', '1234-1235', '134-1235', '146', '246', '2456', '135'];
  var JONG = ['', '1', '1-1', '1-3', '25', '25-13', '25-356', '35', '2', '2-1', '2-26', '2-12', '2-3', '2-236', '2-256', '2-356', '26', '12', '12-3', '3', '34', '2356', '13', '23', '235', '236', '256', '356'];
  var CHO_NAME = 'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ';
  var JUNG_NAME = 'ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ';

  // 모음과 받침을 한 칸으로 줄이는 약자. 값은 [점, 약자에 들어 있는 받침]
  var RIME = {
    'ㅓ': { 1: '1456', 4: '23456', 8: '2345' },
    'ㅕ': { 4: '16', 8: '1256', 21: '12456' },
    'ㅗ': { 1: '1346', 4: '12356', 21: '123456' },
    'ㅜ': { 4: '1245', 8: '12346' },
    'ㅡ': { 4: '1356', 8: '2346' },
    'ㅣ': { 4: '12345' }
  };
  // 겹받침을 앞 받침과 나머지로 나눈 표
  var SPLIT = { 2: [1, '1'], 3: [1, '3'], 5: [4, '13'], 6: [4, '356'], 9: [8, '1'], 10: [8, '26'], 11: [8, '12'], 12: [8, '3'], 13: [8, '236'], 14: [8, '256'], 15: [8, '356'] };
  var WORDS = { '그래서': '1-234', '그러나': '1-14', '그러면': '1-25', '그러므로': '1-26', '그런데': '1-1345', '그리고': '1-136', '그리하여': '1-156' };
  var DIGIT = { 1: '1', 2: '12', 3: '14', 4: '145', 5: '15', 6: '124', 7: '1245', 8: '125', 9: '24', 0: '245' };
  var MARK = { '.': '256', ',': '5', '?': '236', '!': '235', '-': '36', '~': '36-36' };

  function split(ch) {
    var c = ch.charCodeAt(0) - 0xAC00;
    if (c < 0 || c > 11171) return null;
    return { l: Math.floor(c / 588), v: Math.floor(c % 588 / 28), t: c % 28 };
  }

  function rime(s) {
    var name = JUNG_NAME[s.v], table = RIME[name], t = s.t, rest = '';
    if (!t) return null;
    if (SPLIT[t]) { rest = SPLIT[t][1]; t = SPLIT[t][0]; }
    // 성·썽·정·쩡·청은 '영' 약자를 빌려 쓴다. 셩·졍 등은 풀어 쓴다.
    var hiss = 'ㅅㅆㅈㅉㅊ'.indexOf(CHO_NAME[s.l]) >= 0;
    if (hiss && t === 21 && name === 'ㅓ') return '12456';
    if (hiss && t === 21 && name === 'ㅕ') return null;
    if (!table || !table[t]) return null;
    return table[t] + (rest ? '-' + rest : '');
  }

  function syllable(ch, prev, next) {
    var s = split(ch), out = [], l = CHO_NAME[s.l], v = JUNG_NAME[s.v];
    var p = prev && split(prev), n = next && split(next);
    if (ch === '것') return ['456', '234'];
    if (ch === '껏') return ['6', '456', '234'];
    // 모음끼리 이어져 잘못 읽힐 수 있는 자리에는 붙임표를 넣는다.
    if (p && !p.t && l === 'ㅇ') {
      if (v === 'ㅖ') out.push('36');
      if (v === 'ㅐ' && 'ㅑㅘㅜㅝ'.indexOf(JUNG_NAME[p.v]) >= 0) out.push('36');
    }
    if (v === 'ㅏ') {
      var tail = JONG[s.t];
      var nextVowel = !s.t && n && CHO_NAME[n.l] === 'ㅇ';
      if (l === 'ㄱ' || l === 'ㄲ') { if (l === 'ㄲ') out.push('6'); out.push('1246'); }
      else if (l === 'ㅅ' || l === 'ㅆ') { if (l === 'ㅆ') out.push('6'); out.push('123'); }
      else {
        if (CHO[s.l]) out.push(CHO[s.l]);
        if ('ㅇㄹㅊ'.indexOf(l) >= 0 || nextVowel || ch === '팠') out.push('126');
      }
      if (tail) out.push(tail);
      return out.join('-').split('-');
    }
    if (CHO[s.l]) out.push(CHO[s.l]);
    var short = rime(s);
    if (short) out.push(short);
    else { out.push(JUNG[s.v]); if (s.t) out.push(JONG[s.t]); }
    return out.join('-').split('-');
  }

  // 결과: [{src:'안', cells:['126','25']}, {space:true}, {src:'A', cells:null}]
  function convert(text) {
    var groups = [];
    text.split(/(\s+)/).forEach(function (word) {
      if (!word) return;
      if (/^\s+$/.test(word)) { if (groups.length) groups.push({ space: true }); return; }
      var i = 0;
      Object.keys(WORDS).some(function (w) {
        if (word.indexOf(w) === 0) { groups.push({ src: w, cells: WORDS[w].split('-') }); i = w.length; return true; }
        return false;
      });
      while (i < word.length) {
        var ch = word[i];
        if (split(ch)) { groups.push({ src: ch, cells: syllable(ch, word[i - 1], word[i + 1]) }); i++; continue; }
        if (/[0-9]/.test(ch)) {
          var run = word.slice(i).match(/^[0-9]+/)[0], nx = word[i + run.length], ns = nx && split(nx);
          var cells = ['3456'].concat(run.split('').map(function (d) { return DIGIT[d]; }));
          groups.push({ src: run, cells: cells });
          i += run.length;
          if (ns && ('ㄴㄷㅁㅋㅌㅍㅎ'.indexOf(CHO_NAME[ns.l]) >= 0 || nx === '운')) groups.push({ space: true, forced: true });
          continue;
        }
        groups.push({ src: ch, cells: MARK[ch] ? MARK[ch].split('-') : null });
        i++;
      }
    });
    return groups;
  }

  function toUnicode(groups) {
    return groups.map(function (g) {
      if (g.space) return '\u2800';
      if (!g.cells) return '';
      return g.cells.map(function (c) {
        var bits = 0;
        c.split('').forEach(function (d) { bits |= 1 << (d - 1); });
        return String.fromCharCode(0x2800 + bits);
      }).join('');
    }).join('');
  }

  var api = { convert: convert, toUnicode: toUnicode, CHO: CHO, JUNG: JUNG, CHO_NAME: CHO_NAME, JUNG_NAME: JUNG_NAME };
  if (typeof module !== 'undefined') module.exports = api; else window.Braille = api;
})();
