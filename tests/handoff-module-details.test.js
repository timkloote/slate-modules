import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { parseHTML, DOMParser } from 'linkedom';
import { handoffData } from '../scripts/handoff.js';
import { handoffWordParts } from '../scripts/handoff-word.js';
import { describeModule, inspectModuleSource, moduleDetailGroups, sourceHash } from '../scripts/handoff-module-details.js';
import handoffPage from '../src/handoff.11ty.js';

const guide = handoffData();
const inView = (slug, order) => guide.modules.find(module => module.viewSlug === slug && module.order === order);

test('all audited modules have current source-reviewed descriptions in HTML and Word', () => {
  const { document } = parseHTML(handoffPage());
  const word = new DOMParser().parseFromString(handoffWordParts(guide)['word/document.xml'], 'text/xml').documentElement.textContent;
  for (const module of guide.modules) {
    const detail = module.handoff;
    assert.ok(detail.description.trim(), module.id);
    assert.ok(detail.role);
    assert.ok(detail.reviewCurrent, `Stale description: ${module.id}`);
    assert.ok(detail.current.inlineScripts.every(script => script.documented), `Unknown inline behavior: ${module.id}`);
    const card = document.getElementById(module.id);
    assert.ok(card.textContent.includes(detail.description), module.id);
    assert.ok(card.textContent.includes(detail.role));
    assert.ok(word.includes(detail.description), module.id);
    assert.ok(word.includes(detail.role));
    for (const group of moduleDetailGroups(module)) {
      for (const item of group.items) {
        assert.ok(card.textContent.includes(item), `${module.id}: ${group.title}`);
        assert.ok(word.includes(item), `${module.id}: ${group.title}`);
      }
    }
  }
});

test('document heads log active review URLs separately from commented production URLs', () => {
  const head = inView('main-view', 1);
  assert.equal(head.type, 'Static Content');
  assert.equal(head.handoff.role, 'Document setup and analytics');
  assert.deepEqual(head.handoff.current.externalScripts.map(script => script.url), [
    'https://timkloote.github.io/slate-modules/js/grad-admissions.js',
    'https://timkloote.github.io/slate-modules/js/module-review.js',
  ]);
  assert.ok(head.handoff.current.externalScripts.every(script => script.defer));
  assert.ok(head.handoff.current.launchUrls.some(url => url.includes('cdn.technolutions.net/grad-admissions/js/grad-admissions.js')));
  assert.ok(head.handoff.current.inlineScripts.some(script => script.selectors.includes('#md5guid')));
  const fce = inView('fce-evaluation-status', 2);
  assert.equal(fce.name, 'Javascript');
  assert.equal(fce.handoff.role, 'Document setup and analytics');
});

test('footers keep markup and legacy script history distinct from separate view scripts', () => {
  const footers = guide.modules.filter(module => module.name === 'Footer');
  assert.ok(footers.length > 1);
  for (const footer of footers) {
    assert.equal(footer.handoff.role, 'Footer markup');
    assert.equal(footer.handoff.current.inlineScripts.length, 0);
    assert.equal(footer.handoff.current.externalScripts.length, 0);
    assert.ok(footer.handoff.legacy.externalScripts.length > 0);
    assert.ok(footer.handoff.current.declarativeBindings.some(binding => binding.expression === 'NUGlobalElements.trustarc()'));
  }
  const main = inView('main-view', 133).handoff.current.inlineScripts[0];
  assert.ok(main.description.includes('no-payments-due'));
  assert.equal(main.selectors.length, 2);
  assert.ok(main.notes.some(note => note.includes('commented out')));
  const information = inView('information', 5).handoff.current.inlineScripts[0];
  assert.deepEqual(information.selectors, ['.applicant_events_widget']);
});

test('misleading names and empty or incomplete source are explained rather than invented', () => {
  assert.equal(inView('main-view', 49).handoff.role, 'Course registration link');
  assert.equal(inView('main-view', 63).handoff.role, 'Transfer credit form action');
  assert.equal(inView('main-view', 7).handoff.role, 'Empty message placeholder');
  assert.equal(inView('main-view', 2).handoff.current.inlineStyleBlocks, 0);
  assert.ok(inView('options', 3).handoff.notes.some(note => note.includes('https:///register/')));
});

test('source inspection excludes HTML-commented dependencies and does not export field values', () => {
  const html = `<!-- <script src="https://inactive.example/script.js"></script> {{ old_value }} -->
  <script src="/current.js" defer></script><script>/* legacy(); */ current();</script>
  <script type="application/ld+json">{"name":"Data"}</script>
  <a href="/next?token=secret-value&id=public-form">Continue</a>
  <form id="form-public" method="post"><input name="display_name" value="Example Person"><input type="hidden" name="secret" value="private-value"></form>
  <select name="apps" onchange="FW.Navigate(this.value)"></select><p>{{ current_value }}</p>{% if allowed %}<img src="/image.png" alt="Image">{% endif %}`;
  const inspected = inspectModuleSource(html);
  assert.deepEqual(inspected.externalScripts.map(script => script.url), ['/current.js']);
  assert.equal(inspected.inlineScripts.length, 2);
  assert.equal(inspected.inlineScripts[1].executable, false);
  assert.deepEqual(inspected.commentedScripts.map(script => script.url), ['https://inactive.example/script.js']);
  assert.deepEqual(inspected.liquidValues, ['current_value']);
  assert.ok(inspected.links[0].url.includes('token=[redacted]'));
  assert.deepEqual(inspected.fieldNames, ['display_name', 'apps']);
  assert.equal(inspected.handlers[0].event, 'onchange');
  const serialized = JSON.stringify(inspected);
  for (const value of ['secret-value', 'private-value', 'Example Person']) assert.ok(!serialized.includes(value));
});

test('source changes flag stale descriptions and new inline code needs a behavior review', () => {
  const original = '<p>Reviewed content</p>';
  const record = { role: 'Content', description: 'Reviewed source description.', notes: [], reviewedOn: '2026-11-23', sourceSha256: sourceHash(original) };
  const module = { partId: 'test-part', name: 'Test', sourceHtml: original, legacyHtml: '' };
  assert.equal(describeModule(module, { 'test-part': record }, {}).reviewCurrent, true);
  const changed = describeModule({ ...module, sourceHtml: '<p>Changed</p><script>differentBehavior()</script>' }, { 'test-part': record }, {});
  assert.equal(changed.reviewCurrent, false);
  assert.match(changed.reviewStatus, /Source changed/);
  assert.equal(changed.current.inlineScripts[0].documented, false);
  assert.throws(() => describeModule(module, {}, {}), /Add source-reviewed handoff details/);
});

test('generated handoff does not repeat the shared password from applicant copy', () => {
  const source = readFileSync(inView('main-view', 42).source, 'utf8');
  const { document } = parseHTML(source);
  const password = document.querySelector('strong').textContent;
  assert.ok(password.length > 5);
  assert.ok(!handoffPage().includes(password));
  assert.ok(!handoffWordParts(guide)['word/document.xml'].includes(password));
});
