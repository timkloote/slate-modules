/** Search the generated handoff without a service or applicant data. */
export function initHandoff(document, window) {
  const search = document.getElementById('guide-search');
  if (!search) return;
  const category = document.getElementById('guide-category');
  const entries = [...document.querySelectorAll('[data-guide-entry]')];
  const sections = [...document.querySelectorAll('[data-guide-section]')];
  const views = [...document.querySelectorAll('.guide-view')];
  const index = entries.map(element => ({ element, text: `${element.closest('[data-guide-section]')?.querySelector('header')?.textContent || ''} ${element.textContent}`.toLowerCase(), kind: element.dataset.kind }));
  let savedDetails;
  function filter() {
    const terms = search.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
    const active = Boolean(terms.length || category.value);
    if (active && !savedDetails) savedDetails = new Map([...document.querySelectorAll('main details')].map(detail => [detail, detail.open]));
    let count = 0;
    for (const { element, text, kind } of index) {
      const match = (!category.value || category.value === kind) && terms.every(term => text.includes(term));
      element.hidden = !match;
      if (match) {
        count++;
        if (active) for (const detail of element.querySelectorAll('details')) detail.open = true;
      }
    }
    for (const view of views) {
      const matches = [...view.querySelectorAll('[data-guide-entry]')].some(entry => !entry.hidden);
      view.hidden = !matches;
      if (active) view.open = matches;
    }
    for (const section of sections) section.hidden = ![...section.querySelectorAll('[data-guide-entry]')].some(entry => !entry.hidden);
    if (!active && savedDetails) {
      for (const [detail, open] of savedDetails) detail.open = open;
      savedDetails = undefined;
    }
    document.getElementById('guide-empty').hidden = count !== 0;
    document.getElementById('guide-clear').hidden = !active;
    document.getElementById('guide-search-status').textContent = active ? `${count} matching ${count === 1 ? 'entry' : 'entries'}` : 'Browse the complete guide';
  }
  function clear() { search.value = ''; category.value = ''; filter(); }
  function revealHash() {
    let id;
    try { id = decodeURIComponent(window.location.hash.slice(1)); } catch { return; }
    const target = document.getElementById(id);
    if (!target) return;
    clear();
    for (let node = target.parentElement; node; node = node.parentElement) if (node.tagName === 'DETAILS') node.open = true;
    target.scrollIntoView?.({ block: 'start' });
  }
  search.addEventListener('input', filter);
  category.addEventListener('change', filter);
  document.getElementById('guide-clear').addEventListener('click', () => { clear(); search.focus(); });
  window.addEventListener('hashchange', revealHash);
  document.addEventListener('click', event => {
    const link = event.target.closest?.('a[href^="#"]');
    if (!link || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    let target;
    try { target = document.getElementById(decodeURIComponent(link.getAttribute('href').slice(1))); } catch { return; }
    if (!target) return;
    clear();
    for (let node = target.parentElement; node; node = node.parentElement) if (node.tagName === 'DETAILS') node.open = true;
  });
  let printState;
  window.addEventListener('beforeprint', () => {
    printState = { query: search.value, category: category.value, savedDetails, details: new Map([...document.querySelectorAll('main details')].map(detail => [detail, detail.open])) };
    clear();
    for (const detail of document.querySelectorAll('main details')) detail.open = true;
  });
  window.addEventListener('afterprint', () => {
    if (!printState) return;
    for (const [detail, open] of printState.details) detail.open = open;
    search.value = printState.query; category.value = printState.category;
    filter(); savedDetails = printState.savedDetails; printState = undefined;
  });
  document.getElementById('guide-print').addEventListener('click', () => window.print());
  filter(); revealHash();
}
if (typeof document !== 'undefined') initHandoff(document, window);
