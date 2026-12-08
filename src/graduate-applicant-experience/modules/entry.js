import { nextSteps } from './application.js';
import { action, editorial, support } from './shared.js';

export function signedOut(root) {
  return `<div class="gae-entry" data-module="public-entry">
    <div class="gae-entry-options">
      <section class="gae-card"><p class="gae-eyebrow">First-time users</p><h2>Create an account</h2><p>Start your graduate application by creating an account.</p><a class="gae-button" href="../no-applications/">Create an account <span aria-hidden="true">→</span></a></section>
      <section class="gae-card"><p class="gae-eyebrow">Returning users</p><h2>Welcome back.</h2><p>Log in to continue an application or check its status.</p><a class="gae-button gae-secondary" href="../awaiting-materials/">Log in <span aria-hidden="true">→</span></a></section>
    </div>
    <img src="${root}grad-admissions/images/tree-lined-walk.jpg" alt="" class="gae-entry-photo">
    <section class="gae-card" data-module="pre-application-guidance"><h2>Before you apply</h2><p>Review program eligibility, application requirements, and any applicable fees.</p>${action('Explore Northeastern graduate programs')}${action('Application instructions')}</section>
    ${support()}
  </div>`;
}

export function emptyState(root) {
  return `<div class="gae-dashboard">
    <aside>
      <nav aria-label="Account navigation" class="gae-card gae-section-nav" data-module="account-navigation"><a href="#start">Overview</a>${action('My Account')}</nav>
      ${support()}
    </aside>
    <div class="gae-stack">
      <section class="gae-card gae-empty" data-module="empty-application-state" id="start"><p class="gae-eyebrow">Your applications (0)</p>
        <h2>Start your application.</h2><p>Choose the graduate program you’d like to apply to and begin your application.</p>${action('Start an application', true)}</section>
      ${nextSteps(['Choose a graduate program and start your application'], [['Account created', 'Complete', true]])}
      ${editorial(null, root, 'campus-walk.jpg')}
    </div>
  </div>`;
}
