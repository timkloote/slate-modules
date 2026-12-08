const requestedApplication = new URLSearchParams(window.location.search).get('id');

for (const selector of document.querySelectorAll('[data-slate-application-selector]')) {
  const links = [...selector.querySelectorAll('[data-application-guid]')];
  // Prefer the application Slate actually rendered. The URL covers views without this export.
  const activeId = (selector.dataset.currentApplication || requestedApplication || '').trim().toLowerCase();
  const activeLink = links.find(link => link.dataset.applicationGuid.toLowerCase() === activeId);
  if (!activeLink) continue;

  for (const link of links) link.removeAttribute('aria-current');
  activeLink.setAttribute('aria-current', 'page');
  const fallback = selector.querySelector('[data-current-fallback]');
  if (fallback) fallback.hidden = true;
}
