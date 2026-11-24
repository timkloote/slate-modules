import { readFileSync } from 'node:fs';
import { inventory } from './simulator.js';
import { componentClasses } from '../src/js/module-catalog.js';
import { describeModule } from './handoff-module-details.js';

export function handoffData() {
  const guide = JSON.parse(readFileSync('docs/handoff/guide.json', 'utf8'));
  const descriptions = JSON.parse(readFileSync('docs/handoff/components.json', 'utf8'));
  const moduleDescriptions = JSON.parse(readFileSync('docs/handoff/modules.json', 'utf8'));
  const scriptDescriptions = JSON.parse(readFileSync('docs/handoff/scripts.json', 'utf8'));
  const { rules } = JSON.parse(readFileSync('docs/handoff/filters.json', 'utf8'));
  const { views, source } = inventory();
  const modules = views.flatMap(view => view.modules.map(module => ({
    id: module.partId, name: module.name, order: module.order, status: module.status,
    type: module.type, classes: module.newClasses, families: componentClasses(module),
    originalClasses: module.originalClasses, legacyName: module.legacyName || module.name,
    sourceRow: module.sourceRow, sourceOrder: module.sourceOrder ?? module.order, sourceView: module.sourceView || view.name,
    view: view.name, viewSlug: view.slug, source: module.source, legacySource: module.legacySource,
    notes: module.notes, needsCapture: module.needsCapture, hasFixture: module.hasFixture,
    handoff: describeModule(module, moduleDescriptions, scriptDescriptions),
  })));
  validateHandoffFilters(rules, views, modules);
  const families = [...new Set(modules.flatMap(module => module.families))].sort().map(name => {
    if (!descriptions[name]?.title || !descriptions[name]?.purpose || !descriptions[name]?.review) throw new Error(`Document the new component family: ${name}`);
    return { name, ...descriptions[name], modules: modules.filter(module => module.families.includes(name)) };
  });
  const updatedLabel = new Intl.DateTimeFormat('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${guide.updated}T12:00:00Z`));
  return { ...guide, updatedLabel, inventorySource: source, rules, modules, families,
    views: views.map(view => ({ name: view.name, slug: view.slug, status: view.status, modules: modules.filter(module => module.viewSlug === view.slug) })) };
}

export function validateHandoffFilters(rules, views, modules) {
  if (!Array.isArray(rules)) throw new Error('The filter register must contain a rules array.');
  const viewIds = new Set(views.map(view => view.slug));
  const moduleIds = new Set(modules.map(module => module.id));
  const ruleIds = new Set();
  for (const rule of rules) {
    if (typeof rule.id !== 'string' || !/^[a-z0-9-]+$/.test(rule.id) || ruleIds.has(rule.id)) throw new Error('Filter rules need unique lowercase IDs.');
    ruleIds.add(rule.id);
    for (const field of ['name', 'expression', 'summary', 'viewSlug']) {
      if (typeof rule[field] !== 'string' || !rule[field].trim()) throw new Error(`Filter ${rule.id} needs ${field}.`);
    }
    if (!viewIds.has(rule.viewSlug)) throw new Error(`Unknown filter view: ${rule.viewSlug}`);
    if (rule.partId && (!moduleIds.has(rule.partId) || !modules.some(module => module.id === rule.partId && module.viewSlug === rule.viewSlug))) throw new Error(`Unknown filter module in view: ${rule.partId}`);
    if (!['supplied', 'verified'].includes(rule.status)) throw new Error(`Invalid filter review status: ${rule.id}`);
    if (!Array.isArray(rule.scenarios) || !rule.scenarios.every(item => typeof item.scenario === 'string' && item.scenario.trim() && ['visible', 'hidden'].includes(item.expected))) throw new Error(`Filter ${rule.id} needs scenario records.`);
    const reviewDate = /^\d{4}-\d{2}-\d{2}$/.test(rule.reviewedOn || '') ? new Date(`${rule.reviewedOn}T12:00:00Z`) : null;
    const validDate = reviewDate && !Number.isNaN(reviewDate.valueOf()) && reviewDate.toISOString().slice(0, 10) === rule.reviewedOn;
    if (rule.status === 'verified' && (typeof rule.reviewer !== 'string' || !rule.reviewer.trim() || !validDate || typeof rule.evidence !== 'string' || !rule.evidence.trim() || !rule.scenarios.some(item => item.expected === 'visible') || !rule.scenarios.some(item => item.expected === 'hidden'))) throw new Error(`Verified filter ${rule.id} needs reviewer, date, evidence, and visible/hidden cases.`);
  }
}
