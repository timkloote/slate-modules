export function shell({ root, hub, title, content, scenario, heroTitle, heroIntro }) {
  const home = hub ? './' : '../';
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${title} · Graduate Applicant Experience</title>
  <link rel="stylesheet" href="${root}css/grad-admissions.css">
  <link rel="stylesheet" href="${home}assets/mockups.css">
</head>
<body class="gae">
  <a class="gae-skip gae-sr" href="#applicant-content">Skip to content</a>
  <header class="gae-header" data-module="applicant-shell">
    <div class="gae-brandbar"><div class="gae-wrap"><span class="gae-wordmark">Northeastern University</span></div></div>
    <div class="gae-wrap gae-header-row">
      <a class="gae-brand" href="${home}">Graduate Admissions</a>
      <nav aria-label="Prototype navigation"><a href="${home}"${hub ? ' aria-current="page"' : ''}>Mockup hub</a><a href="${home}reference/">Module reuse reference</a></nav>
    </div>
  </header>
  <main id="applicant-content">
    <section class="gae-hero${hub ? ' gae-hero-hub' : ''}" data-module="applicant-introduction">
      <div class="gae-wrap gae-hero-content">
        <p class="gae-eyebrow">${hub ? 'Slate 2.0 prototype' : `<a href="../">Mockup hub</a> / ${title}`}</p>
        <h1>${heroTitle}</h1><p>${heroIntro}</p>
      </div>
      ${hub ? `<img src="${root}grad-admissions/images/campus-conversation.jpg" alt="">` : ''}
    </section>
    <div class="gae-wrap gae-main">${content}</div>
  </main>
  <footer class="gae-footer" data-module="applicant-footer"><div class="gae-wrap"><strong>Northeastern University</strong><p>Graduate Applicant Experience prototype · Sample records and simulated actions</p></div></footer>
  ${scenario ? `<div class="gae-chat" data-module="ask-ai">
    <button class="gae-chat-launcher" type="button" data-chat-open aria-controls="ask-ai" aria-expanded="false">Ask AI</button>
    <section id="ask-ai" class="gae-card gae-chat-panel" aria-labelledby="ask-ai-title" hidden>
      <div class="gae-chat-heading"><h2 id="ask-ai-title">Ask AI</h2><button type="button" data-chat-close aria-label="Close Ask AI">×</button></div>
      <p>Live chat is unavailable in this prototype.</p>
    </section>
  </div>
  <dialog class="gae-dialog" aria-labelledby="demo-title" data-demo-dialog>
    <div class="gae-chat-heading"><h2 id="demo-title" data-demo-title></h2><form method="dialog"><button aria-label="Close preview">×</button></form></div>
    <p>This action is simulated in the prototype.</p>
  </dialog>
  <script type="module" src="../assets/mockups.js"></script>` : ''}
</body>
</html>`;
}
