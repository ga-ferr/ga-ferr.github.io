/* The small menu that appears after the opening, and the chart of 162 records. Everything reads fine without this file. */
const bar = document.querySelector('.bar'), opening = document.querySelector('.hero,.head');
if (bar && opening) new IntersectionObserver(e => { const show = !e[0].isIntersecting; bar.classList.toggle('on', show); bar.inert = !show; }).observe(opening);
document.querySelectorAll('.ribs').forEach(fig => {
  const strip = fig.querySelector('.strip'), keys = [...fig.querySelectorAll('.key li')];
  const pick = g => { fig.dataset.on = g ?? ''; keys.forEach((k, i) => k.classList.toggle('on', String(i) === g)); strip.querySelectorAll('i').forEach(r => r.classList.toggle('off', g != null && r.dataset.g !== g)); };
  strip.addEventListener('pointerover', e => e.target.dataset.g && pick(e.target.dataset.g));
  strip.addEventListener('click', e => e.target.dataset.g && pick(e.target.dataset.g));
  fig.addEventListener('pointerleave', () => pick(null));
  keys.forEach((k, i) => { const b = k.querySelector('button'); b.addEventListener('pointerenter', () => pick(String(i))); b.addEventListener('focus', () => pick(String(i))); b.addEventListener('blur', () => pick(null)); b.addEventListener('click', () => pick(String(i))); });
});
