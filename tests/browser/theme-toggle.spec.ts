import { expect, test } from '@playwright/test';
import { enter, setTheme } from './viewport-helpers';

test('sunset and sunrise animate the real orbit and palette, retain the outfit and persist without replay', async ({ page }) => {
  await page.goto('./'); await enter(page);
  const toggle = page.locator('#theme');
  const photograph = await page.locator('#look-photo img').getAttribute('src');
  await expect(toggle.locator('.theme-sun,.theme-moon')).toHaveCount(2);
  await expect(toggle).toHaveAttribute('aria-pressed', 'false');
  await toggle.focus(); await page.keyboard.press('Enter');
  await expect(toggle).toHaveAttribute('data-motion', 'sunset');
  await expect.poll(() => page.evaluate(() =>
    document.querySelector('.theme-orbit')!.getAnimations().some(item => item instanceof CSSTransition)
      && !!document.querySelector('.palette-veil')?.getAnimations().length,
  )).toBe(true);
  const intermediate = await page.evaluate(() => {
    const orbit = document.querySelector('.theme-orbit')!;
    const animation = orbit.getAnimations().find(item => item instanceof CSSTransition);
    const veil = document.querySelector('.palette-veil')!;
    const fade = veil.getAnimations()[0]!;
    animation!.pause(); animation!.currentTime = 600;
    fade.pause(); fade.currentTime = 175;
    const matrix = new DOMMatrixReadOnly(getComputedStyle(orbit).transform);
    return { angle: Math.atan2(matrix.b, matrix.a) * 180 / Math.PI, opacity: Number(getComputedStyle(veil).opacity) };
  });
  expect(intermediate.angle).toBeLessThan(-5);
  expect(intermediate.angle).toBeGreaterThan(-175);
  expect(intermediate.opacity).toBeGreaterThan(0);
  expect(intermediate.opacity).toBeLessThan(1);
  await page.evaluate(() => document.getAnimations().forEach(animation => animation.play()));
  await setTheme(page, 'dark');
  await expect(page.locator('#look-photo img')).toHaveAttribute('src', photograph!);
  await page.reload(); await enter(page);
  await expect(toggle).toHaveAttribute('aria-pressed', 'true');
  await expect(toggle).not.toHaveAttribute('data-motion');
  await expect(page.locator('.palette-veil')).toHaveCount(0);
  await toggle.focus(); await page.keyboard.press('Space');
  await expect(toggle).toHaveAttribute('data-motion', 'sunrise');
  await setTheme(page, 'light');
});

test('rapid reversals preserve the latest requested theme and remove temporary paint', async ({ page }) => {
  await page.goto('./'); await enter(page);
  await page.evaluate(() => {
    const toggle = document.querySelector<HTMLButtonElement>('#theme')!;
    toggle.click(); toggle.click(); toggle.click();
  });
  await setTheme(page, 'dark');
  await expect(page.locator('#theme')).toHaveAttribute('aria-pressed', 'true');
  await page.reload(); await enter(page);
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
});

test('reduced motion and system colors switch instantly with accessible theme state', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('./'); await enter(page);
  await page.locator('#theme').click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await expect(page.locator('.palette-veil')).toHaveCount(0);
  await expect(page.locator('#theme')).not.toHaveAttribute('data-motion');
  await page.emulateMedia({ reducedMotion: 'no-preference', forcedColors: 'active' });
  await page.locator('#theme').click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await expect(page.locator('#theme')).toHaveAccessibleName('Switch to dark theme');
  await expect(page.locator('#theme .theme-toggle-label')).toBeVisible();
  await expect(page.locator('.palette-veil')).toHaveCount(0);
});
