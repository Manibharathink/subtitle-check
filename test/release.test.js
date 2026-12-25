'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { bundle } = require('../bundle.js');
const read = file => fs.readFileSync(path.join(__dirname, '..', file), 'utf8').replaceAll('\r\n', '\n');

test('portable HTML contains the checker, editor and license', () => {
  const html = bundle().replaceAll('\r\n', '\n');
  for (const file of ['checker.js', 'editor.js', 'LICENSE']) {
    assert.ok(html.includes(read(file)), file);
  }
  assert.doesNotMatch(html, /<script\s+[^>]*src\s*=/i);
});

test('the built-in example matches the review fixture', () => {
  const script = read('editor.js');
  const match = script.match(/const sample = `([\s\S]*?)`;/);
  assert.ok(match);
  assert.equal(match[1], read('examples/review.srt'));
});
