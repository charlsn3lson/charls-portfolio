(() => {
  const words = ['Python', 'Django', 'REST APIs', 'React', 'JavaScript','Angular'];
  const word = document.querySelector('#rotating-word');
  const pause = document.querySelector('.explorer-pause');
  const next = document.querySelector('.explorer-next');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let index = 0, timer = 0, paused = reduced.matches;
  function showNext() {
    index = (index + 1) % words.length;
    word.textContent = words[index];
    if (!reduced.matches) word.animate([{opacity: .3, transform: 'translateY(5px)'}, {opacity: 1, transform: 'translateY(0)'}], {duration: 280, easing: 'ease-out'});
  }
  function sync() {
    clearInterval(timer);
    pause.setAttribute('aria-pressed', String(paused));
    pause.setAttribute('aria-label', paused ? 'Resume rotating text' : 'Pause rotating text');
    pause.textContent = paused ? '▶' : 'Ⅱ';
    if (!paused && !document.hidden && !reduced.matches) timer = setInterval(showNext, 3000);
  }
  pause.addEventListener('click', () => { paused = !paused; sync(); });
  next.addEventListener('click', () => { showNext(); sync(); });
  reduced.addEventListener('change', () => { paused = reduced.matches; sync(); });
  document.addEventListener('visibilitychange', sync);
  sync();

  const form = document.querySelector('#inquiry-form');
  const status = form.querySelector('.form-status');
  form.addEventListener('submit', event => {
    event.preventDefault();
    if (!form.reportValidity()) return;
    const data = new FormData(form);
    const subject = String(data.get('subject')).trim();
    const body = 'Name: ' + String(data.get('name')).trim() + '\nEmail: ' + String(data.get('email')).trim() + '\n\n' + String(data.get('message')).trim();
    const mail = 'mailto:123charlsnelson@gmail.com?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
    status.textContent = 'Your email app should open with the inquiry. You can also email 123charlsnelson@gmail.com directly.';
    window.location.href = mail;
  });
})();
