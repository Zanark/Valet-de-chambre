type Theme = 'dark' | 'light';
export const paletteFadeMs = 1400;
const coverMs = 350;

export function createPaletteTransition(notify: (message: string) => void) {
  const root = document.documentElement;
  let desired: Theme = 'light';
  let generation = 0;
  let active: { cancel: () => void } | undefined;

  function apply(theme: Theme): void {
    root.dataset.theme = theme;
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'dark' ? '#22221e' : '#f4f0e8');
  }

  function finish(ticket: number): void {
    if (ticket !== generation) return;
    active = undefined;
    delete root.dataset.paletteTransition;
    if (root.dataset.theme !== desired) begin();
  }

  function begin(): void {
    if (active || root.dataset.theme === desired) return;
    const ticket = ++generation;
    root.dataset.paletteTransition = '';
    const veil = document.createElement('div');
    veil.className = 'palette-veil';
    veil.setAttribute('aria-hidden', 'true');
    document.body.append(veil);
    let frame = 0;
    const updateCutout = () => {
      const bounds = document.querySelector('.sunrise-toggle .theme-scene')?.getBoundingClientRect();
      if (!bounds || bounds.bottom <= 0 || bounds.top >= root.clientHeight) {
        veil.style.clipPath = '';
        return;
      }
      const { left, top, right, bottom } = bounds;
      const radius = Math.min(bounds.height / 2, bounds.width / 2, 18);
      const rounded = `path(evenodd, "M 0 0 H ${innerWidth} V ${innerHeight} H 0 Z M ${left + radius} ${top} H ${right - radius} A ${radius} ${radius} 0 0 1 ${right} ${top + radius} V ${bottom - radius} A ${radius} ${radius} 0 0 1 ${right - radius} ${bottom} H ${left + radius} A ${radius} ${radius} 0 0 1 ${left} ${bottom - radius} V ${top + radius} A ${radius} ${radius} 0 0 1 ${left + radius} ${top} Z")`;
      veil.style.clipPath = CSS.supports('clip-path', rounded) ? rounded
        : `polygon(evenodd, 0 0, 100% 0, 100% 100%, 0 100%, 0 0, ${left}px ${top}px, ${left}px ${bottom}px, ${right}px ${bottom}px, ${right}px ${top}px, ${left}px ${top}px)`;
    };
    const scheduleCutout = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(updateCutout);
    };
    const remove = () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('resize', scheduleCutout);
      window.removeEventListener('scroll', scheduleCutout, true);
      veil.remove();
    };
    updateCutout();
    window.addEventListener('resize', scheduleCutout);
    window.addEventListener('scroll', scheduleCutout, true);
    const fail = () => {
      remove();
      if (ticket !== generation) return;
      notify('The page fade could not finish. Your selected theme is still applied.');
      apply(desired);
      finish(ticket);
    };
    let animation: Animation;
    try {
      animation = veil.animate([{ opacity: 0 }, { opacity: 1 }], {
        duration: coverMs, easing: 'ease-in-out', fill: 'forwards',
      });
    } catch {
      fail();
      return;
    }
    active = { cancel: () => { animation.cancel(); remove(); } };
    void animation.finished.then(async () => {
      if (ticket !== generation) return;
      apply(desired);
      const cover = animation;
      animation = veil.animate([{ opacity: 1 }, { opacity: 0 }], {
        duration: paletteFadeMs - coverMs, easing: 'ease-in-out', fill: 'forwards',
      });
      cover.cancel();
      await animation.finished;
      remove();
      finish(ticket);
    }).catch(fail);
  }

  return {
    change(theme: Theme, animate: boolean): void {
      desired = theme;
      if (!animate || document.visibilityState === 'hidden') {
        generation++;
        active?.cancel();
        active = undefined;
        delete root.dataset.paletteTransition;
        apply(theme);
        return;
      }
      begin();
    },
  };
}
