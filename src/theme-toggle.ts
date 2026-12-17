import { createPaletteTransition } from './palette-transition';
import './theme-toggle.css';

type Theme = 'dark' | 'light';
type OrbitTravel = { from: number; to: number };
const motionMs = 1200;
const epsilon = .00001;
const themeAngle = (theme: Theme): number => theme === 'dark' ? -180 : 0;

export function nextSunAngle(current: number, theme: Theme): number {
  if (!Number.isFinite(current)) throw new Error('The sun angle must be finite.');
  const phase = themeAngle(theme);
  return phase + 360 * Math.floor((current - phase + epsilon) / 360);
}

export function unwrapSunAngle(principal: number, travel: OrbitTravel): number {
  if (![principal, travel.from, travel.to].every(Number.isFinite)) throw new Error('Orbit coordinates must be finite.');
  // CSS matrices discard full turns; recover the phase inside the active travel interval.
  const angle = principal + 360 * Math.floor((travel.from - principal + epsilon) / 360);
  return Math.max(travel.to, Math.min(travel.from, angle));
}

export function setupThemeToggle(
  button: HTMLButtonElement, initial: Theme,
  onChange: (theme: Theme) => void, notify: (message: string) => void,
): void {
  const palette = createPaletteTransition(notify);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const forced = matchMedia('(forced-colors: active)');
  let current = initial;
  let travel = { from: themeAngle(initial), to: themeAngle(initial) };
  let timer: ReturnType<typeof setTimeout> | undefined;
  button.className = 'sunrise-toggle';
  button.type = 'button';
  button.innerHTML = `<span class="theme-scene" aria-hidden="true">
    <span class="theme-sky"></span>
    <svg class="theme-stars" width="56" height="32" viewBox="0 0 56 32" fill="currentColor"><circle cx="10" cy="8" r="1"/><circle cx="43" cy="6" r=".8"/><path d="m40 14 1 2 2 1-2 1-1 2-1-2-2-1 2-1Z"/></svg>
    <span class="theme-orbit">
      <svg class="theme-sun" width="20" height="20" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="4" fill="currentColor"/><path d="M12 1v3m0 16v3M1 12h3m16 0h3M4.2 4.2l2.1 2.1m11.4 11.4 2.1 2.1M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/></svg>
      <svg class="theme-moon" width="16" height="16" viewBox="0 0 24 24"><path d="M20.4 15.3A9 9 0 0 1 8.7 3.6a9 9 0 1 0 11.7 11.7Z" fill="currentColor"/></svg>
    </span>
    <svg class="theme-clouds" width="56" height="32" viewBox="0 0 56 32" fill="currentColor"><path d="M1 19h11a2.5 2.5 0 0 0 .3-5 3.6 3.6 0 0 0-6.9-1.2A3.3 3.3 0 0 0 1 19Z"/><path d="M43 16h12a2.6 2.6 0 0 0 .1-5.2 3.5 3.5 0 0 0-6.5-1.5A3.6 3.6 0 0 0 43 16Z"/></svg>
    <svg class="theme-water" width="56" height="12" viewBox="0 0 56 12" fill="none"><path d="M0 3c7-4 12 4 20 0s13 4 21 0 12 2 15 0v9H0Z" fill="currentColor"/><path d="M4 6h10m10 0h7m10 0h9M17 9h10m8 0h6" stroke="#f4f0e8" stroke-opacity=".6" stroke-width=".6" stroke-linecap="round"/></svg>
  </span><span class="theme-toggle-label"></span>`;
  const orbit = button.querySelector<HTMLElement>('.theme-orbit')!;
  button.style.setProperty('--theme-motion-duration', `${motionMs}ms`);

  function sync(): void {
    button.setAttribute('aria-label', `Switch to ${current === 'dark' ? 'light' : 'dark'} theme`);
    button.setAttribute('aria-pressed', String(current === 'dark'));
    button.title = current === 'dark' ? 'Sunrise from the east: switch to light' : 'Sunset in the west: switch to dark';
    button.querySelector('.theme-toggle-label')!.textContent = current === 'dark' ? 'Dark' : 'Light';
  }

  function snap(): void {
    clearTimeout(timer);
    delete button.dataset.motion;
    travel = { from: themeAngle(current), to: themeAngle(current) };
    button.style.setProperty('--theme-orbit-angle', `${travel.to}deg`);
    palette.change(current, false);
  }

  function accessibilityChange(): void {
    if (reduced.matches || forced.matches) snap();
  }
  reduced.addEventListener('change', accessibilityChange);
  forced.addEventListener('change', accessibilityChange);
  sync();
  snap();
  button.addEventListener('click', () => {
    const transition = orbit.getAnimations().find(animation =>
      animation instanceof CSSTransition && animation.transitionProperty === 'transform');
    const matrix = new DOMMatrixReadOnly(getComputedStyle(orbit).transform);
    const from = transition && transition.playState !== 'finished'
      ? unwrapSunAngle(Math.atan2(matrix.b, matrix.a) * 180 / Math.PI, travel) : travel.to;
    current = current === 'dark' ? 'light' : 'dark';
    sync();
    clearTimeout(timer);
    if (reduced.matches || forced.matches) snap();
    else {
      travel = { from, to: nextSunAngle(from, current) };
      button.dataset.motion = current === 'light' ? 'sunrise' : 'sunset';
      orbit.style.transition = 'none';
      button.style.setProperty('--theme-orbit-angle', `${from}deg`);
      void getComputedStyle(orbit).transform;
      orbit.style.removeProperty('transition');
      button.style.setProperty('--theme-orbit-angle', `${travel.to}deg`);
      palette.change(current, true);
      timer = setTimeout(() => { delete button.dataset.motion; }, motionMs + 100);
    }
    onChange(current);
  });
}
