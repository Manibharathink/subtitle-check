// Run in the project directory to create a portable copy.
const fs = require('node:fs');
let html = fs.readFileSync('index.html','utf8');
for (const name of ['checker.js','editor.js']) {
  html = html.replace('<script src="' + name + '"></script>',
    () => '<script>\n' + fs.readFileSync(name,'utf8') + '\n</script>');
}
fs.writeFileSync('Subtitle-Check.html',html);
