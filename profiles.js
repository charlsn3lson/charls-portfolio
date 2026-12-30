// Add your full profile URLs between the quotes. Empty profiles stay disabled.
const socialProfiles = {
  linkedin: 'https://www.linkedin.com/in/charlsnelson/',
  github: 'https://github.com/charlsn3lson',
  instagram: 'https://www.instagram.com/charlsn3lson'
};
document.querySelectorAll('[data-profile]').forEach(link => {
  const url = socialProfiles[link.dataset.profile];
  if (!url) return;
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return;
    link.href = parsed.href;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.removeAttribute('aria-disabled');
  } catch {}
});
