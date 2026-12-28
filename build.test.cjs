'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');
const { page, webCatalog } = require('./build.cjs');
const { artFactory } = require('./render.js');
const assets = require('./assets.json');

test('the hosted and standalone editions have identical artwork', () => {
  const files = new Map();
  const catalog = webCatalog((url, bytes) => files.set(url, bytes));
  assert.equal(catalog.length, assets.length);
  for (const [i, asset] of catalog.entries()) {
    if (asset.url.startsWith('data:')) {
      assert.ok(asset.url === assets[i].url);
      continue;
    }
    assert.match(asset.url, /^art\/[a-f0-9]{20}\.(png|webp)$/);
    const original = Buffer.from(assets[i].url.split(',')[1], 'base64');
    assert.ok(original.equals(files.get(asset.url)), asset.id);
  }
  assert.ok(files.size > 500);
});

test('preset thumbnails, defaults and original examples need no external artwork', () => {
  const { initial, presets, examples, card } = artFactory(webCatalog(() => {}));
  for (const state of [initial, ...presets.map(p => ({ ...initial, ...p.data })), ...examples]) {
    assert.ok(!card(state).includes('xlink:href="art/'));
  }
});

test('the web page links its offline edition and the portable file needs no host', () => {
  const portable = page(assets);
  const hosted = page(webCatalog(() => {}), true);
  assert.ok(hosted.includes('href="CHUNITHM-Badge-Studio.html" download'));
  assert.ok(hosted.includes("img-src 'self' data: blob:"));
  assert.ok(portable.includes('img-src data: blob:'));
  assert.ok(!portable.includes('"url":"art/'));
  assert.ok(hosted.length < portable.length / 4);
  for (const html of [portable, hosted]) {
    assert.ok(!/\/\*(?:STYLE|ENGINE|UI|SONGS|ART)\*\//.test(html));
    assert.equal((html.match(/<\/script>/g) || []).length, 3);
  }
});
