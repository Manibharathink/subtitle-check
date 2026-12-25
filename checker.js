// A dependency-free SubRip checker for the browser and Node.js.
(function (root) {
  'use strict';
  const segmenter = new Intl.Segmenter('ta', { granularity: 'grapheme' });
  function length(text) {
    const visible = text.replace(/<\/?(?:b|u|i|font)(?:\s+[^>]*)?>/gi, '').trim();
    let count = 0;
    for (const segment of segmenter.segment(visible)) count++;
    return count;
  }

  function millis(stamp) {
    const m = /^(\d{2,}):([0-5]\d):([0-5]\d)[,.](\d{3})$/.exec(stamp);
    if (!m) return NaN;
    const ms = ((Number(m[1]) * 60 + Number(m[2])) * 60 + Number(m[3])) * 1000 + Number(m[4]);
    return Number.isSafeInteger(ms) ? ms : NaN;
  }

  function check(source, { width = 42, speed = 18 } = {}) {
    if (![width, speed].every(v => Number.isInteger(v) && v > 0)) throw Error('Use positive whole numbers for width and speed.');
    const lines = source.replace(/^\uFEFF/, '').split(/\r\n?|\n/);
    const blocks = [];
    for (let i = 0; i < lines.length;) {
      if (!lines[i].trim()) { i++; continue; }
      const start = i;
      while (i < lines.length && lines[i].trim()) i++;
      blocks.push({ line: start + 1, rows: lines.slice(start, i) });
    }
    const findings = [];
    const timed = [];
    let previousStart = -1;
    if (!blocks.length) findings.push({ line: 1, cue: 0, time: '', code: 'EMPTY', level: 'error' });
    blocks.forEach(({ line, rows }, index) => {
      const cue = index + 1;
      const numbered = /^\d+$/.test(rows[0].trim());
      const prefix = numbered ? 1 : 0;
      const timing = (rows[prefix] || '').trim().split(/\s*-->\s*/);
      const start = millis(timing[0]), end = millis(timing[1]);
      const time = Number.isFinite(start) ? timing[0] : '';
      function flag(code, level = 'error', value = null, location = line + prefix) {
        findings.push({ line: location, cue, time, code, level, value });
      }
      if (!numbered || Number(rows[0]) !== cue) flag('NUMBER', 'warning', cue, line);
      if (timing.length !== 2 || !Number.isFinite(start) || !Number.isFinite(end)) {
        flag('FORMAT', 'error', null, line + Math.min(prefix, rows.length - 1));
        return;
      }
      if (start >= end) flag('DURATION');
      else timed.push({ start, end, cue, flag });
      if (start < previousStart) flag('ORDER');
      previousStart = start;

      const caption = rows.slice(prefix + 1);
      if (caption.some(row => /^\s*\d+:\d+:\d+[,.]\d+\s*-->/.test(row))) {
        flag('SEPARATOR');
        return;
      }
      const widths = caption.map(length);
      const size = widths.reduce((a, b) => a + b, 0);
      if (size === 0) flag('TEXT');
      if (caption.length > 2) flag('LINES', 'warning', caption.length);
      widths.forEach((n, j) => {
        if (n > width) flag('WIDTH', 'warning', n, line + prefix + 1 + j);
      });
      const rate = size * 1000 / (end - start);
      if (end > start && rate > speed) flag('SPEED', 'warning', Math.ceil(rate * 10) / 10);
    });

    // For a nested overlap, retain the earlier cue with the furthest end.
    let active;
    for (const item of timed.sort((a, b) => a.start - b.start)) {
      if (active && item.start < active.end) item.flag('OVERLAP', 'error', active.cue);
      if (!active || item.end > active.end) active = item;
    }
    findings.sort((a, b) => a.line - b.line);
    const errors = findings.filter(i => i.level === 'error').length;
    return { blocks: blocks.length, errors, warnings: findings.length - errors, width, speed, findings };
  }
  if (typeof module !== 'undefined' && module.exports) module.exports = { check, length };
  else root.SubtitleCheck = { check, length };
})(globalThis);
