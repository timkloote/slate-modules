import { createHash } from 'node:crypto';
import { parseHTML } from 'linkedom';

export const sourceHash = value => createHash('sha256').update(value || '').digest('hex');
const unique = values => [...new Set(values.filter(Boolean))];
const compact = value => (value || '').replace(/\s+/g, ' ').trim();

/** Keep dependency and destination references without exporting credential/query values. */
export function referenceText(value) {
  return String(value || '').replace(/([?&](?:password|passwd|token|access_token|refresh_token|id_token|session|sessionid|session_id|signature|sig|ticket|auth|auth_token|authorization|api_key|apikey|key|nonce)=)[^&#\s]*/gi, '$1[redacted]');
}

/** Source inspection only. Nothing is evaluated, fetched, or executed. */
export function inspectModuleSource(html) {
  const { document } = parseHTML(html || '');
  const comments = [];
  function walk(node) {
    if (node.nodeType === 8) comments.push(node.textContent);
    for (const child of node.childNodes || []) walk(child);
  }
  walk(document);
  const externalScripts = [];
  const inlineScripts = [];
  for (const script of document.querySelectorAll('script')) {
    const type = script.getAttribute('type') || 'text/javascript';
    const executable = ['text/javascript', 'application/javascript', 'module', 'text/ecmascript', 'application/ecmascript'].includes(type.toLowerCase());
    const record = { type, executable, defer: script.hasAttribute('defer'), async: script.hasAttribute('async') };
    if (script.hasAttribute('src')) externalScripts.push({ ...record, url: referenceText(script.getAttribute('src')) });
    else if (script.textContent.trim()) inlineScripts.push({ ...record, hash: sourceHash(script.textContent) });
  }
  const handlers = [];
  const declarativeBindings = [];
  for (const element of document.querySelectorAll('*')) {
    for (const attribute of element.attributes) {
      if (/^on[a-z]+$/i.test(attribute.name)) handlers.push({ element: element.localName, event: attribute.name, expression: referenceText(attribute.value) });
      if (/^(?:x-data|x-init|x-on:.+|@.+)$/.test(attribute.name)) declarativeBindings.push({ attribute: attribute.name, expression: referenceText(attribute.value) });
    }
  }
  const stylesheetLinks = [...document.querySelectorAll('link')].filter(link => (link.getAttribute('rel') || '').split(/\s+/).includes('stylesheet'));
  const links = [...document.querySelectorAll('a[href]')].map(link => ({ text: compact(link.textContent) || link.getAttribute('aria-label') || 'Unlabelled link', url: referenceText(link.getAttribute('href')) }));
  const media = [...document.querySelectorAll('img[src],iframe[src],video[src],audio[src],source[src]')].map(element => ({ kind: element.localName, url: referenceText(element.getAttribute('src')), label: compact(element.getAttribute('alt') || element.getAttribute('title')) }));
  const forms = [...document.querySelectorAll('form')].map(form => ({ id: form.id || '(no ID)', method: form.getAttribute('method') || '(not specified)', action: referenceText(form.getAttribute('action')) || '(not specified)' }));
  const fields = [...document.querySelectorAll('input,select,textarea')].filter(element => element.getAttribute('type') !== 'hidden');
  // Strip HTML comments from the Liquid inventory, without rewriting source files.
  const uncommentedHtml = (html || '').replace(/<!--[\s\S]*?-->/g, '');
  const liquidValues = unique([...uncommentedHtml.matchAll(/\{\{-?\s*([\s\S]*?)\s*-?\}\}/g)].map(match => compact(match[1])));
  const liquidStatements = unique([...uncommentedHtml.matchAll(/\{%-?\s*([\s\S]*?)\s*-?%\}/g)].map(match => compact(match[1])));
  const commentedScripts = comments.flatMap(comment => [...parseHTML(comment).document.querySelectorAll('script')]).map(script => ({ url: referenceText(script.getAttribute('src')) || '(inline commented script)' }));
  const launchUrls = unique(comments.flatMap(comment => [...comment.matchAll(/LAUNCH src:\s*(https?:\/\/[^\s<>]+)/g)].map(match => referenceText(match[1]))));
  return {
    hash: sourceHash(html), externalScripts, inlineScripts, handlers, declarativeBindings,
    stylesheets: stylesheetLinks.map(link => ({ url: referenceText(link.getAttribute('href')), media: link.getAttribute('media') || 'all' })),
    inlineStyleBlocks: document.querySelectorAll('style').length,
    links, media, forms,
    fieldNames: unique(fields.map(element => element.getAttribute('name') || element.id || element.localName)),
    liquidValues, liquidStatements, commentedScripts, launchUrls,
  };
}

export function describeModule(module, records, scriptDescriptions) {
  const record = records[module.partId];
  if (!record?.description?.trim() || !record?.role?.trim() || !Array.isArray(record.notes) || !/^\d{4}-\d{2}-\d{2}$/.test(record.reviewedOn || '') || !/^[a-f0-9]{64}$/.test(record.sourceSha256 || '')) throw new Error(`Add source-reviewed handoff details for ${module.partId} (${module.name}).`);
  const current = inspectModuleSource(module.sourceHtml);
  const legacy = inspectModuleSource(module.legacyHtml);
  for (const script of current.inlineScripts) {
    const description = scriptDescriptions[script.hash];
    script.description = !script.executable ? `Non-executable data block of type ${script.type}.` : description?.description || 'Inline source has not yet received a behavior description.';
    script.dependencies = description?.dependencies || [];
    script.selectors = description?.selectors || [];
    script.notes = description?.notes || [];
    script.documented = !script.executable || Boolean(description);
  }
  return {
    ...record, current, legacy,
    reviewCurrent: record.sourceSha256 === current.hash,
    reviewStatus: record.sourceSha256 === current.hash ? 'Matches source reviewed for documentation' : 'Source changed since description review; recheck description and notes',
  };
}

/** One shared set of detail labels keeps HTML and Word in step. */
export function moduleDetailGroups(module) {
  const detail = module.handoff;
  const current = detail.current;
  return [
    { title: 'Documentation review', items: [`${detail.reviewStatus}. Reviewed ${detail.reviewedOn}; this is a source review, not live Slate validation.`, `Modern source SHA-256: ${current.hash}`] },
    { title: 'External script tags', items: current.externalScripts.length ? current.externalScripts.map(script => `${script.url} — ${script.executable ? 'executable script' : 'data script'}; type ${script.type}; defer ${script.defer ? 'yes' : 'no'}; async ${script.async ? 'yes' : 'no'}`) : ['None in the current module source.'] },
    { title: 'Inline scripts', items: current.inlineScripts.length ? current.inlineScripts.flatMap((script, index) => [`Script ${index + 1}: ${script.description}`, ...script.dependencies.map(value => `Runtime dependency: ${value}`), ...script.selectors.map(value => `Referenced selector: ${value}`), ...script.notes, `Inline source SHA-256: ${script.hash}`]) : ['None in the current module source.'] },
    { title: 'Inline event handlers', items: current.handlers.map(handler => `${handler.element} ${handler.event}: ${handler.expression}`) },
    { title: 'Declarative runtime bindings', items: current.declarativeBindings.map(binding => `${binding.attribute}: ${binding.expression}`) },
    { title: 'Styles in this module', items: [...current.stylesheets.map(style => `${style.url} — media: ${style.media}`), `${current.inlineStyleBlocks} embedded style blocks. Shared portal CSS may be supplied outside this module.`] },
    { title: 'Link destinations', items: unique(current.links.map(link => `${link.text} — ${link.url}`)) },
    { title: 'Images and embeds', items: unique(current.media.map(media => `${media.kind}${media.label ? ` (${media.label})` : ''} — ${media.url}`)) },
    { title: 'Form markup', items: current.forms.map(form => `${form.id} — method: ${form.method}; action: ${form.action}`) },
    { title: 'Form and selection fields', items: current.fieldNames },
    { title: 'Liquid values in source', items: current.liquidValues },
    { title: 'Liquid logic in source', items: current.liquidStatements },
    { title: 'Inactive source references', items: [...current.commentedScripts.map(script => `HTML-commented script (not active): ${script.url}`), ...current.launchUrls.map(url => `Launch URL comment (not loaded by this comment): ${url}`)] },
    { title: 'Legacy comparison', items: [`Historical source: ${module.legacySource || 'Not available'}`, `${detail.legacy.externalScripts.length} external script tags; ${detail.legacy.inlineScripts.length} inline script tags; ${detail.legacy.stylesheets.length} linked stylesheets; ${detail.legacy.inlineStyleBlocks} embedded style blocks in the historical original. These are not counted as current dependencies.`] },
  ].filter(group => group.items.length);
}
