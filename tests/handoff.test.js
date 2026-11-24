import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { parseHTML, DOMParser } from 'linkedom';
import { handoffData, validateHandoffFilters } from '../scripts/handoff.js';
import { handoffWordParts, handoffWord } from '../scripts/handoff-word.js';
import handoffPage from '../src/handoff.11ty.js';
import { initHandoff } from '../src/js/handoff.js';
import { inventory } from '../scripts/simulator.js';

const guide = handoffData();
function interactive(hash = '') {
  const { document, Event } = parseHTML(handoffPage());
  const category = document.getElementById('guide-category');
  let categoryValue = '';
  Object.defineProperty(category, 'value', { get: () => categoryValue, set: value => { categoryValue = value; } });
  const events = {};
  const window = { location: { hash }, addEventListener(type, listener) { events[type] = listener; }, print() { events.beforeprint(); events.afterprint(); } };
  initHandoff(document, window);
  const get = id => document.getElementById(id);
  const search = value => { get('guide-search').value = value; get('guide-search').dispatchEvent(new Event('input')); };
  return { document, window, events, get, search, category, Event };
}

test('handoff includes every audited module, view, and documented family exactly once', () => {
  const { document } = parseHTML(handoffPage());
  assert.equal(document.querySelectorAll('[data-kind="module"]').length, inventory().views.reduce((sum, view) => sum + view.modules.length, 0));
  assert.equal(document.querySelectorAll('.guide-view').length, guide.views.length);
  assert.equal(document.querySelectorAll('[data-kind="component"]').length, guide.families.length);
  const ids = [...document.querySelectorAll('[id]')].map(element => element.id);
  assert.equal(ids.length, new Set(ids).size);
  for (const module of guide.modules) {
    const card = document.getElementById(module.id);
    assert.ok(card);
    assert.match(card.textContent, /Visibility filtersNot supplied/);
  }
  for (const link of document.querySelectorAll('a[href^="#"]')) assert.ok(document.getElementById(link.getAttribute('href').slice(1)));
  assert.ok(document.querySelector('a[download][href="/downloads/slate-2027-handoff.docx"]'));
  for (const article of guide.sections.flatMap(section => section.articles)) {
    for (const source of article.source.split('; ')) if (!source.startsWith('Recommended')) assert.ok(existsSync(source), `Missing source reference ${source}`);
  }
});

test('guide search finds exact module IDs, expands the owning view, and clears empty results', () => {
  const { document, get, search } = interactive();
  const module = guide.modules.find(item => item.viewSlug === 'transactions');
  search(module.id);
  assert.equal([...document.querySelectorAll('[data-kind="module"]')].filter(entry => !entry.hidden).length, 1);
  assert.ok(get(`view-${module.viewSlug}`).open);
  assert.equal(get(module.id).hidden, false);
  assert.equal(get('views').hidden, false);
  search('a phrase that has no matches anywhere');
  assert.equal(get('guide-empty').hidden, false);
  assert.match(get('guide-search-status').textContent, /0 matching/);
  search('');
  assert.equal(get('guide-empty').hidden, true);
  assert.equal(get(`view-${module.viewSlug}`).open, undefined);
  assert.ok([...document.querySelectorAll('[data-guide-entry]')].every(entry => !entry.hidden));
  search('Make a change');
  assert.equal(get('workflow').hidden, false);
});

test('category filtering, hash navigation, and print preserve a usable guide', () => {
  const module = guide.modules.at(-1);
  const { document, get, search, category, Event, events, window } = interactive(`#${module.id}`);
  assert.ok(get(`view-${module.viewSlug}`).open);
  category.value = 'component'; category.dispatchEvent(new Event('change'));
  assert.ok([...document.querySelectorAll('[data-kind="module"]')].every(entry => entry.hidden));
  assert.ok([...document.querySelectorAll('[data-kind="component"]')].every(entry => !entry.hidden));
  category.value = ''; search(module.id);
  events.beforeprint();
  assert.ok([...document.querySelectorAll('[data-guide-entry]')].every(entry => !entry.hidden));
  assert.ok([...document.querySelectorAll('main details')].every(detail => detail.open));
  events.afterprint();
  assert.equal(get('guide-search').value, module.id);
  assert.equal(get(module.id).hidden, false);
  window.location.hash = '#scope'; events.hashchange();
  assert.equal(get('guide-search').value, '');
  assert.equal(get('scope').hidden, false);
});

