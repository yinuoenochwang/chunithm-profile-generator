'use strict';

// Run with Node 18+ using `node render.test.cjs`. No browser or network needed.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { artFactory, tier } = require('./render.js');
const catalog = require('./assets.json');
const { initial, presets, keyed, card } = artFactory(catalog);
const render = (overrides, scale = 1, art = {}) =>
  card({ ...initial, ...overrides }, art, 'test', scale);
const images = svg => [...svg.matchAll(/<image\b[^>]*\bhref="([^"]+)"/g)].map(m => m[1]);
const textRuns = svg => [...svg.matchAll(/<text\b[^>]*>([^<]*)<\/text>/g)].map(m => m[1]);
const asset = type => catalog.find(a => a.type === type);

test('automatic rating tiers change at the exact hundredth', () => {
  const boundaries = [
    [0, 'Green'], [400, 'Orange'], [700, 'Red'], [1000, 'Purple'],
    [1200, 'Bronze'], [1325, 'Silver'], [1450, 'Gold'], [1525, 'Platinum'],
    [1600, 'Rainbow'], [1700, 'Kiwami']
  ];
  for (const [i, [cut, name]] of boundaries.entries()) {
    assert.equal(tier((cut / 100).toFixed(2)), name);
    if (i) assert.equal(tier((cut - 1) / 100), boundaries[i - 1][1]);
    const rating = String(cut / 100);
    assert.ok(render({ rating, ratingColor: 'Auto' }) === render({ rating, ratingColor: name }), name);
  }
  assert.notEqual(tier(17.65), tier(16.99));
  assert.ok(render({ ratingColor: 'Gold' }) !== render({ ratingColor: 'Red' }));
});

test('catalog IDs are unique and point to embedded image files', () => {
  assert.equal(keyed.size, catalog.length);
  for (const type of ['plate', 'portrait', 'icon', 'stage', 'rank', 'medal', 'ribbon']) {
    assert.ok(asset(type), `missing ${type} collection`);
  }
  for (const { id, name, url } of catalog) {
    assert.ok(id && name && url, id);
    const [prefix, encoded] = url.split(',');
    assert.ok(encoded && /^data:image\/(webp|png);base64$/.test(prefix), id);
    const data = Buffer.from(encoded, 'base64');
    if (prefix.includes('webp')) {
      assert.equal(data.toString('ascii', 0, 4), 'RIFF', id);
      assert.equal(data.toString('ascii', 8, 12), 'WEBP', id);
      assert.equal(data.readUInt32LE(4) + 8, data.length, id);
    } else {
      assert.equal(data.toString('hex', 0, 8), '89504e470d0a1a0a', id);
      assert.equal(data.toString('ascii', data.length - 8, data.length - 4), 'IEND', id);
    }
  }
});

