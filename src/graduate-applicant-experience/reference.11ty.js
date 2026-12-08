import { escapeHtml, inventory } from '../../scripts/simulator.js';

export const data = { permalink: 'graduate-applicant-experience/reference/index.html' };

const scenarios = [
  ['Signed out', 'Create account, log in, and get pre-application guidance.', 'Build the public entry. Confirm the Slate sign-in and account creation destinations. The Main View header offers signed-in account actions for reference.', 'main-view/04'],
  ['Signed in · no applications', 'Start a first application, with account creation shown as complete.', 'Build the empty state and confirm the start-application destination for first-time users. The existing apply-to-another-program part supplies a related pattern. The audited Unsubmitted Applications welcome part is marked deleted.', 'options/08', 'unsubmitted-applications/01'],
  ['Submitted · awaiting materials', 'Show one application, outstanding materials, and receipt status.', 'Adapt the pre-decision information and status banner. Reuse the existing checklist and upload behavior where the selected application and material eligibility match. Build the applicant-managed task list.', 'main-view/06', 'main-view/105', 'main-view/121', 'main-view/124'],
  ['Three applications · conditional admit selected', 'Switch applications and show the conditional letter, possible award, and outstanding conditions.', 'Adapt the selector, conditional messaging, and letter presentation. Confirm offer conditions, credential verification, and when the enrollment action becomes available.', 'main-view/55', 'main-view/91', 'main-view/92', 'letters/03', 'main-view/29'],
  ['Five applications · FCE case selected', 'Page through applications and show credential evaluation alongside the selected application’s next steps.', 'Adapt the submitted and unsubmitted selectors to the card layout. Reuse FCE stage variants behind the overview card and resolve the selected application’s international requirements destination.', 'main-view/55', 'main-view/56', 'fce-evaluation-status/08', 'fce-evaluation-status/13'],
  ['Admitted · offer available', 'Show the official offer, award, remaining materials, and enrollment actions.', 'Reuse supported letter, award, checklist, and offer-reply behavior. Adapt the admitted summary and determine which enrollment and funding actions appear for the application.', 'main-view/10', 'letters/03', 'main-view/29', 'main-view/95', 'options/03', 'enrollment-module/03'],
  ['Denied · alternative program suggested', 'Show the official decision, a shorter journey, and an alternative program.', 'Reuse published letter access and adapt post-deny messaging. Build the recommendation card and confirm the source of the suggested program, the rationale, and its apply destination.', 'main-view/15', 'letters/03', 'main-view/57', 'options/08'],
];

const areas = [
  ['Application context and navigation', 'Adapt', 'Use the submitted and unsubmitted selectors as references for application identity and resume links. Build cards, pagination, and contextual tabs. Switching applications should update details, tasks, letters, and FCE together.', 'main-view/55', 'main-view/56', 'main-view/124', 'main-view/125', 'information/03'],
  ['Application journey', 'Build', 'Build Started → Submitted → Review → Decision → Enroll → Registered, with the shorter path shown in the deny scenario. The existing progress draft is a design reference. Confirm milestone and terminal-state rules, including an authoritative registration signal.', 'main-view/32'],
  ['What’s next and upload materials', 'Adapt', 'Keep applicant-managed task completion separate from Slate receipt and verification. Reuse checklist and uploader behavior with application scoping and upload eligibility checks. Confirm whether applicant tasks persist and where.', 'main-view/105', 'main-view/95', 'main-view/121', 'materials-checklist/05'],
  ['Decisions, costs, and enrollment', 'Reuse and adapt', 'Keep Slate letter access, eligible award and payment actions, and offer reply workflows where supported. Build their overview cards and tab layout. Verify publication, college and campus exceptions, conditional eligibility, deposit and waiver behavior.', 'letters/03', 'main-view/29', 'main-view/67', 'options/03', 'enrollment-module/03'],
  ['International requirements', 'Reuse and adapt', 'Use FCE status and eligible checklist detail for credential evaluation. Verify the scope of the wider International requirements tab, including any campus-specific immigration or language content.', 'fce-evaluation-status/07', 'fce-evaluation-status/24', 'main-view/72', 'main-view/81'],
  ['Support and requests', 'Reuse and adapt', 'Connect the new sidebar and request navigation to approved support and transaction flows. Confirm contact routing by college. The Jill module is a reference for the current chat integration. Confirm whether it serves the proposed Ask AI experience. Place the Ask AI close button at the far right of the panel header.', 'main-view/127', 'options/09', 'transactions/03', 'main-view/03'],
  ['Community, video, and events', 'Build', 'Use college welcome modules as content leads. Build the editorial cards and confirm the source and ownership of program and campus content, video, events, and admitted-student resources.', 'main-view/117', 'main-view/119'],
];

