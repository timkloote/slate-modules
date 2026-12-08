import { escapeHtml as esc } from '../../../scripts/simulator.js';

export const action = (label, primary = false) =>
  `<button type="button" class="${primary ? 'gae-button' : 'gae-link'}" data-demo="${esc(label)}">${esc(label)} <span aria-hidden="true">→</span></button>`;

export function support(college) {
  return `<section class="gae-card gae-support" data-module="support-and-requests" id="support${college ? '-' + college.id : ''}">
    <h2>Connect with us</h2><p>Got questions? Our graduate admissions team can help.</p>
    ${college ? `<p class="gae-meta">${esc(college.college)} admissions contact</p>` : ''}
    ${action('Contact us')}${action('Grad Support Center')}
  </section>`;
}

export function editorial(app, root, image) {
  const community = app?.community || 'Explore our graduate community and discover your options.';
  const events = app?.events || [['XX', 'Graduate admissions information session', 'Virtual']];
  return `<div class="gae-editorial" data-module="community-and-events">
    <section class="gae-photo-card gae-card" id="community${app ? '-' + app.id : ''}">
      <img src="${root}grad-admissions/images/${image}" alt="" loading="lazy">
      <div><h2>${app ? 'Get to know your community.' : 'Get to know Northeastern.'}</h2><p>${esc(community)}</p>${action(app ? 'Explore your community' : 'Explore graduate programs')}</div>
    </section>
    <section class="gae-card">
      <h2>A personal welcome.</h2><p>${esc(app?.welcome || 'A message from Graduate Admissions.')}</p>${action('Watch the video')}
    </section>
    <section class="gae-card">
      <h2>Upcoming events</h2><ul class="gae-events">${events.map(([day, name, location]) => `<li><span class="gae-date">JAN <strong>${esc(day)}</strong></span><div>${esc(name)}<small>${esc(location)}</small></div></li>`).join('')}</ul>${action('View all events')}
    </section>
  </div>`;
}
