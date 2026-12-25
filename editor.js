'use strict';
const sample = `1
00:00:00,000 --> 00:00:03,500
வணக்கம்! இன்று ஒரு புதிய கதை.

2
00:00:03,200 --> 00:00:06,000
The lights come on.

3
00:00:06,100 --> 00:00:07,100
அடுத்த காட்சி எங்கே தொடங்குகிறது?
Let's find out.

4
00:00:08,000 --> 00:00:12,500
One last look at the timeline before we export.
`;
const el = id => document.getElementById(id);
const source = el('source');
let ta = false;
let changed = false;
let timer;
const tr = (en, tamil) => ta ? tamil : en;
const messages = v => ({
  TEXT: tr('Missing caption text', 'வசனத்தைச் சேர்க்கவும்'),
  FORMAT: tr('Check the timestamp format', 'நேரத்தின் வடிவத்தைச் சரிபார்க்கவும்'),
  DURATION: tr('End time must be later than start', 'முடிவு நேரம் தொடக்கத்திற்குப் பின் வர வேண்டும்'),
  ORDER: tr('Caption is out of order', 'நேர வரிசை தவறாக உள்ளது'),
  LINES: tr(v + ' lines in one caption', 'ஒரே வசனத்தில் ' + v + ' வரிகள்'),
  NUMBER: tr('Expected caption number ' + v, 'வசன எண் ' + v + ' என இருக்க வேண்டும்'),
  OVERLAP: tr('Overlaps caption ' + v, 'வசனம் ' + v + ' முடியும் முன்பே தொடங்குகிறது'),
  WIDTH: tr('Long line · ' + v + ' characters', 'நீண்ட வரி · ' + v + ' எழுத்துகள்'),
  SEPARATOR: tr('Add a blank line between captions', 'வசனங்களுக்கு நடுவே ஒரு காலி வரி சேர்க்கவும்'),
  SPEED: tr('Fast reading · ' + v + ' characters/sec', 'அதிக வேகம் · நொடிக்கு ' + v + ' எழுத்துகள்'),
  EMPTY: tr('Open a file or paste subtitles', 'கோப்பைத் திறக்கவும் அல்லது வசனங்களை ஒட்டவும்')
});
function jump(n) {
  const lines = source.value.split('\n');
  let start = 0;
  for (let i = 0; i < n - 1; i++) start += lines[i].length + 1;
  source.focus();
  source.setSelectionRange(start, start + lines[n - 1].length);
  const mirror = source.cloneNode(false);
  mirror.removeAttribute('id');
  mirror.setAttribute('aria-hidden','true');
  mirror.style.cssText = 'position:absolute;visibility:hidden;left:0;top:0;min-height:0;height:0;overflow:hidden;width:' + source.clientWidth + 'px';
  document.body.appendChild(mirror);
  mirror.value = source.value.slice(0, start) + 'x';
  source.scrollTop = Math.max(0, mirror.scrollHeight - source.clientHeight * .55);
  mirror.remove();
}
function limit(id, fallback) {
  const field = el(id);
  return field.value && field.validity.valid ? Number(field.value) : fallback;
}
function review() {
  clearTimeout(timer);
  const data = SubtitleCheck.check(source.value, {width:limit('width',42),speed:limit('speed',18)});
  el('count').textContent = data.blocks;
  el('errors').textContent = data.errors;
  el('warnings').textContent = data.warnings;
  el('report').disabled = el('save').disabled = !data.blocks;
  const list = el('issues');
  list.replaceChildren();
  for (const item of data.findings.slice(0,200)) {
    const button = document.createElement('button');
    button.className = 'issue ' + item.level;
    const dot = document.createElement('span');
    dot.className = 'dot';
    const body = document.createElement('span');
    body.textContent = messages(item.value)[item.code];
    const details = document.createElement('small');
    const kind = item.level === 'warning' ? tr('Warning','கவனிக்க') : tr('Error','பிழை');
    details.textContent = item.cue ? [kind, tr('Line ','வரி ') + item.line, item.time].filter(Boolean).join(' · ') : 'SRT';
    body.append(details);
    button.append(dot,body);
    button.onclick = () => jump(item.line);
    list.append(button);
  }
  if (!data.findings.length || data.findings.length > 200) {
    const msg = document.createElement('p');
    msg.className = 'good';
    msg.textContent = data.findings.length ? tr('First 200 shown. Export JSON for all results.', 'முதல் 200 மட்டும். முழு விவரங்களுக்கு JSON சேமிக்கவும்.') :
      tr('No issues found with these settings.', 'இந்த அமைப்புகளில் பிழைகள் இல்லை.');
    list.append(msg);
  }
  return data;
}
function load(text,name) {
  if (changed && source.value && !confirm(tr('Replace your unsaved edits?', 'சேமிக்காத மாற்றங்களை நீக்கலாமா?'))) return;
  source.value = text;
  source.scrollTop = 0;
  el('name').textContent = name;
  el('notice').textContent = '';
  changed = false;
  review();
}
function refresh() {
  document.documentElement.lang = ta ? 'ta' : 'en';
  el('lang').textContent = ta ? 'English' : 'தமிழ்';
  document.querySelectorAll('[data-i]').forEach(n => n.textContent = tr(...n.dataset.i.split('|')));
  source.placeholder = messages().EMPTY;
  review();
}
function save(text, ext) {
  const link = document.createElement('a');
  const url = URL.createObjectURL(new Blob([text],{type:ext === 'srt' ? 'text/plain;charset=utf-8' : 'application/json'}));
  link.href = url;
  link.download = (el('name').textContent.replace(/\.srt$/i,'') || 'captions') + '-review.' + ext;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 10000);
}
el('save').onclick = () => { save(source.value.replaceAll('\n','\r\n'),'srt'); };
el('report').onclick = () => save(JSON.stringify(review(),null,2),'json');
el('open').onclick = () => el('file').click();
el('file').onchange = async () => {
  const file = el('file').files[0];
  if (!file) return;
  el('file').value = '';
  if (file.size > 2 * 1024 * 1024 || !/\.srt$/i.test(file.name)) {
    el('notice').textContent = tr('Choose a UTF-8 .srt file up to 2 MiB.', '2 MiB வரை உள்ள UTF-8 .srt கோப்பைத் தேர்வு செய்யவும்.');
    return;
  }
  try {
    load(new TextDecoder('utf-8', {fatal:true}).decode(await file.arrayBuffer()),file.name);
  } catch {
    el('notice').textContent = tr('Could not read this file. Save it as UTF-8 and retry.', 'கோப்பை UTF-8 வடிவில் சேமித்து மீண்டும் முயற்சிக்கவும்.');
  }
};
el('sample').onclick = () => load(sample,'sample.srt');
el('clear').onclick = () => { load('','untitled.srt'); source.focus(); };
el('lang').onclick = () => { ta = !ta; refresh(); };
source.oninput = () => {
  changed = true;
  clearTimeout(timer);
  el('issues').replaceChildren();
  el('save').disabled = el('report').disabled = !source.value.trim();
  timer = setTimeout(review,160);
};
for (const id of ['width','speed']) {
  el(id).oninput = review;
  el(id).onchange = () => { el(id).value = limit(id, id === 'width' ? 42 : 18); review(); };
}
load(sample, 'sample.srt');
refresh();
