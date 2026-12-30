(() => {
  const cards = [...document.querySelectorAll('.poster-card')];
  const dialog = document.querySelector('#poster-dialog');
  const image = document.querySelector('#poster-large');
  const title = document.querySelector('#poster-title');
  const description = document.querySelector('#poster-description');
  const descriptions = [
    'A patriotic composition using the Indian tricolour, a map silhouette and historic architecture, with bold navy typography on a textured background.',
    'A festive greeting built around expressive lettering, warm red accents and a painted Christmas tree on a vintage car.',
    'A colourful Onam greeting featuring Mahabali, a basket of flowers and Malayalam lettering against a violet background.',
    'A golden Vishu greeting with floral details, expressive lettering and an illustrated Krishna at the centre.'
  ];
  let current = 0, opener = null;
  function show(index) {
    current = (index + cards.length) % cards.length;
    const card = cards[current], thumb = card.querySelector('img');
    image.src = thumb.src;
    image.alt = thumb.alt;
    title.textContent = card.querySelector('strong').textContent + ' · ' + (current + 1) + ' / ' + cards.length;
    description.textContent = descriptions[current];
  }
  cards.forEach((card, index) => card.addEventListener('click', () => {
    opener = card;
    show(index);
    dialog.showModal();
  }));
  document.querySelector('.poster-close').addEventListener('click', () => dialog.close());
  document.querySelector('.poster-prev').addEventListener('click', () => show(current - 1));
  document.querySelector('.poster-next').addEventListener('click', () => show(current + 1));
  dialog.addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft') { event.preventDefault(); show(current - 1); }
    if (event.key === 'ArrowRight') { event.preventDefault(); show(current + 1); }
  });
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
  });
  dialog.addEventListener('close', () => { if (opener) opener.focus(); });
})();
