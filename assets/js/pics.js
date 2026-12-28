/* 기기 그림. 모두 48x48 칸에 직접 그린 선 그림입니다. */
window.PICS = (function () {
  var P = {
    'area-see': '<path d="M3 24C12 9 36 9 45 24c-9 15-33 15-42 0z"/><circle cx="24" cy="24" r="7"/>',
    'area-hear': '<g transform="translate(-9 0)"><path d="M12 20C12 11 17 5 25 5s14 6 14 13c0 10-10 12-11 19-1 7-10 8-12 1"/><path d="M20 21c0-8 11-8 11-1 0 5-6 5-6 11"/></g>',
    'area-speak': '<g transform="translate(-2 0)"><path d="M5 7h38v25H23L12 42V32H5z"/><path d="M14 16h20M14 23h12"/></g>',
    'area-hand': '<g transform="translate(-6 0)"><path d="M17 27V9c0-5 7-5 7 0v13"/><path d="M24 19c0-4 6-4 6 0v4c0-4 6-4 6 0v3c0-4 6-3 6 1v7c0 6-4 10-10 10h-5c-5 0-7-2-10-7l-7-11c-2-4 3-7 6-3l4 4"/></g>',
    'area-move': '<g transform="translate(-6 0)"><circle cx="20" cy="7" r="3.500"/><path d="M20 14v13h11l6 12h4M20 19h10"/><path d="M14 22a11 11 0 1015 15"/></g>',
    'braille-display': '<path d="M4 14h40v20H4z"/><path d="M4 26h40" /><g class="f"><circle cx="11" cy="31" r="1.4"/><circle cx="17" cy="31" r="1.4"/><circle cx="23" cy="31" r="1.4"/><circle cx="29" cy="31" r="1.4"/><circle cx="37" cy="31" r="1.4"/></g><path d="M10 20h5M19 20h5M28 20h5"/>',
    'screen-reader': '<rect x="7" y="4" width="20" height="40" rx="3"/><path d="M12 13h10M12 20h10M12 27h6"/><path d="M33 17c3 4 3 10 0 14M39 12c5 7 5 17 0 24"/>',
    'magnifier': '<path d="M4 5h40v26H4z"/><path d="M12 12h10c0 6-3 10-10 13M31 10v16M31 17h6"/><path d="M24 31v5M9 43h30M24 36l-8 7M24 36l8 7"/>',
    'ocr': '<path d="M5 13V5h8M35 5h8v8M43 35v8h-8M13 43H5v-8"/><path d="M14 16h20M24 16v17"/><path d="M5 25h6M37 25h6"/>',
    'guide-remote': '<rect x="6" y="16" width="15" height="28" rx="5"/><circle class="f" cx="13.500" cy="25" r="3"/><path d="M26 22c4-4 10-4 14 0M23 15c6-6 14-6 20 0"/><path d="M33 29v15M27 44h12"/>',
    'daisy': '<path d="M24 12C19 7 11 7 5 9v29c6-2 14-2 19 3 5-5 13-5 19-3V9c-6-2-14-2-19 3z"/><path class="f" d="M20 20l10 6-10 6z"/>',
    'hearing-aid': '<path d="M15 20c0-8 5-13 12-13s13 5 13 12c0 9-9 11-10 18-1 6-9 7-11 1"/><path d="M23 21c0-6 9-6 9 0 0 4-5 4-5 9"/><path d="M9 12c-5 6-5 17 1 23" stroke-width="6"/><path d="M9 12c3-7 9-9 14-9"/>',
    'signal-device': '<path d="M14 33V22a10 10 0 0120 0v11"/><path d="M8 33h32v9H8z"/><path d="M24 3v5M7 9l4 4M41 9l-4 4M3 24h5M40 24h5"/>',
    'vibration-watch': '<circle cx="24" cy="24" r="11"/><path d="M24 17v7l5 3"/><path d="M18 14l2-10h8l2 10M18 34l2 10h8l2-10"/><path d="M6 17c-3 4-3 10 0 14M42 17c3 4 3 10 0 14"/>',
    'live-caption': '<path d="M5 7h38v26H22l-9 9v-9H5z"/><path d="M12 16h13M30 16h6M12 24h6M23 24h13"/>',
    'video-relay': '<rect x="4" y="7" width="40" height="28" rx="2"/><circle cx="17" cy="17" r="4"/><path d="M9 30c1-6 15-6 16 0"/><path d="M31 27V15M35 27V13M39 27V17M31 27c0 4 8 4 8 0"/><path d="M16 42h16"/>',
    'custom-tv': '<path d="M4 7h40v28H4z"/><path d="M10 29h18M33 29h5"/><path d="M16 43h16M24 35v8"/><circle cx="33" cy="16" r="4"/>',
    'aac': '<rect x="4" y="6" width="28" height="36" rx="3"/><path d="M4 18h28M4 30h28M18 6v36"/><path d="M37 17c3 4 3 10 0 14M42 13c4 6 4 16 0 22"/>',
    'eye-mouse': '<path d="M3 21C12 8 32 8 41 21c-9 13-29 13-38 0z"/><circle cx="22" cy="21" r="6"/><path class="f" d="M32 28l13 6-6 2-2 6z"/>',
    'head-mouse': '<circle cx="21" cy="22" r="12"/><path d="M9 20h24M14 20v5h6v-5M23 20v5h6v-5"/><path d="M13 44c1-6 15-6 16 0"/><path d="M38 12c5 6 5 14 0 20M38 32l1-5M38 32l5-1"/>',
    'switch': '<path d="M6 34h36v9H6z"/><path d="M12 34c0-14 24-14 24 0"/><path d="M24 4v12M19 11l5 6 5-6"/>',
    'env-control': '<path d="M24 4L4 20v23h40V20z"/><path d="M24 34v-3c-6-4-5-13 0-13s6 9 0 13M20 38h8"/>',
    'power-wheelchair': '<circle cx="19" cy="34" r="9"/><circle cx="38" cy="39" r="4"/><path d="M12 7v18h20l6 10M12 18h18v-6M30 12h5"/><circle class="f" cx="19" cy="34" r="2"/>',
    'fall-alert': '<circle cx="11" cy="31" r="4"/><path d="M4 42h40M16 34l12 2 8-6M24 35l-4-9 7-3"/><path d="M34 5v9M34 19v.5M25 22L34 3l9 19"/>'
  };
  return function (id) {
    return '<svg viewBox="0 0 48 48" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"><style>.f{fill:currentColor;stroke:none}</style>' + (P[id] || '') + '</svg>';
  };
})();
