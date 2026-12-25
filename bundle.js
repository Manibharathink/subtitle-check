// Build a self-contained, redistributable HTML file with the MIT notice.
'use strict';
const fs = require('node:fs');
const path = require('node:path');

function bundle() {
  const read = file => fs.readFileSync(path.join(__dirname, file), 'utf8');
  let html = read('index.html');
  for (const name of ['checker.js', 'editor.js']) {
    const tag = '<script src="' + name + '"></script>';
    if (!html.includes(tag)) throw new Error('Missing script tag for ' + name);
    html = html.replace(tag, () => '<script>\n' + read(name) + '\n</script>');
  }
  return html.replace('<!doctype html>', () => '<!doctype html>\n<!--\n' + read('LICENSE') + '-->');
}

if (require.main === module) {
  fs.writeFileSync(path.join(__dirname, 'Subtitle-Check.html'), bundle());
}
module.exports = { bundle };
