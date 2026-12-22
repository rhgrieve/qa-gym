/**
 * A small Playwright-style API that runs inside the sandbox iframe, against the practice app's DOM.
 * It keeps the parts that teach good habits: role and label locators, strictness (a locator used
 * for an action must match exactly one element), and assertions that retry until a timeout.
 */

export const ACTION_TIMEOUT = 2000;
const POLL_MS = 25;

const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
const clean = (s: string | null | undefined) => (s ?? '').replace(/\s+/g, ' ').trim();
const show = (v: unknown) => (typeof v === 'string' ? JSON.stringify(v) : String(v));

type TextMatch = string | RegExp;

function textMatches(actual: string, want: TextMatch, exact = false): boolean {
  if (want instanceof RegExp) return want.test(actual);
  return exact ? actual === clean(want) : actual.toLowerCase().includes(clean(want).toLowerCase());
}

function roleOf(el: Element): string | null {
  const explicit = el.getAttribute('role');
  if (explicit) return explicit;
  const tag = el.tagName;
  if (/^H[1-6]$/.test(tag)) return 'heading';
  switch (tag) {
    case 'BUTTON':
      return 'button';
    case 'A':
      return el.hasAttribute('href') ? 'link' : null;
    case 'INPUT': {
      const type = (el as HTMLInputElement).type;
      if (type === 'checkbox' || type === 'radio') return type;
      if (type === 'submit' || type === 'button') return 'button';
      if (type === 'number') return 'spinbutton';
      return 'textbox';
    }
    case 'TEXTAREA':
      return 'textbox';
    case 'SELECT':
      return 'combobox';
    case 'OPTION':
      return 'option';
    case 'LI':
      return 'listitem';
    case 'UL':
    case 'OL':
      return 'list';
    case 'FORM':
      return 'form';
    case 'OUTPUT':
      return 'status';
    default:
      return null;
  }
}

function labelText(el: Element): string {
  const labels = (el as HTMLInputElement).labels;
  return labels && labels.length ? clean([...labels].map((l) => l.textContent).join(' ')) : '';
}

function accessibleName(el: Element): string {
  const aria = el.getAttribute('aria-label');
  if (aria) return clean(aria);
  const by = el.getAttribute('aria-labelledby');
  if (by) return clean(by.split(/\s+/).map((id) => document.getElementById(id)?.textContent ?? '').join(' '));
  return labelText(el) || clean(el.textContent);
}

function isVisible(el: Element): boolean {
  return el.getClientRects().length > 0 && getComputedStyle(el).visibility !== 'hidden';
}

const all = (root: ParentNode) => [...root.querySelectorAll('*')];

function setNativeValue(el: HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement, value: string) {
  // React tracks the value it last rendered; going through the prototype setter makes it notice.
  const proto = Object.getPrototypeOf(el);
  Object.getOwnPropertyDescriptor(proto, 'value')!.set!.call(el, value);
}

export interface RoleOptions {
  name?: TextMatch;
  exact?: boolean;
}

export class Locator {
  constructor(
    private readonly find: () => Element[],
    readonly description: string,
  ) {}

  /** Every element this locator currently matches. */
  elements(): Element[] {
    return [...new Set(this.find())];
  }

  private within(query: (root: ParentNode) => Element[], description: string): Locator {
    return new Locator(() => this.elements().flatMap(query), `${this.description}${description}`);
  }

  getByRole(role: string, opts: RoleOptions = {}): Locator {
    const named = opts.name === undefined ? '' : `, { name: ${show(opts.name)} }`;
    return this.within(
      (root) =>
        all(root).filter(
          (el) =>
            roleOf(el) === role && (opts.name === undefined || textMatches(accessibleName(el), opts.name, opts.exact)),
        ),
      `.getByRole(${show(role)}${named})`,
    );
  }

  getByLabel(text: TextMatch, opts: { exact?: boolean } = {}): Locator {
    return this.within(
      (root) =>
        all(root).filter((el) => {
          const name = el.getAttribute('aria-label') ?? labelText(el);
          return name !== '' && textMatches(clean(name), text, opts.exact);
        }),
      `.getByLabel(${show(text)})`,
    );
  }

  getByText(text: TextMatch, opts: { exact?: boolean } = {}): Locator {
    return this.within((root) => {
      const hits = all(root).filter(
        (el) => !['SCRIPT', 'STYLE'].includes(el.tagName) && textMatches(clean(el.textContent), text, opts.exact),
      );
      // Keep the innermost matches only, so a match is not reported once per ancestor.
      return hits.filter((el) => !hits.some((other) => other !== el && el.contains(other)));
    }, `.getByText(${show(text)})`);
  }

