const themeButton = document.querySelector('.theme-toggle');
function setTheme(theme) {
  document.documentElement.dataset.theme = theme;
  const next = theme === 'dark' ? 'light' : 'dark';
  themeButton.setAttribute('aria-label', 'Switch to ' + next + ' mode');
  themeButton.title = 'Switch to ' + next + ' mode';
  document.querySelector('meta[name="theme-color"]').content = theme === 'dark' ? '#101012' : '#f5f5f7';
  try { localStorage.setItem('charls-theme', theme); } catch {}
}
let savedTheme = 'dark';
try {
  const preference = localStorage.getItem('charls-theme');
  if (preference === 'light' || preference === 'dark') savedTheme = preference;
} catch {}
setTheme(savedTheme);
themeButton.addEventListener('click', () => {
  setTheme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark');
});

const menu = document.querySelector('.menu');
const nav = document.querySelector('#navigation');
function setMenu(open) {
  menu.setAttribute('aria-expanded', String(open));
  nav.classList.toggle('open', open);
}
menu.addEventListener('click', () => setMenu(menu.getAttribute('aria-expanded') !== 'true'));
nav.querySelectorAll('a').forEach(link => link.addEventListener('click', () => setMenu(false)));

const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
const modelHost = document.querySelector('.sculpture');
document.querySelectorAll('button[data-model]').forEach(button => {
  button.addEventListener('click', () => {
    modelHost.dataset.model = button.dataset.model;
    document.querySelectorAll('button[data-model]').forEach(item => {
      item.setAttribute('aria-pressed', String(item === button));
    });
    modelHost.dispatchEvent(new CustomEvent('modelchange', { detail: button.dataset.model }));
  });
});
// Rotate the layered browser scene with pointer or keyboard input.
const modelCanvas = document.querySelector('#sculpture-canvas');
let sceneDrag = false, sceneX = 0, sceneY = 0, sceneRX = 0, sceneRY = 0;
function updateScene() {
  modelHost.style.setProperty('--scene-rx', sceneRX + 'deg');
  modelHost.style.setProperty('--scene-ry', sceneRY + 'deg');
}
modelHost.addEventListener('modelchange', () => {
  sceneRX = 0; sceneRY = 0; updateScene();
  modelCanvas.setAttribute('aria-label', 'Drag or use arrow keys to rotate the ' + (modelHost.dataset.model === 'web' ? 'web development' : 'Python') + ' model');
});
modelCanvas.addEventListener('pointerdown', event => {
  if (modelHost.dataset.model !== 'web') return;
  sceneDrag = true; sceneX = event.clientX; sceneY = event.clientY;
  modelCanvas.setPointerCapture(event.pointerId);
});
modelCanvas.addEventListener('pointermove', event => {
  if (!sceneDrag || motion.matches) return;
  sceneRY = Math.max(-55, Math.min(55, sceneRY + (event.clientX - sceneX) * .3));
  sceneRX = Math.max(-45, Math.min(45, sceneRX - (event.clientY - sceneY) * .3));
  sceneX = event.clientX; sceneY = event.clientY; updateScene();
});
['pointerup', 'pointercancel', 'lostpointercapture'].forEach(type => modelCanvas.addEventListener(type, () => { sceneDrag = false; }));
modelCanvas.addEventListener('keydown', event => {
  if (modelHost.dataset.model !== 'web') return;
  const moves = { ArrowLeft: [0,-5], ArrowRight: [0,5], ArrowUp: [-5,0], ArrowDown: [5,0] };
  if (!moves[event.key]) return;
  event.preventDefault();
  sceneRX = Math.max(-45, Math.min(45, sceneRX + moves[event.key][0]));
  sceneRY = Math.max(-55, Math.min(55, sceneRY + moves[event.key][1]));
  updateScene();
});
document.querySelector('#reset-sculpture').addEventListener('click', () => { sceneRX = 0; sceneRY = 0; updateScene(); });
const skillInfo = {
  python: ['Python', 'Backend logic, application development and data processing.'],
  django: ['Django', 'Web applications, authentication and REST APIs with Django REST Framework.'],
  react: ['React', 'Reusable components and responsive user interfaces.'],
  data: ['Databases', 'Data management and application integration with MongoDB and MySQL.']
};
document.querySelectorAll('.orbit-node').forEach(node => {
  node.addEventListener('click', () => {
    const [title, copy] = skillInfo[node.dataset.skill];
    document.querySelector('#skill-title').textContent = title;
    document.querySelector('#skill-copy').textContent = copy;
    document.querySelectorAll('.orbit-node').forEach(item => item.setAttribute('aria-pressed', String(item === node)));
  });
});
if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
  document.querySelectorAll('.project-image').forEach(image => {
    const visual = image.firstElementChild;
    image.addEventListener('pointermove', event => {
      if (motion.matches) return;
      const rect = image.getBoundingClientRect();
      image.style.setProperty('--glow-x', ((event.clientX - rect.left) / rect.width * 100) + '%');
      image.style.setProperty('--glow-y', ((event.clientY - rect.top) / rect.height * 100) + '%');
      visual.classList.add('interactive-visual');
      visual.style.setProperty('--rx', ((event.clientY - rect.top) / rect.height - .5) * -15 + 'deg');
      visual.style.setProperty('--ry', ((event.clientX - rect.left) / rect.width - .5) * 18 + 'deg');
    });
    image.addEventListener('pointerleave', () => {
      visual.style.setProperty('--rx', '0deg');
      visual.style.setProperty('--ry', '0deg');
    });
  });
}
const sculpture = document.querySelector('.sculpture');
if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
  sculpture.addEventListener('pointermove', event => {
    if (motion.matches) return;
    const rect = sculpture.getBoundingClientRect();
    sculpture.style.setProperty('--parallax-x', ((event.clientX - rect.left) / rect.width - .5) * 24 + 'px');
    sculpture.style.setProperty('--parallax-y', ((event.clientY - rect.top) / rect.height - .5) * 16 + 'px');
  });
  sculpture.addEventListener('pointerleave', () => {
    sculpture.style.setProperty('--parallax-x', '0px');
    sculpture.style.setProperty('--parallax-y', '0px');
  });
}

