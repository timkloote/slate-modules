import { scenarios } from './scenarios.js';
import { shell } from './modules/shell.js';

export const data = { permalink: 'graduate-applicant-experience/index.html' };

const modules = [
  ['Entry and account', 'Public entry, pre-application guidance, account navigation, and the empty application state.'],
  ['Application overview', 'Application selector, details, journey, contextual navigation, and next steps.'],
  ['Decisions and international requirements', 'Decision and award, alternative program, and Foreign Credential Evaluation.'],
  ['Resources and support', 'Community and events, support and requests, and Ask AI.'],
];

export default function () {
  return shell({
    root: '../',
    hub: true,
    title: 'Mockup hub',
    heroTitle: 'Graduate Applicant Experience',
    heroIntro: 'Explore seven applicant scenarios, from first sign-in through admission and alternative program guidance.',
    content: `<section aria-labelledby="scenarios-heading">
      <div class="gae-section-head"><h2 id="scenarios-heading">Applicant scenarios</h2><a href="reference/">Review existing Slate modules <span aria-hidden="true">→</span></a></div>
      <div class="gae-scenario-grid">${scenarios.map(({ slug, title, image, description }) => `
        <article class="gae-card gae-scenario-card">
          <a href="${slug}/"><img src="../grad-admissions/images/${image}" alt="" loading="lazy"><div><h3>${title} <span aria-hidden="true">↗</span></h3><p>${description}</p></div></a>
        </article>`).join('')}</div>
    </section>
    <section class="gae-module-index" aria-labelledby="modules-heading">
      <h2 id="modules-heading">Prototype modules</h2>
      <dl class="gae-module-grid">${modules.map(([label, details]) => `<div class="gae-card"><dt>${label}</dt><dd>${details}</dd></div>`).join('')}</dl>
    </section>`,
  });
}
