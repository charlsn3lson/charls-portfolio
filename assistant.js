// Local portfolio guide. Questions stay in the browser.
(() => {
  const launcher = document.querySelector('.bot-launcher');
  const panel = document.querySelector('.bot-panel');
  const input = document.querySelector('#bot-input');
  const messages = document.querySelector('.bot-messages');
  let greeted = false;
  const answers = [
    { words: /\b(poster|posters|design|designs|freelance|creative)\b/i, text: 'Charls also creates freelance poster designs. Visit Creative Studio to view his Independence Day, Christmas, Onam and Vishu posters.' },
    { words: /\b(cv|resume|résumé|curriculum)\b/i, text: 'You can view or download Charls’ PDF in the Profile & CV section of this portfolio.' },
    { words: /\b(linkedin|github|instagram|social)\b/i, text: 'The Profile & CV section lists Charls’ social profiles when their links are available.' },
    { words: /\b(contact|email|phone|reach|hire|hiring|talk)\b/i, text: 'You can contact Charls at 123charlsnelson@gmail.com or +91 77362 67883. He is based in Kodungallur, Kerala, India.' },
    { words: /\b(projects?|work|portfolio|built|applications?)\b/i, text: 'The portfolio includes a Django full stack application, a PHP and MySQL database application, and responsive frontend projects. Visit the Work section for details.' },
    { words: /\b(experience|internship|intern|job|company|role)\b/i, text: 'Charls worked as a Python Full Stack Developer Intern at Quest Innovative Solutions Pvt. Ltd. in Kochi, building responsive applications and integrating Django REST APIs.' },
    { words: /\b(education|degree|college|study|studied|diploma)\b/i, text: 'Charls earned a bachelor degree at Jyothis College for Advanced Studies, Calicut University (2019–2022), and a diploma in Multimedia and Animation at Smart Media College (2021–2022).' },
    { words: /\b(skills?|stack|technolog(y|ies)|tools?|languages?)\b/i, text: 'Charls works with Python, Django, Django REST Framework, JavaScript, React, Angular, HTML, CSS, PHP, MongoDB and MySQL. He also uses Git and GitHub.' },
    { words: /\b(python|django|backend|api|apis)\b/i, text: 'Charls builds backend application logic and REST APIs with Python, Django and Django REST Framework, including authentication and form handling.' },
    { words: /\b(frontend|front.end|react|angular|javascript|html|css)\b/i, text: 'Charls builds responsive interfaces with HTML, CSS, JavaScript, React and Angular, with a focus on usability and cross-browser compatibility.' },
    { words: /\b(database|databases|mysql|mongodb|php)\b/i, text: 'Charls has worked with MongoDB and MySQL, including database operations, data management and PHP form processing.' },
    { words: /\b(hi|hello|hey|who|about|name)\b/i, text: 'Hi! I’m the portfolio guide for Charls Nelson, a Python full stack developer based in Kerala. Ask me about his skills, projects, experience or contact details.' }
  ];
  function append(text, sender) {
    const message = document.createElement('p');
    message.className = 'bot-message ' + sender;
    message.textContent = text;
    messages.appendChild(message);
    messages.scrollTop = messages.scrollHeight;
  }
  function open() {
    panel.hidden = false;
    launcher.setAttribute('aria-expanded', 'true');
    if (!greeted) {
      append('Hi! Ask me about Charls’ skills, projects, experience or contact details.', 'from-bot');
      greeted = true;
    }
    input.focus();
  }
  function close() {
    panel.hidden = true;
    launcher.setAttribute('aria-expanded', 'false');
    launcher.focus();
  }
  function ask(question) {
    const text = question.trim().slice(0, 250);
    if (!text) return;
    append(text, 'from-user');
    const answer = answers.find(item => item.words.test(text));
    append(answer ? answer.text : 'I can help with Charls’ skills, projects, experience, education and contact details. For anything else, email 123charlsnelson@gmail.com.', 'from-bot');
    input.value = '';
  }
  launcher.addEventListener('click', () => panel.hidden ? open() : close());
  document.querySelector('.bot-close').addEventListener('click', close);
  document.querySelector('.bot-form').addEventListener('submit', event => {
    event.preventDefault();
    ask(input.value);
  });
  document.querySelectorAll('[data-question]').forEach(button => button.addEventListener('click', () => {
    ask(button.dataset.question);
    input.focus();
  }));
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !panel.hidden && !document.querySelector('dialog[open]')) close();
  });
})();

// Cursor lighting is limited to devices with a fine pointer.
(() => {
  const fine = matchMedia('(hover: hover) and (pointer: fine)');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const light = document.querySelector('.cursor-light');
  const ring = document.querySelector('.cursor-ring');
  let x = 0, y = 0, rx = 0, ry = 0, frame = 0, active = false;
  function animate() {
    if (!active) { frame = 0; return; }
    rx += (x - rx) * .24; ry += (y - ry) * .24;
    light.style.transform = 'translate3d(' + x + 'px,' + y + 'px,0)';
    ring.style.transform = 'translate3d(' + rx + 'px,' + ry + 'px,0)';
    if (Math.abs(x-rx) + Math.abs(y-ry) > .3) frame = requestAnimationFrame(animate);
    else frame = 0;
  }
  document.addEventListener('pointermove', event => {
    if (!fine.matches || reduced.matches || event.pointerType === 'touch') return;
    x = event.clientX; y = event.clientY;
    if (!active) { rx = x; ry = y; active = true; }
    document.body.classList.add('cursor-active');
    if (!frame) frame = requestAnimationFrame(animate);
  }, { passive: true });
  document.addEventListener('pointerover', event => {
    document.body.classList.toggle('cursor-on-link', !!event.target.closest('a, button, canvas, input'));
  });
  function hide() {
    active = false;
    document.body.classList.remove('cursor-active', 'cursor-on-link');
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
  }
  document.documentElement.addEventListener('pointerleave', hide);
  window.addEventListener('blur', hide);
  reduced.addEventListener('change', hide);
  fine.addEventListener('change', hide);
})();
