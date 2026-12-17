import { nightSky } from './sky';

const root = document.documentElement;
const toggles = document.querySelectorAll<HTMLButtonElement>('.motion');
const floating = document.querySelector<HTMLButtonElement>('.floating')!;
const preference = matchMedia('(prefers-reduced-motion: reduce)');
const numbers = document.querySelectorAll<HTMLElement>('[data-count]');
const cover = document.querySelector<HTMLElement>('.cover')!;
const crossing = document.querySelector<HTMLElement>('.crossing')!;
const reader = document.querySelector<HTMLElement>('.reader')!;
const dial = document.querySelector<SVGElement>('.almanac')!;
const markers = dial.querySelectorAll('.dates path');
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
  for (const toggle of toggles) {
    toggle.setAttribute('aria-label', label);
    toggle.title = label;
  }
  document.dispatchEvent(new Event('motionchange'));
  if (!enabled) {
    cancelAnimationFrame(frame);
    renderTotals(1);
  }
}
document.querySelector<HTMLButtonElement>('header .motion')!.hidden = false;
toggles.forEach(toggle=>toggle.addEventListener('click', () => {
  motion(root.classList.contains('paused'));
  trackStory();
}));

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
    dial.style.setProperty('--sun-x',[78,135,231,287][index]+'px');
    dial.style.setProperty('--sun-y',[77,49,49,77][index]+'px');
    markers.forEach((star,i)=>star.classList.toggle('active',i===index));
    moments.forEach((item,i)=>item.classList.toggle('current',i===index));
    last = index;
  }
  const bounds = timeline.getBoundingClientRect();
  const sea = crossing.getBoundingClientRect();
  const scrollLength = Math.max(root.scrollHeight - innerHeight,1);
  const reading = Math.min(1, Math.max(0,scrollY/scrollLength));
  const progress = Math.max(0,Math.min(1,(innerHeight - sea.bottom*.85) / (innerHeight+sea.height*.22)));
  const still=root.classList.contains('paused');
  floating.hidden=scrollY<innerHeight*.64;
  reader.style.transform='scaleX('+reading+')';
  if ((sea.top < innerHeight && sea.bottom > 0) || still) {
    crossing.style.setProperty('--tide', still ? '0%' : (progress * 255 - 62) + '%');
  }
  if (scrollY<cover.offsetHeight*1.2 || still) cover.style.setProperty('--drift', still?'0px':(-scrollY*.075)+'px');
  const fraction = Math.max(0, Math.min(1, (line - bounds.top) / bounds.height));
  timeline.style.setProperty('--progress', String(fraction));
}
motion(!preference.matches);
preference.addEventListener('change', () => { motion(!preference.matches); trackStory(); });
nightSky(cover);
trackStory();
let queued = false;
addEventListener('scroll', () => {
  if (queued) return;
  queued = true;
  requestAnimationFrame(()=>{ queued=false; trackStory(); });
}, { passive: true });
addEventListener('resize', trackStory);
