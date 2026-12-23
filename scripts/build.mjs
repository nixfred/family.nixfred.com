import { readFileSync, writeFileSync, mkdirSync, copyFileSync, readdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
import assert from 'node:assert/strict';

// The first release in versions.html is the only source of the deployed header number.
const history = readFileSync('versions.html', 'utf8');
const releases = [...history.matchAll(/<article class="release" id="(v\d+\.\d+\.\d+)">([\s\S]*?)<\/article>/g)];
assert.ok(releases.length && releases.length === history.match(/class="release"/g).length, 'Missing or invalid release');
for (const [i, [, version, body]] of releases.entries()) {
  assert.ok(body.includes('<strong>' + version + '</strong>') && body.includes('<h2>') && body.includes('<time datetime='), 'Incomplete entry for ' + version);
  if (i) assert.ok(releases[i-1][1].localeCompare(version, 'en', {numeric:true}) > 0, 'Place newer versions first');
}
const version = releases[0][1];
const icons = {
  'favicon.ico': '7edc425b72f52e0864997d826d2e38d49688c77e8e14cb282cce3642bb3960e3',
  'favicon-32.png': '0b0cef3f6643bb9dfd953d5cfb3cf73d29aaf277b84f09519b99877f4d6db318',
  'nixfred-favicon.svg': 'fbe232de948ee25b5c1b3701bb6779e608578b1db8b2d7102cc4b050439f67b0',
  'apple-touch-icon.png': '326e2ed4e379b62193987f19d98d35d333d4ef21b578de847b74bd077a5356d2'
};
const assets = ['styles.css', 'app.js', 'ratings.js', 'share.js', 'og-share.png', ...Object.keys(icons)];
const pages = ['index.html', 'versions.html', 'ella.html'];
const allowed = [...pages, ...assets];
// Use the same public URL in the HTML and in the deployment check. A new
// script or stylesheet must never reuse a previous response from the edge.
const cacheKeys = new Map();
for (const file of assets.filter(f => /\.(css|js)$/.test(f))) {
  const hash = createHash('sha256').update(readFileSync(file)).digest('hex').slice(0, 12);
  cacheKeys.set(file, file + '?v=' + version.slice(1) + '-' + hash);
}
for (const [file, hash] of Object.entries(icons)) {
  assert.equal(createHash('sha256').update(readFileSync(file)).digest('hex'), hash, 'Changed NixNet icon ' + file);
}
mkdirSync('dist', {recursive: true});
for (const file of readdirSync('dist')) assert.ok(allowed.includes(file), 'Unexpected public file ' + file);
for (const file of assets) copyFileSync(file, 'dist/' + file);
for (const page of pages) {
  const current = readFileSync(page, 'utf8');
  const href = page === 'versions.html' ? '#' + version : 'versions.html';
  const link = '<a class="version-link" href="' + href + '" aria-label="Version history, ' + version + '"><span>' + version + '</span><small>Version history</small></a>';
  const html = current.replace(/<a class="version-link"[^>]*>.*?<\/a>/, link)
    .replace(/(href|src)="([\w.-]+\.(?:js|css))(?:\?v=[^"]+)?"/g, (tag, attr, file) => {
      assert.ok(cacheKeys.has(file), 'Unexpected asset ' + file);
      return attr + '="' + cacheKeys.get(file) + '"';
    });
  const header = html.match(/<header\b[^>]*>([\s\S]*?)<\/header>/)?.[1];
  assert.ok(header?.includes(link) && html.match(/class="version-link"/g).length === 1, 'Missing version in ' + page);
  assert.ok(header.includes('<img src="nixfred-favicon.svg"'), 'Missing visible NixNet icon in ' + page);
  const links = html.split('</head>')[0].match(/<link\b[^>]*>/g) || [];
  for (const icon of Object.keys(icons)) {
    const rel = icon.startsWith('apple') ? 'apple-touch-icon' : 'icon';
    assert.ok(links.some(tag => tag.includes('rel="' + rel + '"') && tag.includes('href="' + icon + '"')), 'Missing ' + icon + ' in ' + page);
  }
  assert.ok(html.includes('src="' + cacheKeys.get('share.js') + '"'), 'Missing share sheet in ' + page);
  writeFileSync('dist/' + page, html);
  if (process.argv.includes('--sync') && current !== html) writeFileSync(page, html);
}
console.log('Built ' + version + ' with ' + releases.length + ' releases. Checked all ' + pages.length + ' headers and NixNet icon sets.');
