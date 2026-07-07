const esbuild = require('esbuild');
const fs = require('fs');

async function build() {
  // 1. Bundle code.ts to code.js (Figma plugin main thread)
  await esbuild.build({
    entryPoints: ['code.ts'],
    bundle: true,
    outfile: 'code.js',
    target: 'es6',
  });

  // 2. Compile ui.ts to ui.js
  await esbuild.build({
    entryPoints: ['ui.ts'],
    bundle: true,
    outfile: 'ui.js',
    target: 'es6',
  });

  // 3. Inline everything into a final ui-build.html
  const html = fs.readFileSync('ui.html', 'utf8');
  const css = fs.readFileSync('styles.css', 'utf8');
  const js = fs.readFileSync('ui.js', 'utf8');

  let finalHtml = html.replace('<link rel="stylesheet" href="styles.css">', `<style>\n${css}\n</style>`);
  finalHtml = finalHtml.replace('<script src="ui.js"></script>', `<script>\n${js}\n</script>`);

  fs.writeFileSync('ui-build.html', finalHtml);
  console.log("Build successful! code.js and ui-build.html generated.");
}

build().catch(err => {
  console.error(err);
  process.exit(1);
});