  getByTestId(id: string): Locator {
    return this.within((root) => [...root.querySelectorAll(`[data-testid="${CSS.escape(id)}"]`)], `.getByTestId(${show(id)})`);
  }

  locator(selector: string): Locator {
    return this.within((root) => [...root.querySelectorAll(selector)], `.locator(${show(selector)})`);
  }

  filter(opts: { hasText?: TextMatch }): Locator {
    return new Locator(
      () => this.elements().filter((el) => opts.hasText === undefined || textMatches(clean(el.textContent), opts.hasText)),
      `${this.description}.filter({ hasText: ${show(opts.hasText)} })`,
    );
  }

  nth(i: number): Locator {
    return new Locator(() => this.elements().slice(i, i + 1), `${this.description}.nth(${i})`);
  }
  first(): Locator {
    return new Locator(() => this.elements().slice(0, 1), `${this.description}.first()`);
  }
  last(): Locator {
    return new Locator(() => this.elements().slice(-1), `${this.description}.last()`);
  }

  /** Wait for exactly one matching element. More than one is an error, as in Playwright's strict mode. */
  private async one(action: string, needEnabled = false): Promise<HTMLElement> {
    const end = performance.now() + ACTION_TIMEOUT;
    let why = 'no element matched';
    for (;;) {
      const els = this.elements();
      if (els.length > 1) {
        throw new Error(
          `${action}: ${this.description} matched ${els.length} elements. Make the locator more specific, or use .first() / .nth().`,
        );
      }
      if (els.length === 1) {
        const el = els[0] as HTMLElement;
        if (!isVisible(el)) why = 'the element is not visible';
        else if (needEnabled && (el as HTMLButtonElement).disabled) why = 'the element is disabled';
        else return el;
      }
      if (performance.now() > end) throw new Error(`${action}: timed out after ${ACTION_TIMEOUT}ms waiting for ${this.description} (${why}).`);
      await sleep(POLL_MS);
    }
  }

  async click(): Promise<void> {
    (await this.one('click', true)).click();
  }

  async fill(value: string): Promise<void> {
    const el = (await this.one('fill', true)) as HTMLInputElement;
    if (!('value' in el)) throw new Error(`fill: ${this.description} is not an input.`);
    el.focus();
    setNativeValue(el, String(value));
    el.dispatchEvent(new Event('input', { bubbles: true }));
    el.dispatchEvent(new Event('change', { bubbles: true }));
  }

  async check(): Promise<void> {
    const el = (await this.one('check', true)) as HTMLInputElement;
    if (!el.checked) el.click();
  }
  async uncheck(): Promise<void> {
    const el = (await this.one('uncheck', true)) as HTMLInputElement;
    if (el.checked) el.click();
  }

  async selectOption(value: string): Promise<void> {
    const el = (await this.one('selectOption', true)) as HTMLSelectElement;
    const opt = [...el.options].find((o) => o.value === value || clean(o.textContent) === value);
    if (!opt) throw new Error(`selectOption: no option ${show(value)} in ${this.description}.`);
    setNativeValue(el, opt.value);
    el.dispatchEvent(new Event('change', { bubbles: true }));
  }

  async press(key: string): Promise<void> {
    const el = await this.one('press');
    el.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }));
    if (key === 'Enter' && (el as HTMLInputElement).form) (el as HTMLInputElement).form!.requestSubmit();
    el.dispatchEvent(new KeyboardEvent('keyup', { key, bubbles: true }));
  }

  async textContent(): Promise<string> {
    return clean((await this.one('textContent')).textContent);
  }
  async inputValue(): Promise<string> {
    return ((await this.one('inputValue')) as HTMLInputElement).value;
  }
  async count(): Promise<number> {
    return this.elements().length;
  }
  async isVisible(): Promise<boolean> {
    return this.elements().some(isVisible);
  }
}

export interface Page extends Pick<Locator, 'getByRole' | 'getByLabel' | 'getByText' | 'getByTestId' | 'locator'> {
  click(selector: string): Promise<void>;
  fill(selector: string, value: string): Promise<void>;
  waitForTimeout(ms: number): Promise<void>;
}

export function createPage(root: () => Element): Page {
  const base = new Locator(() => [root()], 'page');
  return {
    getByRole: (role, opts) => base.getByRole(role, opts),
    getByLabel: (text, opts) => base.getByLabel(text, opts),
    getByText: (text, opts) => base.getByText(text, opts),
    getByTestId: (id) => base.getByTestId(id),
    locator: (selector) => base.locator(selector),
    click: (selector) => base.locator(selector).click(),
    fill: (selector, value) => base.locator(selector).fill(value),
    waitForTimeout: (ms) => sleep(ms),
  };
}

// ---- expect -----------------------------------------------------------------

