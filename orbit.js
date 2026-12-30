// Move the skill buttons along two tilted elliptical paths.
(() => {
  const orbit = document.querySelector('.skill-orbit');
  const nodes = [...orbit.querySelectorAll('.orbit-node')];
  const pause = document.querySelector('.orbit-pause');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const phases = [Math.PI, 0, Math.PI * .72, Math.PI * .28];
  const paths = [-.38, -.38, .38, .38];
  let paused = reduced.matches, hovering = false, focused = false, visible = true;
  let frame = 0, last = 0, elapsed = 0;
  function position() {
    const w = orbit.clientWidth, h = orbit.clientHeight;
    nodes.forEach((node, i) => {
      const t = phases[i] + elapsed * (i < 2 ? .00032 : -.00026);
      const angle = paths[i], x = Math.cos(t) * w * .34, y = Math.sin(t) * h * .22;
      node.style.left = (w / 2 + x * Math.cos(angle) - y * Math.sin(angle)) + 'px';
      node.style.top = (h / 2 + x * Math.sin(angle) + y * Math.cos(angle)) + 'px';
    });
  }
  function tick(time) {
    frame = 0;
    if (paused || reduced.matches || hovering || focused || !visible || document.hidden) { last = 0; return; }
    if (last) elapsed += Math.min(time - last, 50);
    last = time;
    position();
    frame = requestAnimationFrame(tick);
  }
  function sync() {
    if (frame) cancelAnimationFrame(frame);
    frame = 0; last = 0;
    pause.textContent = paused ? 'Resume orbit' : 'Pause orbit';
    pause.setAttribute('aria-pressed', String(paused));
    pause.disabled = reduced.matches;
    position();
    if (!paused && !reduced.matches && !hovering && !focused && visible && !document.hidden) frame = requestAnimationFrame(tick);
  }
  pause.addEventListener('click', () => { paused = !paused; sync(); });
  orbit.addEventListener('pointerenter', () => { hovering = true; sync(); });
  orbit.addEventListener('pointerleave', () => { hovering = false; sync(); });
  orbit.addEventListener('focusin', () => { focused = true; sync(); });
  orbit.addEventListener('focusout', event => {
    if (!orbit.contains(event.relatedTarget)) { focused = false; sync(); }
  });
  reduced.addEventListener('change', () => { paused = reduced.matches; sync(); });
  document.addEventListener('visibilitychange', sync);
  window.addEventListener('resize', position);
  if ('IntersectionObserver' in window) new IntersectionObserver(entries => {
    visible = entries[0].isIntersecting; sync();
  }).observe(orbit);
  sync();
})();
