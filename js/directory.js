/**
 * onlinegames.stream Directory - Web Ports & Digital Exhibits Launcher
 * Navigates cleanly in the same tab without opening unwanted popup windows.
 */

document.addEventListener('DOMContentLoaded', () => {
  const cards = document.querySelectorAll('.directory-card');

  cards.forEach(card => {
    card.removeAttribute('target');
    card.addEventListener('click', (e) => {
      const url = card.getAttribute('data-url') || card.getAttribute('href');
      if (!url || url === '#') return;
      e.preventDefault();
      window.location.assign(url);
    });
  });
});