test('all presets resolve their artwork and use local, unique SVG definitions', () => {
  assert.ok(presets.length);
  for (const { name, data } of presets) {
    const state = { ...initial, ...data };
    const svg = render(data);
    assert.ok(svg.startsWith('<svg ') && svg.endsWith('</svg>'), name);
    assert.ok(!/\b(?:NaN|Infinity|undefined)\b/.test(svg), name);
    const ids = [...svg.matchAll(/\bid="([^"]+)"/g)].map(m => m[1]);
    assert.equal(new Set(ids).size, ids.length, name);
    for (const [, ref] of svg.matchAll(/url\(#([^)]+)\)/g)) {
      assert.ok(ref.startsWith('test-') && ids.includes(ref), `${name}: ${ref}`);
    }
    const urls = images(svg);
    assert.ok(urls.every(u => u.startsWith('data:image/')), name);
    for (const slot of ['plate', 'hero', 'avatar', 'medal', 'ribbon', 'battle']) {
      const id = slot === 'avatar' ? ({'ref-play-face':'detail-play','ref-mate-face':'detail-mate'}[state[slot]] || state[slot]) : state[slot];
      if (id) assert.ok(urls.includes(keyed.get(id)?.url), `${name}: ${slot}`);
    }
  }
});

test('export scale changes physical size and ticket extends only the bottom', () => {
  for (const scale of [1, 2, 3, 4]) {
    for (const ticketOn of [false, true]) {
      const svg = render({ ticketOn, ticket: 'Extra credit' }, scale);
      const tag = svg.slice(0, svg.indexOf('>'));
      const h = ticketOn ? 166 : 154;
      assert.ok(tag.includes(`width="${480 * scale}"`));
      assert.ok(tag.includes(`height="${h * scale}"`));
      assert.ok(tag.includes(`viewBox="0 0 480 ${h}"`));
      assert.equal(textRuns(svg).includes('Extra credit'), ticketOn);
    }
  }
});

test('text fields and the accessible name escape XML, preserving Unicode', () => {
  const input = '雪<&>"\'\u0001';
  const expected = '雪&lt;&amp;&gt;&quot;&apos;';
  const svg = render({ name: input, teamOn: true, team: input, title: input,
    ticketOn: true, ticket: input, battle: '', battleText: input });
  assert.ok(svg.includes(`aria-label="${expected} CHUNITHM badge"`));
  assert.ok(textRuns(svg).filter(s => s === expected).length >= 5);
  assert.ok(!svg.includes('\u0001'));
});

test('hidden level and rating mask values while team and rank are optional', () => {
  const fields = { level: '87', rating: '12.34', team: 'Test Crew', teamOn: true,
    battle: '', battleText: 'S1', hideLevel: false, hideRating: false };
  const shown = textRuns(render(fields));
  for (const value of ['Lv.', '87', 'RATING', 'Test Crew', 'S1']) assert.ok(shown.includes(value));
  const masked = render({ ...fields, hideLevel: true, hideRating: true,
    teamOn: false, battle: asset('rank').id });
  const hidden = textRuns(masked);
  assert.ok(hidden.includes('Lv.') && hidden.includes('*'));
  assert.equal(masked.split('aria-label="Hidden level">')[1].split('</g>')[0].match(/<path /g).length, 12);
  for (const value of ['87', 'Test Crew', 'S1', '2', '3', '4']) assert.ok(!hidden.includes(value));
});

test('uploaded layers replace the corresponding labels and remain embedded', () => {
  const upload = { local: asset('plate') };
  const svg = render({ plate: 'local', titleImage: 'local', surface: 'local',
    crestImage: 'local', ticketImage: 'local', ticketOn: true, teamOn: true,
    title: 'Manual title', ticket: 'Manual ticket', hero: '', avatar: '',
    medal: '', ribbon: '', battle: '' }, 1, upload);
  const embedded = images(svg);
  assert.equal(embedded.length, 5);
  assert.ok(embedded.every(u => u === upload.local.url));
  assert.ok(!svg.includes('Manual title') && !svg.includes('Manual ticket'));
});

test('the two reference designs are independent layers at native size',()=>{
 const {examples,size}=artFactory(catalog);
 for(const [i,p] of examples.entries()){
  const dims=i?[480,166]:[253,91];
  assert.deepEqual(size(p),dims);
  const svg=card(p);
  assert.ok(svg.includes('viewBox="0 0 '+dims.join(' ')+'"'));
  assert.equal(images(svg).length,i?15:19);
  const pieces=s=>Object.fromEntries(Array.from(s.matchAll(/<g data-layer="(\w+)">(.*?)<\/g>(?=<g data-layer|<\/svg>)/gs),m=>[m[1],m[2]]));
  const original=pieces(svg);
  for(const [field,delta] of Object.entries({
   name:{name:'Sp9rk1e'},level:{level:'69',hideLevel:false},title:{title:'Testing!'},
   rating:{rating:'16.75',hideRating:false},avatar:{avatar:asset('icon').id}
  })){
   const changed=pieces(card({...p,...delta}));
   assert.ok(original[field]&&changed[field]);
   assert.notEqual(changed[field],original[field],field);
   for(const key in original)if(key!==field)assert.equal(changed[key],original[key],field+' affected '+key)
  }
 }
});

test('an imported crop can preserve and independently replace title and stats',()=>{
 const state={capture:true,plate:'local',hero:'',avatar:'',keepInfo:true,keepTitle:true,
  teamOn:false,title:'My Title',name:'MyName',ticketOn:false,medal:'',ribbon:''};
 const uploads={local:asset('plate')};
 const kept=render(state,1,uploads);
 assert.equal(images(kept).length,1);
 assert.equal(textRuns(kept).length,0);
 const editTitle=textRuns(render({...state,keepTitle:false},1,uploads));
 assert.deepEqual(editTitle,['My Title']);
 const editStats=textRuns(render({...state,keepInfo:false},1,uploads));
 assert.ok(editStats.includes('RATING')&&!editStats.includes('My Title'));
});

test('editable text stays scalable in all gameplay output sizes', () => {
  for (const scale of [1, 2, 3, 4]) {
    const svg = render(presets[1].data, scale);
    for (const layer of ['team', 'title', 'lv', 'level', 'name', 'rating', 'ticket']) {
      const body = svg.split('<g data-layer="'+layer+'">')[1].split('<g data-layer=')[0];
      assert.ok(body.includes('<text '), layer);
      assert.ok(!body.includes('<image '), layer);
    }
    const runs = textRuns(svg);
    for (const label of ['TEAM', 'CHUNITHM', 'Lv.', '99', 'Alea jacta est!', initial.ticket])
      assert.ok(runs.includes(label), label);
  }
});

test('both gallery examples switch to scalable text above native size', () => {
  const {examples} = artFactory(catalog);
  for (const ex of examples) {
    assert.equal(textRuns(card(ex)).length, 0);
    for (const scale of [2, 3, 4]) {
      const svg = card({ ...ex, scale }, {}, 'test', scale);
      assert.ok(textRuns(svg).includes('Lv.'));
      assert.ok(textRuns(svg).includes(ex.title));
    }
  }
});

test('catalog includes the JP song and ULTIMA subsets and fits the three title styles', () => {
  const songs = require('./songs.json');
  const {titlePreview, titleMarkup} = require('./render.js');
  assert.equal(songs.length, 1716);
  assert.equal(songs.filter(t => t.ultima).length, 115);
  assert.equal(new Set(songs.map(t => t.genre)).size, 7);
  for (const {title, artist, genre, master, ultima} of songs) {
    assert.ok(title && artist && genre && master, title);
    assert.ok(title.length <= 80);
    for (const kind of ['EXPERT', 'MASTER', ...(ultima ? ['ULTIMA'] : [])]) {
      const svg = titlePreview(title, kind, 'row-');
      assert.equal(textRuns(svg).length, 1);
      assert.ok(!/NaN|Infinity|undefined|<image /.test(svg), title);
      assert.ok(!svg.includes('<script'), title);
    }
  }
  for (const [title,rarity] of [['ハルシナイト','EXPERT'], ['Alea jacta est!','MASTER'], ['Invitation','ULTIMA']]) {
    const markup = titleMarkup(title,rarity,'test-ribbon-');
    assert.ok(render({title,rarity}).includes(markup));
    assert.ok(titlePreview(title,rarity,'test-ribbon-').includes(markup));
  }
  const test = titlePreview('!<&>" & '.repeat(10),'MASTER','safe-');
  assert.ok(test.includes('&lt;&amp;&gt;&quot;'));
  assert.ok(test.includes('scale(0.'));
});
