import { tutorialSteps, type TutorialStep } from './tutorial-data';
import './tutorial.css';

export function setupTutorial(root: HTMLElement, options: {
  begin: () => () => void;
  show: (step: TutorialStep) => void;
  notify: (message: string) => void;
}): void {
  const start = root.querySelector<HTMLButtonElement>('#tutorial-start')!;
  const dialog = document.createElement('dialog');
  dialog.id = 'tutorial-dialog';
  dialog.setAttribute('aria-labelledby', 'tutorial-title');
  dialog.setAttribute('aria-describedby', 'tutorial-description tutorial-safety');
  dialog.innerHTML = `<div class="tutorial-highlight" aria-hidden="true" hidden></div>
    <div class="tutorial-card"><header><p class="eyebrow">YOUR WARDROBE / A GUIDED TOUR</p><button type="button" class="secondary-button" data-tour="close" aria-label="Close guided tutorial">Close</button></header>
    <div class="tutorial-content"><p id="tutorial-progress" role="status" aria-live="polite"></p><h2 id="tutorial-title" tabindex="-1"></h2>
    <p id="tutorial-description"></p><p id="tutorial-safety">Read-only tour. Nothing is rated, saved, downloaded or generated. Escape closes and returns to your starting screen.</p>
    <p id="tutorial-error" role="alert" hidden></p>
    <label for="tutorial-chapter">Jump to a topic<select id="tutorial-chapter"></select></label></div>
    <nav aria-label="Tutorial steps"><button type="button" class="secondary-button" data-tour="previous">Back</button><button type="button" class="primary-button" data-tour="next">Next</button></nav></div>`;
  root.append(dialog);
  const find = <T extends HTMLElement>(selector: string) => dialog.querySelector<T>(selector)!;
  const chapter = find<HTMLSelectElement>('#tutorial-chapter');
  tutorialSteps.forEach((step, index) => chapter.add(new Option(`${index + 1}. ${step.title}`, String(index))));
  const frame = find<HTMLDivElement>('.tutorial-highlight');
  let index = 0, restore: (() => void) | undefined, target: HTMLElement | null = null, frameRequest = 0;
  const placeFrame = () => {
    frameRequest = 0;
    if (!dialog.open || !target?.isConnected || !target.checkVisibility()) { frame.hidden = true; return; }
    const box = target.getBoundingClientRect();
    const left = Math.max(4, box.left), top = Math.max(4, box.top);
    const right = Math.min(innerWidth - 4, box.right), bottom = Math.min(innerHeight - 4, box.bottom);
    frame.hidden = right <= left || bottom <= top;
    Object.assign(frame.style, { left: `${left}px`, top: `${top}px`, width: `${Math.max(0, right - left)}px`, height: `${Math.max(0, bottom - top)}px` });
  };
  const scheduleFrame = () => {
    if (dialog.open && !frameRequest) frameRequest = requestAnimationFrame(placeFrame);
  };
  const render = () => {
    const step = tutorialSteps[index];
    find('#tutorial-title').textContent = step.title;
    find('#tutorial-description').textContent = step.guide;
    find('#tutorial-progress').textContent = `Step ${index + 1} of ${tutorialSteps.length}`;
    chapter.value = String(index);
    find<HTMLButtonElement>('[data-tour=previous]').disabled = index === 0;
    find('[data-tour=next]').textContent = index === tutorialSteps.length - 1 ? 'Finish tour' : 'Next';
    const error = find('#tutorial-error');
    error.hidden = true;
    try {
      options.show(step);
      target = root.querySelector<HTMLElement>(step.target);
      if (!target?.checkVisibility()) throw new Error('This area is not available in the current page. You can continue or close the guide.');
      target.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'instant' });
    } catch (reason) {
      target = null;
      error.textContent = reason instanceof Error ? reason.message : 'This tutorial area could not be opened.';
      error.hidden = false;
    }
    find('.tutorial-content').scrollTop = 0;
    placeFrame();
    find('#tutorial-title').focus({ preventScroll: true });
  };
  const finish = () => {
    const end = restore; restore = undefined;
    cancelAnimationFrame(frameRequest); frameRequest = 0; target = null; frame.hidden = true;
    try { end?.(); } catch { options.notify('The starting screen could not be restored. Your saved data was not changed by the guide.'); }
    root.querySelector<HTMLElement>('.editorial-menu-toggle')?.focus({ preventScroll: true });
  };
  start.addEventListener('click', () => {
    if (dialog.open) return;
    try { restore = options.begin(); }
    catch (reason) { options.notify(reason instanceof Error ? reason.message : 'The tutorial could not start.'); return; }
    index = 0;
    try { dialog.showModal(); render(); }
    catch { dialog.close(); finish(); options.notify('The guided tutorial could not open. Your saved wardrobe data was not changed.'); }
  });
  dialog.addEventListener('close', finish);
  dialog.addEventListener('click', event => {
    const action = (event.target as Element).closest<HTMLElement>('[data-tour]')?.dataset.tour;
    if (action === 'close' || (action === 'next' && index === tutorialSteps.length - 1)) dialog.close();
    else if (action === 'next' || action === 'previous') {
      index = Math.max(0, Math.min(tutorialSteps.length - 1, index + (action === 'next' ? 1 : -1))); render();
    }
  });
  chapter.addEventListener('change', () => { index = Number(chapter.value); render(); });
  window.addEventListener('resize', scheduleFrame);
  document.addEventListener('scroll', scheduleFrame, true);
}
