// card-fan-input.js — keyboard play: 1-9 select/play hand cards, E/Space ends the turn, Esc cancels.
export function attachKeyboardControls(handlers) {
  window.addEventListener('keydown', (event) => {
    if (event.target && ['INPUT', 'TEXTAREA'].includes(event.target.tagName)) return;
    if (event.key >= '1' && event.key <= '9') {
      handlers.playHandIndex(Number(event.key) - 1);
      event.preventDefault();
    } else if (event.key === 'e' || event.key === 'E' || event.key === ' ') {
      handlers.endTurn();
      event.preventDefault();
    } else if (event.key === 'Escape') {
      handlers.cancel();
    } else if (event.key === 'd' || event.key === 'D') {
      handlers.toggleDeck();
    }
  });
}

export function clickTargetFromEvent(event) {
  const el = event.target.closest('[data-action], .card');
  return el;
}
