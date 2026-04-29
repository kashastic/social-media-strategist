const { execFileSync } = require('child_process');
const fs = require('fs');
const vm = require('vm');

execFileSync(process.execPath, ['--check', 'server.js'], { stdio: 'inherit' });

const html = fs.readFileSync('public/index.html', 'utf8');
const scriptMatch = html.match(/<script>([\s\S]*)<\/script>/);

if (!scriptMatch) {
  throw new Error('No inline browser script found in public/index.html');
}

new vm.Script(scriptMatch[1]);
console.log('Static checks passed.');
