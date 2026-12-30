import ejs from 'ejs';
import fs from 'node:fs';
import path from 'node:path';

const staticDir = 'public'; // folder with your CSS and images
const data = {};            // variables your templates need

fs.rmSync('docs', { recursive: true, force: true });
fs.mkdirSync('docs', { recursive: true });

if (fs.existsSync(staticDir)) {
  fs.cpSync(staticDir, 'docs', { recursive: true });
}

const pages = fs.readdirSync('views').filter((f) => f.endsWith('.ejs'));

for (const file of pages) {
  const html = await ejs.renderFile(path.join('views', file), data);
  fs.writeFileSync(path.join('docs', file.replace('.ejs', '.html')), html);
}

console.log('Build complete');