import type { MouseEvent } from "react";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { site } from "@/data/site";
import { emailLink } from "@/utils/emailLink";

/** A browser with just the parts emailLink uses. */
function browser(hasMouse: boolean) {
  const page = new EventTarget();
  const win = Object.assign(new EventTarget(), {
    matchMedia: () => ({ matches: hasMouse }),
    open: vi.fn(),
    setTimeout: (run: () => void, ms: number) => setTimeout(run, ms),
    clearTimeout: (id: number) => clearTimeout(id),
    location: { href: "start" },
  });
  vi.stubGlobal("window", win);
  vi.stubGlobal("document", page);
  return { win, page };
}
const click = () => ({ preventDefault: vi.fn() }) as unknown as MouseEvent;

beforeEach(() => void vi.useFakeTimers());
afterEach(() => void vi.useRealTimers());

test("the link has the address, and the subject when there is one", () => {
  expect(emailLink().href).toBe(`mailto:${site.email}`);
  expect(emailLink("Hi & hello").href).toBe(`mailto:${site.email}?subject=Hi%20%26%20hello`);
});

test("computers: Gmail in a new tab, with To filled in", () => {
  const { win } = browser(true);
  const e = click();
  emailLink("Work").onClick(e);
  expect(e.preventDefault).toHaveBeenCalled();
  expect(win.open.mock.calls[0][0]).toBe(`https://mail.google.com/mail/?view=cm&fs=1&to=${site.email}&su=Work`);
});

test("phones: the email app opens, and the page stays", () => {
  const { win, page } = browser(false);
  const e = click();
  emailLink().onClick(e);
  page.dispatchEvent(new Event("visibilitychange")); // the app took over the screen
  vi.advanceTimersByTime(5000);
  expect(e.preventDefault).not.toHaveBeenCalled();
  expect(win.location.href).toBe("start");
});

test("phones without an email app: Gmail after a moment", () => {
  const { win } = browser(false);
  emailLink().onClick(click());
  vi.advanceTimersByTime(5000);
  expect(win.location.href).toContain(`to=${site.email}`);
});