export default function () {
  const { views } = inventory();
  const all = views.flatMap(view => view.modules);
  const sources = new Map(all.filter(module => module.source).map(module => [
    module.source.match(/^src\/modules\/([^/]+\/\d+)-/)[1], module,
  ]));
  const reviewLink = module =>
    `<a href="../../modules/?part=${encodeURIComponent(module.partId)}">${escapeHtml(module.name)}</a>`;
  const references = keys => `<ul class="references">${keys.map(key => {
    const module = sources.get(key);
    if (!module) throw new Error(`Unknown applicant experience reference: ${key}`);
    return `<li>${reviewLink(module)}</li>`;
  }).join('')}</ul>`;
  const fce = views.find(view => view.slug === 'fce-evaluation-status').modules;
  const fileName = index => `saved_resource${index ? `(${index})` : ''}.html`;

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Slate 2.0 Graduate Applicant Experience · Module reuse reference</title>
<style>
  :root { color-scheme: light; --ink: #201c1d; --muted: #575055; --line: #ded7d8; --paper: #faf8f7; --accent: #9e1730; }
  * { box-sizing: border-box; }
  body { margin: 0; background: var(--paper); color: var(--ink); font: 1rem/1.55 system-ui, sans-serif; }
  header, main, footer { max-width: 75rem; padding: 2rem clamp(1rem, 5vw, 4rem); margin: auto; }
  header { padding-top: 3rem; padding-bottom: 1rem; }
  h1, h2 { font-family: Georgia, serif; font-weight: 500; line-height: 1.08; margin: 0 0 1rem; }
  h1 { font-size: clamp(2.5rem, 6vw, 4.75rem); max-width: 17ch; }
  h2 { font-size: clamp(1.8rem, 4vw, 2.55rem); }
  h3 { font-size: 1.05rem; margin: 0 0 .45rem; }
  p { margin: 0 0 .85rem; }
  a { color: var(--accent); text-underline-offset: .18em; }
  a:focus-visible, summary:focus-visible { outline: 2px solid var(--accent); outline-offset: 4px; }
  nav { display: flex; flex-wrap: wrap; gap: .5rem 1.25rem; margin-top: 1.5rem; }
  .eyebrow, .decision { color: var(--accent); font-weight: 700; }
  .lead { font-size: 1.15rem; max-width: 66ch; }
  main > section { border-top: 1px solid var(--line); padding: 2rem 0; }
  .grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 19rem), 1fr)); gap: 1rem; }
  .card { border: 1px solid var(--line); background: #fff; padding: 1.15rem; }
  .callout { border-left: .25rem solid var(--accent); padding: .2rem 0 .2rem 1.15rem; margin-bottom: 1.25rem; max-width: 85ch; }
  .file, .meta, footer { color: var(--muted); font-size: .875rem; }
  .references { padding-left: 1.15rem; margin: .5rem 0 0; }
  details { border-bottom: 1px solid var(--line); padding: .6rem 0; }
  summary { cursor: pointer; font-weight: 650; }
  .inventory { columns: 2 26rem; padding-left: 1.5rem; }
  .inventory li { break-inside: avoid; margin: 0 0 .35rem; }
  @media print { nav { display: none; } header, main, footer { padding: 1rem 0; } .card { break-inside: avoid; } }
</style>
</head>
<body>
<header>
  <p class="eyebrow">Module reuse reference</p>
  <h1>Slate 2.0 Graduate Applicant Experience</h1>
  <p class="lead">Build the new applicant experience as its own project. Use the existing Slate module library to carry forward proven workflows, including Foreign Credential Evaluation, and build the overview, navigation, and application journey around them.</p>
  <nav aria-label="On this page"><a href="../">Mockup hub</a><a href="#mockups">Seven mockups</a><a href="#fce">FCE tracker</a><a href="#reuse">Reuse by feature</a><a href="#boundary">Project boundary</a><a href="#inventory">Audited inventory</a></nav>
</header>
<main>
  <section id="mockups">
    <h2>Seven mockups, seven applicant scenarios</h2>
    <p>The HTML mockups show illustrative records and simulated interactions. Their labels and controls describe the proposed experience. Slate eligibility, publication, and access rules need confirmation before implementation.</p>
    <div class="grid">${scenarios.map(([title, shown, assessment, ...keys], index) => `<article class="card">
      <p class="file"><code>${fileName(index)}</code></p><h3>${title}</h3><p>${shown}</p><p>${assessment}</p>${references(keys)}
    </article>`).join('')}</div>
  </section>
  <section id="fce">
    <h2>Foreign Credential Evaluation</h2>
    <div class="callout"><p><strong>Reuse the Slate tracker states and adapt the display.</strong> In <code>saved_resource(4).html</code>, the selected Toronto application shows a condensed FCE card with Step 2 highlighted and an International requirements call to action. Its generic five markers leave the underlying branch open.</p>
    <p>Use the existing four-stage and five-stage variants to drive the card. The additional-documents branch includes an action-needed stage. Keep its instructions and checklist accessible. The overall application journey and final review of academic credentials each have their own status.</p></div>
    <div class="grid">
      <article class="card"><h3>Tracker parts</h3><p>Part numbers below refer to the FCE Evaluation Status view. Part 08 covers Stage 1. Parts 09–12 cover the no-additional-documents branch, including its inactive variant. Parts 13–17 cover the additional-documents branch, including its inactive variant.</p>
        <details><summary>Open all ten variants</summary><ol start="8">${fce.filter(module => module.order >= 8 && module.order <= 17).map(module => `<li>${reviewLink(module)}</li>`).join('')}</ol></details>
        <p class="meta">Presentation reference <code>src/scss/_fce-tracker.scss</code></p>
      </article>
      <article class="card"><h3>Overview and detail</h3><p>Render a compact current stage and action cue on Overview. Use International requirements for the full stage explanation, checklist, applicant-facing comments, and FAQ. Verify the destination and Slate widget configuration.</p>${references(['fce-evaluation-status/07', 'fce-evaluation-status/20', 'fce-evaluation-status/21', 'fce-evaluation-status/22', 'fce-evaluation-status/24'])}</article>
      <article class="card"><h3>Slate validation</h3><p>Confirm eligibility, bin and checklist rules, inactive-state behavior, and which variant wins if several rules match. Verify that switching applications refreshes FCE and that a noneligible application follows its approved visibility rule.</p>${references(['fce-evaluation-status/04', 'fce-evaluation-status/05', 'main-view/94'])}</article>
    </div>
  </section>
  <section id="reuse">
    <h2>Reuse by feature</h2>
    <div class="grid">${areas.map(([title, decision, summary, ...keys]) => `<article class="card"><p class="decision">${decision}</p><h3>${title}</h3><p>${summary}</p>${references(keys)}
      ${title === 'Application journey' ? '<p><a href="../../drafts/application-progress/">Existing application progress concept</a></p>' : ''}
    </article>`).join('')}</div>
  </section>
  <section id="boundary">
    <h2>Project boundary</h2>
    <p><code>src/graduate-applicant-experience/</code> houses this reference and provides a starting directory for the new experience. Keep its shell and application routes together there. Use <code>src/modules/</code> for modern part source, <code>src/legacy/modules/</code> for comparison, and the simulator audit for stable part IDs and status.</p>
    <p>Start with a selected-application overview and an FCE card, then validate switching among submitted, unsubmitted, FCE-eligible, and noneligible applications. Check letter publication and enrollment eligibility in Slate before enabling any applicant actions.</p>
    <p><a href="../../handoff/">2027 portal handoff guide</a></p>
  </section>
  <section id="inventory">
    <h2>Audited inventory</h2>
    <p>The shared audit contains <strong>${all.length} modules across ${views.length} views</strong>. Use each entry to open its source comparison in the module library. Audit status provides context for reuse, and deleted entries are historical references.</p>
    <p><a href="../../modules/">Search the module library</a></p>
    ${views.map(view => `<details>
      <summary>${escapeHtml(view.name)} <span class="meta">· ${view.modules.length} modules · ${escapeHtml(view.status)} view</span></summary>
      <ol class="inventory">${view.modules.map(module => `<li>${reviewLink(module)} <span class="meta">· ${escapeHtml(module.deleted ? 'Deleted' : module.status)}</span></li>`).join('')}</ol>
    </details>`).join('')}
  </section>
</main>
<footer>Source material includes the seven supplied desktop HTML mockups and the repository’s Slate audit, module sources, and handoff notes.</footer>
</body>
</html>`;
}
