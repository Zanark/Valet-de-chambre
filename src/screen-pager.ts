type Options = { page?: number; changed?: (page: number) => void; flatten?: boolean };

export class ScreenPager {
  private units: HTMLElement[] = [];
  private pages: HTMLElement[][] = [];
  private page: number;
  private observer: ResizeObserver;
  private frame = 0;
  private disposed = false;

  constructor(private host: HTMLElement, private controls: HTMLElement, private options: Options = {}) {
    this.page = options.page ?? 0;
    this.collect(host, options.flatten ?? false);
    this.units.forEach(unit => unit.classList.add('screen-unit'));
    this.observer = new ResizeObserver(() => {
      cancelAnimationFrame(this.frame);
      this.frame = requestAnimationFrame(() => this.layout());
    });
    this.observer.observe(host);
    controls.addEventListener('click', this.click);
    controls.addEventListener('change', this.change);
    host.addEventListener('load', this.imageChange, true);
    host.addEventListener('error', this.imageChange, true);
    this.layout();
    if (document.fonts.status !== 'loaded') void document.fonts.ready.then(() => this.layout());
  }

  private collect(parent: HTMLElement, flatten: boolean): void {
    const atomic = '.board-stage,.tool-look,.board-comparison,.actual-comparison,.swatches,.candidate-photo';
    for (const child of [...parent.children]) {
      if (!(child instanceof HTMLElement)) continue;
      if (flatten && child instanceof HTMLDetailsElement) {
        const section = document.createElement('section');
        section.className = `${child.className} paged-flow`;
        section.append(...child.childNodes);
        child.replaceWith(section);
        this.collect(section, true);
      } else if (flatten && child.tagName === 'SUMMARY') {
        const heading = document.createElement('h4');
        heading.textContent = child.textContent; heading.id = child.id;
        child.replaceWith(heading); this.units.push(heading);
      } else if (flatten && ['DIV', 'SECTION', 'ARTICLE', 'FORM', 'DETAILS', 'UL'].includes(child.tagName)
        && !child.matches(atomic) && child.children.length) {
        child.classList.add('paged-flow');
        if (child instanceof HTMLDetailsElement) child.open = true;
        this.collect(child, true);
      } else if (flatten && child.tagName === 'P' && !child.childElementCount && (child.textContent?.length ?? 0) > 360) {
        const words = child.textContent!.match(/\S{1,260}/gu) ?? [], chunks: string[] = [];
        for (const word of words) {
          if (!chunks.length || chunks[chunks.length - 1].length + word.length > 260) chunks.push(word);
          else chunks[chunks.length - 1] += ` ${word}`;
        }
        for (const chunk of chunks) {
          const part = child.cloneNode(false) as HTMLElement; part.removeAttribute('id');
          part.textContent = chunk; child.before(part); this.units.push(part);
        }
        child.remove();
      } else this.units.push(child);
    }
  }

  private fits(unit: HTMLElement): boolean {
    const rect = this.host.getBoundingClientRect();
    const box = unit.getBoundingClientRect();
    const bottom = box.bottom + Math.max(0, unit.scrollHeight - unit.clientHeight);
    const right = box.right + Math.max(0, unit.scrollWidth - unit.clientWidth);
    return bottom <= rect.bottom + 1 && right <= rect.right + 1
      && box.left >= rect.left - 1 && box.top >= rect.top - 1;
  }

  private layout(): void {
    if (this.disposed || this.host.clientHeight < 1 || this.host.clientWidth < 1) return;
    const focused = document.activeElement instanceof HTMLElement && document.activeElement.checkVisibility()
      ? document.activeElement : undefined;
    const focusedUnit = this.units.find(unit => focused && unit.contains(focused));
    const anchor = focusedUnit ?? this.pages[this.page]?.[0];
    this.host.style.setProperty('--screen-height', `${this.host.clientHeight}px`);
    this.units.forEach(unit => { unit.hidden = true; });
    this.pages = [];
    let current: HTMLElement[] = [];
    for (const unit of this.units) {
      unit.hidden = false;
      if (current.length && !this.fits(unit)) {
        unit.hidden = true;
        this.pages.push(current); current.forEach(item => { item.hidden = true; });
        current = []; unit.hidden = false;
      }
      current.push(unit);
    }
    if (current.length) this.pages.push(current);
    this.pages.forEach((units, index) => units.forEach(unit => { unit.dataset.screen = String(index); }));
    const focusPage = anchor ? this.pages.findIndex(units => units.includes(anchor)) : -1;
    this.show(focusPage >= 0 ? focusPage : this.page);
    if (focusedUnit && focused?.isConnected && focused.checkVisibility()) focused.focus({ preventScroll: true });
  }

  private show(page: number): void {
    this.page = Math.max(0, Math.min(page, Math.max(0, this.pages.length - 1)));
    this.units.forEach(unit => { unit.hidden = true; });
    this.pages[this.page]?.forEach(unit => { unit.hidden = false; });
    this.options.changed?.(this.page);
    const label = (units: HTMLElement[]): string => (units.find(unit => /^H[1-6]$/.test(unit.tagName))?.textContent
      ?? units[0]?.getAttribute('aria-label') ?? units[0]?.textContent ?? 'Content').trim().replace(/\s+/g, ' ').slice(0, 65);
    const previous = this.controls.querySelector<HTMLButtonElement>('[data-page-step="-1"]') ?? document.createElement('button');
    previous.type = 'button'; previous.textContent = 'Previous';
    previous.dataset.pageStep = '-1'; previous.disabled = this.page === 0;
    const next = this.controls.querySelector<HTMLButtonElement>('[data-page-step="1"]') ?? document.createElement('button');
    next.type = 'button'; next.textContent = 'Next';
    next.dataset.pageStep = '1'; next.disabled = this.page >= this.pages.length - 1;
    const select = this.controls.querySelector('select') ?? document.createElement('select');
    select.setAttribute('aria-label', 'Screen'); select.replaceChildren();
    this.pages.forEach((units, index) => select.add(new Option(`${index + 1}/${this.pages.length} · ${label(units)}`, String(index))));
    select.value = String(this.page);
    if (!this.controls.contains(previous)) this.controls.replaceChildren(previous, select, next);
  }
  reveal(element: HTMLElement): void {
    const index = this.pages.findIndex(units => units.some(unit => unit === element || unit.contains(element)));
    if (index >= 0) this.show(index);
  }
  refresh(): void { this.layout(); }
  private click = (event: Event): void => {
    const button = (event.target as HTMLElement).closest<HTMLButtonElement>('[data-page-step]');
    if (button) this.show(this.page + Number(button.dataset.pageStep));
  };
  private change = (event: Event): void => {
    if (event.target instanceof HTMLSelectElement) this.show(Number(event.target.value));
  };
  private imageChange = (event: Event): void => {
    if (!(event.target instanceof HTMLImageElement)) return;
    const index = this.units.indexOf(event.target), message = event.target.nextElementSibling;
    if (event.type === 'error' && index >= 0 && message instanceof HTMLElement && message.classList.contains('image-failure')) {
      message.classList.add('screen-unit'); this.units[index] = message;
    }
    this.layout();
  };
  dispose(): void {
    this.disposed = true; cancelAnimationFrame(this.frame); this.observer.disconnect();
    this.controls.removeEventListener('click', this.click); this.controls.removeEventListener('change', this.change);
    this.host.removeEventListener('load', this.imageChange, true); this.host.removeEventListener('error', this.imageChange, true);
  }
}
