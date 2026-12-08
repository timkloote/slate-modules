import { escapeHtml as esc } from '../../../scripts/simulator.js';
import { action, editorial, support } from './shared.js';

const journey = ['Started', 'Submitted', 'Review', 'Decision', 'Enroll', 'Registered'];
const credentialStages = ['Credentials submitted', 'Credentials processing', 'Credentials under review', 'Credentials finalized'];

function tracker(labels, stage) {
  return `<ol role="list" class="fce-tracker__steps">${labels.map((label, index) => {
    const state = index < stage ? 'complete' : index === stage ? 'current' : 'upcoming';
    return `<li class="fce-tracker__step is-${state}"${state === 'current' ? ' aria-current="step"' : ''}>
      <span aria-hidden="true" class="fce-tracker__node"></span><span class="fce-tracker__label">${esc(label)}</span>${state === 'complete' ? '<span class="gae-sr"> completed</span>' : ''}
    </li>`;
  }).join('')}</ol>`;
}

export function nextSteps(tasks, statuses) {
  return `<section class="gae-card" data-module="next-steps">
    <h2>What’s next</h2>
    <h3 class="gae-eyebrow">Updated by you</h3>
    <ul class="gae-rows">${tasks.map(task => `<li><label><input type="checkbox"> ${esc(task)}</label></li>`).join('')}</ul>
    <h3 class="gae-eyebrow">Updated by Northeastern</h3>
    <ul class="gae-rows">${statuses.map(([label, status, complete]) => `<li><span>${esc(label)}</span><strong class="gae-status${complete ? ' is-done' : ''}">${esc(status)}</strong></li>`).join('')}</ul>
  </section>`;
}

function foreignCredentialEvaluation(app) {
  return `<section class="gae-card gae-fce status-tracker" data-module="foreign-credential-evaluation" id="international-${app.id}">
    <h2>Foreign Credential Evaluation</h2><p>Evaluation status</p>
    ${tracker(credentialStages, 1)}
    <details><summary>View international requirements</summary>
      <p>Your submitted materials are being processed for review. You will be contacted if anything further is required.</p>
      <p class="gae-meta">Example for this selected application.</p>
    </details>
  </section>`;
}

function decision(app) {
  const { title, intro, actions } = app.decision;
  return `<section class="gae-card gae-decision" data-module="decision-and-award" id="decision-${app.id}">
    <h2>${esc(title)}</h2>${intro ? `<p>${esc(intro)}</p>` : ''}${actions.map(label => action(label)).join('')}
  </section>${app.redirect ? `<section class="gae-card gae-recommendation" data-module="alternative-program">
    <p class="gae-eyebrow">An alternative program for you</p><h2>We see another possibility for you.</h2>
    <p>Based on our review, we encourage you to consider another Northeastern graduate program that may fit your background and goals.</p>
    <div class="gae-suggested"><p class="gae-eyebrow">School or college</p><h3>Recommended degree program</h3><p>Campus · Entry term · Modality</p><p>Personalized recommendation rationale.</p>
    ${action('Apply to this program', true)} ${action('Explore the program')}</div>
  </section>` : ''}`;
}

function applicationNav(app) {
  return `<nav class="gae-section-nav gae-card" aria-label="Application navigation" data-module="application-navigation">
    <a href="#overview-${app.id}">Overview</a><a href="#details-${app.id}">My application</a>
    ${app.redirect ? '' : ['Upload Materials', 'Costs & funding', 'My enrollment'].map(label => action(label)).join('')}
    ${app.international ? `<a href="#international-${app.id}">International requirements</a>` : ''}
    ${app.redirect ? action('Community & resources') : `<a href="#community-${app.id}">Community &amp; resources</a>`}
    ${app.admit ? action('Admitted student resources') : ''}${action('Submit a Request')}
  </nav>`;
}

export function applicationPanel(app, visible, root, image) {
  return `<section data-application-panel="${app.id}" id="application-${app.id}" aria-label="${esc(app.program)} overview"${visible ? '' : ' hidden'}>
    <div class="gae-compact-summary">
      <h2>${esc(app.program)}</h2><p><strong>${esc(app.status)}</strong> ${esc(app.detail)}</p>
    </div>
    <div class="gae-detail-grid" id="overview-${app.id}">
      <section class="gae-card" id="details-${app.id}" data-module="application-details">
        <h2>Application details</h2>
        <dl><dt>Campus</dt><dd>${esc(app.campus)}</dd><dt>Entry term</dt><dd>Spring 2027</dd><dt>Format</dt><dd>On campus · Full-time</dd><dt>Application ID</dt><dd>${app.id}</dd></dl>
      </section>
      <section class="gae-card status-tracker" data-module="application-journey"><h2>Your application journey</h2>${tracker(app.redirect ? journey.slice(0, 4) : journey, app.stage)}</section>
    </div>
    <div class="gae-dashboard">
      <aside>${applicationNav(app)}${support(app)}</aside>
      <div class="gae-stack">
        ${app.decision ? decision(app) : ''}
        ${app.international ? `<div class="gae-credential-grid">${nextSteps(app.tasks, app.statuses)}${foreignCredentialEvaluation(app)}</div>` : nextSteps(app.tasks, app.statuses)}
        ${app.redirect ? '' : editorial(app, root, image)}
      </div>
    </div>
  </section>`;
}