interface Outcome {
  pass: boolean;
  /** Completes "Expected <locator> to ..." / "... not to ...". */
  what: string;
  received: string;
}

function locatorMatchers(loc: Locator, negate: boolean) {
  const retry = async (check: () => Outcome) => {
    const end = performance.now() + ACTION_TIMEOUT;
    for (;;) {
      const o = check();
      if (o.pass !== negate) return;
      if (performance.now() > end) {
        throw new Error(`Expected ${loc.description} ${negate ? 'not ' : ''}${o.what}\nReceived: ${o.received}`);
      }
      await sleep(POLL_MS);
    }
  };
  /** For matchers about a single element. */
  const single = (what: string, test: (el: HTMLElement) => { pass: boolean; received: string }) =>
    retry(() => {
      const els = loc.elements();
      if (els.length !== 1) {
        return { pass: negate, what, received: els.length ? `${els.length} matching elements (need exactly one)` : 'no matching element' };
      }
      return { what, ...test(els[0] as HTMLElement) };
    });

  return {
    toBeVisible: () =>
      retry(() => {
        const els = loc.elements();
        return { pass: els.length > 0 && els.every(isVisible), what: 'to be visible', received: els.length ? 'hidden' : 'no matching element' };
      }),
    toBeHidden: () =>
      retry(() => {
        const els = loc.elements();
        return { pass: !els.some(isVisible), what: 'to be hidden', received: 'visible' };
      }),
    toHaveCount: (n: number) =>
      retry(() => {
        const got = loc.elements().length;
        return { pass: got === n, what: `to have count ${n}`, received: String(got) };
      }),
    toHaveText: (want: TextMatch) =>
      single(`to have text ${show(want)}`, (el) => {
        const got = clean(el.textContent);
        return { pass: textMatches(got, want, true), received: show(got) };
      }),
    toContainText: (want: TextMatch) =>
      single(`to contain text ${show(want)}`, (el) => {
        const got = clean(el.textContent);
        return { pass: want instanceof RegExp ? want.test(got) : got.includes(clean(want)), received: show(got) };
      }),
    toHaveValue: (want: string) =>
      single(`to have value ${show(want)}`, (el) => {
        const got = (el as HTMLInputElement).value;
        return { pass: got === want, received: show(got) };
      }),
    toHaveAttribute: (name: string, want: string) =>
      single(`to have attribute ${name}=${show(want)}`, (el) => {
        const got = el.getAttribute(name);
        return { pass: got === want, received: show(got) };
      }),
    toBeEnabled: () => single('to be enabled', (el) => ({ pass: !(el as HTMLButtonElement).disabled, received: 'disabled' })),
    toBeDisabled: () => single('to be disabled', (el) => ({ pass: (el as HTMLButtonElement).disabled, received: 'enabled' })),
    toBeChecked: () => single('to be checked', (el) => ({ pass: (el as HTMLInputElement).checked, received: 'unchecked' })),
  };
}

function valueMatchers(actual: unknown, negate: boolean) {
  const check = (pass: boolean, what: string) => {
    if (pass === negate) throw new Error(`Expected ${show(actual)} ${negate ? 'not ' : ''}${what}`);
  };
  return {
    toBe: (want: unknown) => check(Object.is(actual, want), `to be ${show(want)}`),
    toEqual: (want: unknown) => check(JSON.stringify(actual) === JSON.stringify(want), `to equal ${JSON.stringify(want)}`),
    toBeTruthy: () => check(Boolean(actual), 'to be truthy'),
    toBeFalsy: () => check(!actual, 'to be falsy'),
    toContain: (want: unknown) => check((actual as string | unknown[]).includes(want as never), `to contain ${show(want)}`),
    toMatch: (want: RegExp) => check(want.test(String(actual)), `to match ${want}`),
    toHaveLength: (n: number) => check((actual as unknown[]).length === n, `to have length ${n}`),
    toBeGreaterThan: (n: number) => check((actual as number) > n, `to be greater than ${n}`),
    toBeLessThan: (n: number) => check((actual as number) < n, `to be less than ${n}`),
  };
}

type LocatorMatchers = ReturnType<typeof locatorMatchers>;
type ValueMatchers = ReturnType<typeof valueMatchers>;

export function expect(actual: Locator): LocatorMatchers & { not: LocatorMatchers };
export function expect(actual: unknown): ValueMatchers & { not: ValueMatchers };
export function expect(actual: unknown) {
  if (actual instanceof Promise) {
    throw new Error('expect() received a Promise. Did you forget to await something inside expect(...)?');
  }
  return actual instanceof Locator
    ? { ...locatorMatchers(actual, false), not: locatorMatchers(actual, true) }
    : { ...valueMatchers(actual, false), not: valueMatchers(actual, true) };
}
