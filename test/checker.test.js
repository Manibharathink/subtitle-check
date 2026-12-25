'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const { join } = require('node:path');
const { spawnSync } = require('node:child_process');
const { check, length } = require('../checker.js');
const demo = name => fs.readFileSync(join(__dirname, '../examples/', name + '.srt'), 'utf8');
const clip = (start, end, text = 'OK', n = 1) => n + '\n00:00:' + start + ',000 --> 00:00:' + end + ',000\n' + text;
const codes = (source, settings) => check(source, settings).findings.map(f => f.code);

test('clean example passes', () => assert.deepEqual(codes(demo('clean')), []));
test('review example has all three expected locations', () => {
  assert.deepEqual(check(demo('review')).findings.map(f => [f.line, f.code]),
    [[6, 'OVERLAP'], [10, 'SPEED'], [16, 'WIDTH']]);
});
test('Tamil vowel signs and combined emoji stay together', () => {
  assert.equal(length('கி'), 1);
  assert.equal(length('👩🏽‍💻'), 1);
  assert.equal(length('<i>கீ</i>'), 1);
});
test('Windows line endings and a BOM work', () => assert.deepEqual(codes('\uFEFF' + demo('clean').replaceAll('\n','\r\n')), []));
test('end must follow start', () => assert.deepEqual(codes(clip('03','01')), ['DURATION']));
test('invalid time fails', () => assert.deepEqual(codes(clip('60','01')), ['FORMAT']));
test('empty input fails', () => assert.deepEqual(codes('  \r\n'), ['EMPTY']));
test('empty caption fails', () => assert.deepEqual(codes(clip('00','01','')), ['TEXT']));
test('nested timing overlaps are detected', () => {
  const list = [clip('00','12'), clip('01','03','OK',2), clip('05','09','OK',3)];
  assert.deepEqual(check(list.join('\n\n')).findings.map(f => [f.code, f.value]), [['OVERLAP',1],['OVERLAP',1]]);
});
test('unsorted non-overlapping blocks', () => assert.deepEqual(codes(clip('04','06')+'\n\n'+clip('00','02','OK',2)),['ORDER']));
test('checks number, lines, width and speed', () => {
  assert.deepEqual(codes(clip('00','01','ABC\nEF\nGH',3),{width:2,speed:5}), ['NUMBER','LINES','SPEED','WIDTH']);
});
test('missing blank line', () => assert.deepEqual(codes(clip('00','01')+'\n'+clip('01','02','A',2)), ['SEPARATOR']));
test('report excludes caption strings', () => assert.ok(!JSON.stringify(check(demo('review'))).includes('timeline')));
test('invalid settings fail', () => assert.throws(() => check('', {speed:0})));
test('CLI errors, success and usage are distinct', () => {
  for (const [name, status] of [['review',1], ['clean',0], ['missing',2]]) {
    const result = spawnSync(process.execPath, [join(__dirname,'../cli.js'),join(__dirname,'../examples',name+'.srt')]);
    assert.equal(result.status, status);
  }
});
