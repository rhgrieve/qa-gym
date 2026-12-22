import type { Page } from '@playwright/test';

/** Start with every lesson unlocked, so a test can open any lesson directly. */
export async function unlockAll(page: Page) {
  await page.addInitScript(() => {
    // Init scripts also run in the sandbox frame, which has no storage access.
    if (window.top === window && !localStorage.getItem('qa-gym:progress')) {
      localStorage.setItem(
        'qa-gym:progress',
        JSON.stringify({ version: 1, xp: 0, unlockAll: true, lessons: {}, reviews: {} }),
      );
    }
  });
}

/** Replace the contents of the code editor. insertText avoids the editor's auto-indent and bracket closing. */
export async function setCode(page: Page, code: string) {
  await page.locator('.cm-content').click();
  await page.keyboard.press('ControlOrMeta+A');
  await page.keyboard.insertText(code);
}

export const sandbox = (page: Page) => page.frameLocator('iframe.sandbox-frame');
