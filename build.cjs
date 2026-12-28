'use strict';

const fs = require('node:fs');
const path = require('node:path');
const { createHash } = require('node:crypto');
const { artFactory } = require('./render.js');
const assets = require('./assets.json');
const songs = require('./songs.json');

const read = file => fs.readFileSync(path.join(__dirname, file), 'utf8');
const inline = value => JSON.stringify(value).replaceAll('<', '\\u003c');

function page(catalog, hosted = false) {
  let template = read('template.html');
  if (hosted) {
    template = template
      .replace('img-src data:', "img-src 'self' data:")
      .replace('<!--WEB_LINKS-->', '<span class="web-links"><a href="CHUNITHM-Badge-Studio.html" download>Download offline</a><a href="https://github.com/yinuoenochwang/chunithm-profile-generator">GitHub</a></span>');
  }
  return template
    .replace('/*STYLE*/', () => read('style.css'))
    .replace('/*ENGINE*/', () => read('render.js'))
    .replace('/*UI*/', () => read('editor.js'))
    .replace('/*SONGS*/', () => inline(songs))
    .replace('/*ART*/', () => inline(catalog));
}

function webCatalog(writeImage) {
  // Preset thumbnails are self-contained SVG images. Include their artwork
  // and every small component used by the renderer in the first response.
  const { initial, presets, examples } = artFactory(assets);
  const pinned = new Set([initial, ...examples, ...presets.map(p => p.data)].flatMap(Object.values));
  return assets.map(asset => {
    if (asset.type === 'component' || pinned.has(asset.id)) return asset;
    const [, ext, payload] = asset.url.match(/^data:image\/(png|webp);base64,(.+)$/);
    const bytes = Buffer.from(payload, 'base64');
    const hash = createHash('sha256').update(bytes).digest('hex').slice(0, 20);
    const url = 'art/' + hash + '.' + ext;
    writeImage(url, bytes);
    return { ...asset, url };
  });
}

function build(pages) {
  const offline = page(assets);
  fs.writeFileSync(path.join(__dirname, 'index.html'), offline);
  console.log('Offline build ·', assets.length, 'images ·', songs.length, 'songs');
  if (!pages) return;
  const site = path.join(__dirname, 'site');
  fs.mkdirSync(path.join(site, 'art'), { recursive: true });
  const catalog = webCatalog((url, bytes) => fs.writeFileSync(path.join(site, url), bytes));
  fs.writeFileSync(path.join(site, '.nojekyll'), '');
  fs.writeFileSync(path.join(site, 'CHUNITHM-Badge-Studio.html'), offline);
  const app = page(catalog, true);
  fs.writeFileSync(path.join(site, 'index.html'), app);
  console.log('Pages build ·', Buffer.byteLength(app), 'bytes before compression');
}

if (require.main === module) build(process.argv.includes('--pages'));
module.exports = { page, webCatalog };

