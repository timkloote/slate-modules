const selector = document.querySelector('[data-module="application-selector"]');

if (selector) {
  const cards = [...selector.querySelectorAll('[data-select-application]')];
  const panels = [...document.querySelectorAll('[data-application-panel]')];
  const pageSize = 3;
  let start = 0;

  function showPage() {
    if (cards.length <= pageSize) return;

    const selected = cards.find(card => card.getAttribute('aria-pressed') === 'true');
    const otherCards = cards.filter(card => card !== selected);
    const visible = otherCards.slice(start, start + pageSize - 1);
    cards.forEach(card => { card.hidden = card !== selected && !visible.includes(card); });
    selector.querySelector('[data-page-direction="-1"]').disabled = start === 0;
    selector.querySelector('[data-page-direction="1"]').disabled = start + pageSize >= cards.length;
  }

  selector.addEventListener('click', event => {
    const target = event.target.closest('button');
    if (!target) return;

    if (target.hasAttribute('data-page-direction')) {
      start += Number(target.dataset.pageDirection);
      showPage();
      if (target.disabled) selector.querySelector('[data-page-direction]:not(:disabled)')?.focus();
      return;
    }

    const id = target.dataset.selectApplication;
    if (!id) return;
    if (target.getAttribute('aria-pressed') === 'true') return;
    const previouslyVisible = cards.filter(card => !card.hidden && card !== target);
    cards.forEach(card => card.setAttribute('aria-pressed', String(card === target)));
    const remaining = cards.filter(card => card !== target);
    start = Math.min(cards.length - pageSize, remaining.indexOf(previouslyVisible[0]));
    showPage();
    selector.querySelector('[data-selected-status]').textContent = `${target.querySelector('.gae-program').textContent} selected`;
    panels.forEach(panel => { panel.hidden = panel.dataset.applicationPanel !== id; });
  });
}

const launcher = document.querySelector('[data-chat-open]');
const chat = document.getElementById('ask-ai');
const close = chat.querySelector('[data-chat-close]');

function showChat(open) {
  chat.hidden = !open;
  launcher.setAttribute('aria-expanded', String(open));
  (open ? close : launcher).focus();
}

launcher.addEventListener('click', () => showChat(chat.hidden));
close.addEventListener('click', () => showChat(false));
chat.addEventListener('keydown', event => {
  if (event.key === 'Escape') showChat(false);
});

const dialog = document.querySelector('[data-demo-dialog]');
const title = dialog.querySelector('[data-demo-title]');
document.addEventListener('click', event => {
  const trigger = event.target.closest('[data-demo]');
  if (!trigger) return;
  title.textContent = trigger.dataset.demo;
  dialog.showModal();
});