test('filter register rejects guessed identities and unsupported verification claims', () => {
  const module = guide.modules[0];
  const base = { id: 'example-rule', name: 'Example', expression: 'EXACT SLATE EXPRESSION', summary: 'Plain language explanation', viewSlug: module.viewSlug, partId: module.id, status: 'supplied', scenarios: [] };
  const validate = rules => validateHandoffFilters(rules, guide.views, guide.modules);
  assert.doesNotThrow(() => validate([base]));
  assert.throws(() => validate([{ ...base, partId: 'unknown' }]), /Unknown filter module/);
  assert.throws(() => validate([{ ...base, viewSlug: guide.views.at(-1).slug }]), /Unknown filter module/);
  assert.throws(() => validate([base, base]), /unique/);
  assert.throws(() => validate([{ ...base, id: undefined }]), /unique/);
  assert.throws(() => validate([{ ...base, status: 'verified' }]), /needs reviewer/);
  assert.doesNotThrow(() => validate([{ ...base, status: 'verified', reviewer: 'Test reviewer', reviewedOn: '2026-11-20', evidence: 'Sandbox review record', scenarios: [{ scenario: 'Positive case', expected: 'visible' }, { scenario: 'Negative case', expected: 'hidden' }] }]));
});

test('Word export contains the same guidance and every module without executing filter text', () => {
  const parts = handoffWordParts(guide);
  const document = new DOMParser().parseFromString(parts['word/document.xml'], 'text/xml');
  const content = document.documentElement.textContent;
  for (const module of guide.modules) assert.ok(content.includes(module.id), module.id);
  for (const family of guide.families) assert.ok(content.includes(family.name));
  for (const article of guide.sections.flatMap(section => section.articles)) {
    assert.ok(content.includes(article.title));
    for (const paragraph of article.body) assert.ok(content.includes(paragraph));
  }
  assert.ok(content.includes('No filter rules supplied yet'));
  const injected = handoffWordParts({ ...guide, rules: [{ name: '<script>test</script>', viewSlug: guide.views[0].slug, expression: 'x < y && a > b', summary: 'Example', status: 'supplied', scenarios: [] }] });
  assert.ok(injected['word/document.xml'].includes('x &lt; y &amp;&amp; a &gt; b'));
  const zipped = handoffWord(guide);
  assert.equal(new DataView(zipped.buffer).getUint32(0, true), 0x04034b50);
});

test('built Word download stays aligned with the current guide', { skip: !existsSync('dist/downloads/slate-2027-handoff.docx') }, () => {
  const bytes = readFileSync('dist/downloads/slate-2027-handoff.docx');
  const parts = {};
  let offset = 0;
  while (bytes.readUInt32LE(offset) === 0x04034b50) {
    assert.equal(bytes.readUInt16LE(offset + 8), 0, 'The export uses ZIP STORE');
    const size = bytes.readUInt32LE(offset + 18);
    const nameLength = bytes.readUInt16LE(offset + 26);
    const extraLength = bytes.readUInt16LE(offset + 28);
    const name = bytes.subarray(offset + 30, offset + 30 + nameLength).toString('utf8');
    const start = offset + 30 + nameLength + extraLength;
    parts[name] = bytes.subarray(start, start + size).toString('utf8');
    offset = start + size;
  }
  assert.equal(bytes.readUInt32LE(offset), 0x02014b50);
  assert.deepEqual(parts, handoffWordParts(guide), 'Rebuild to refresh the Word download');
});
