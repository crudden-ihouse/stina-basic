const root = document.documentElement;
const toggle = document.querySelector<HTMLButtonElement>('.motion')!;
const preference = matchMedia('(prefers-reduced-motion: reduce)');
const numbers = document.querySelectorAll<HTMLElement>('[data-count]');
let frame = 0;
let counted = false;

function renderTotals(progress: number) {
  for (const number of numbers) {
    const value = Number(number.dataset.count);
    number.textContent = Math.round(value * progress).toLocaleString('en-US');
  }
}

function motion(enabled: boolean) {
  root.classList.toggle('paused', !enabled);
  const label = enabled ? 'Pause motion' : 'Play motion';
  toggle.setAttribute('aria-label', label);
  toggle.title = label;
  if (!enabled) {
    cancelAnimationFrame(frame);
    renderTotals(1);
  }
}
motion(!preference.matches);
toggle.hidden = false;
toggle.addEventListener('click', () => motion(root.classList.contains('paused')));
preference.addEventListener('change', () => motion(!preference.matches));

const observer = new IntersectionObserver(entries => {
  for (const entry of entries) {
    if (!entry.isIntersecting) continue;
    entry.target.classList.add('visible');
    observer.unobserve(entry.target);
    if (!entry.target.matches('.numbers') || counted) continue;
    counted = true;
    if (root.classList.contains('paused')) continue;
    const start = performance.now();
    function count(now: number) {
      const t = Math.min(1, Math.max(0, (now - start) / 1450));
      renderTotals(1 - (1 - t) ** 3);
      if (t < 1) frame = requestAnimationFrame(count);
    }
    frame = requestAnimationFrame(count);
  }
}, { threshold: .08 });
document.querySelectorAll('.reveal, .numbers').forEach(item => observer.observe(item));
root.classList.add('enhanced');

const moments = Array.from(document.querySelectorAll<HTMLElement>('.moment'));
const dates = document.querySelectorAll<HTMLAnchorElement>('.guide a');
const timeline = document.querySelector<HTMLElement>('.timeline')!;
let last = -1;
function trackStory() {
  const line = innerHeight * .45;
  let index = 0;
  moments.forEach((moment, i) => {
    if (moment.getBoundingClientRect().top <= line) index = i;
  });
  if (last !== index) {
    dates[last]?.removeAttribute('aria-current');
    dates[index].setAttribute('aria-current', 'location');
    last = index;
  }
  const bounds = timeline.getBoundingClientRect();
  const fraction = Math.max(0, Math.min(1, (line - bounds.top) / bounds.height));
  timeline.style.setProperty('--progress', String(fraction));
}
trackStory();
addEventListener('scroll', trackStory, { passive: true });
addEventListener('resize', trackStory);
