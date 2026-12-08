import { escapeHtml as esc } from '../../../scripts/simulator.js';
import { action } from './shared.js';

export function applicationSelector(apps, active) {
  const paginated = apps.length > 3;
  return `<section data-module="application-selector" class="gae-applications">
    <div class="gae-section-head"><h2>${apps.length === 1 ? 'Your application' : `Your applications (${apps.length})`}</h2>${action('Start another application')}</div>
    ${paginated ? `<div class="gae-pagination"><span data-application-range aria-live="polite">Showing 3 of ${apps.length}</span>
      <button type="button" data-page-direction="-1" aria-label="Previous applications" disabled>‹</button>
      <button type="button" data-page-direction="1" aria-label="Next applications">›</button>
    </div>` : ''}
    <p class="gae-sr" data-selected-status aria-live="polite"></p>
    <div class="gae-app-grid" role="group" aria-label="Select an application">
      ${apps.map((app, index) => `<button type="button" class="gae-app-card" data-select-application="${app.id}" aria-controls="application-${app.id}" aria-pressed="${index === active}"${index > 2 ? ' hidden' : ''}>
        <span class="gae-eyebrow">${esc(app.college)}</span><strong class="gae-program">${esc(app.program)}</strong><strong class="gae-app-status">${esc(app.status)}</strong><span class="gae-app-status">${esc(app.detail)}</span>
      </button>`).join('')}
    </div>
  </section>`;
}