if ('IntersectionObserver' in window && !motion.matches) {
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('shown');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: .12 });
  document.querySelectorAll('.reveal').forEach(element => observer.observe(element));
  document.documentElement.classList.add('motion-ready');
  motion.addEventListener('change', () => {
    if (motion.matches) document.documentElement.classList.remove('motion-ready');
  });
}

const projects = [
  { title: 'Full Stack Web Application', copy: 'Designed a Django application with backend business logic, authentication, form handling and database operations. The responsive interface focuses on usability and accessibility.', tags: ['Python', 'Django', 'HTML', 'CSS', 'JavaScript'] },
  { title: 'Database-Driven Application', copy: 'Built a PHP and MySQL application for dynamic data management, including create, read, update and delete operations, form processing and database connectivity.', tags: ['PHP', 'MySQL', 'CRUD'] },
  { title: 'Web Development Projects', copy: 'Developed responsive websites with clean layouts and interactive features. Worked with JavaScript, jQuery, Angular and React to support cross-browser usability.', tags: ['HTML', 'CSS', 'JavaScript', 'Angular', 'React'] }
];
const dialog = document.querySelector('#project-dialog');
document.querySelectorAll('[data-project]').forEach(button => button.addEventListener('click', () => {
  const project = projects[Number(button.dataset.project)];
  document.querySelector('#dialog-title').textContent = project.title;
  document.querySelector('#dialog-copy').textContent = project.copy;
  document.querySelector('#dialog-tags').replaceChildren(...project.tags.map(tag => {
    const span = document.createElement('span');
    span.textContent = tag;
    return span;
  }));
  dialog.showModal();
}));
document.querySelector('.close').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', event => {
  if (event.target !== dialog) return;
  const rect = dialog.getBoundingClientRect();
  if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
});
document.querySelector('#year').textContent = new Date().getFullYear();
