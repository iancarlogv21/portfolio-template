import { expect, test as base, type Locator, type Page } from "@playwright/test";
import { blogs } from "../../data/blogs";
import { portfolioItems } from "../../data/projects";
import { site, siteTitle } from "../../data/site";

// Nothing here depends on other sites: GitHub answers with a made-up year, outside pictures are left out
const year = Array.from({ length: 365 }, (_, i) => ({
  date: new Date(Date.UTC(2026, 0, 1 + i)).toISOString().slice(0, 10),
  count: i % 5,
  level: i % 5,
}));
const test = base.extend<{ page: Page }>({
  page: async ({ page }, run) => {
    await page.route(/^https?:\/\/(?!localhost)/, (route) =>
      route.request().url().includes("github-contributions-api") ? route.fulfill({ json: { contributions: year } }) : route.abort()
    );
    await page.route("**/api/github/achievements", (route) => route.fulfill({ json: { achievements: [] } }));
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await run(page);
    expect(errors, "errors on the page").toEqual([]);
  },
});

const cards = portfolioItems.filter((p) => p.card).map((p) => p.name ?? p.title);
const frontCard = (page: Page) => page.locator('.card[data-p="0"] h3');

/** Opens a page and waits until it is complete (asked of the page itself: Playwright at times misses its load event). */
async function open(page: Page, path: string) {
  await page.goto(path, { waitUntil: "commit" });
  await page.waitForFunction(() => document.readyState === "complete", undefined, { polling: 100 });
}

/** Clicks like a person: bring it to the middle of the screen, let the scroll settle, then click.
 *  (While the page scrolls, a clear sheet covers it so nothing under the mouse reacts: utils/scrollCalm.ts.)
 *  The mouse goes there by itself, because Playwright's own scrolling misses on a page drawn at 80%. */
async function press(target: Locator) {
  await target.evaluate((el) => el.scrollIntoView({ block: "center", behavior: "instant" }));
  await target.page().waitForTimeout(600);
  const { x, y } = await target.evaluate((el) => {
    const box = el.getBoundingClientRect();
    return { x: box.left + box.width / 2, y: box.top + box.height / 2 };
  });
  await target.page().mouse.click(x, y);
}
const seeAll = (page: Page, path: string) => page.locator(`main a[href="${path}"]`, { hasText: /^see all$/ });

const sections = [
  ["projects", "/projects", "Projects"],
  ["certifications", "/certifications", "Certifications"],
  ["stack", "/stack", "Stack"],
  ["experience", "/experience", "Experience"],
  ["recommendations", "/recommendations", "Recommendations"],
  ["blog", "/blog", "Blog"],
] as const;

test("home shows who this is", async ({ page }) => {
  await open(page, "/");
  await expect(page).toHaveTitle(siteTitle);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(site.name);
  await expect(page.locator(".hero a.btn")).toHaveAttribute("href", `mailto:${site.email}`);
});

for (const path of ["/", ...sections.map(([, p]) => p)]) {
  test(`${path} fits the screen, nothing runs past its side`, async ({ page }) => {
    await open(page, path);
    const extra = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(extra).toBeLessThanOrEqual(0);
  });
}

for (const [heading, path, title] of sections) {
  test(`${path} opens from home, and the name goes back`, async ({ page }) => {
    await open(page, "/");
    await press(seeAll(page, path));
    await expect(page).toHaveURL(path);
    await expect(page).toHaveTitle(`${title} — ${site.name}`);
    await expect(page.locator(".section-page").getByRole("heading", { name: heading, exact: true })).toBeVisible();

    await page.locator(".brand").click();
    await expect(page).toHaveURL("/");
    await expect(page.locator(".section-page")).toHaveCount(0);
  });

  test(`${path} has its own address`, async ({ page }) => {
    await open(page, path);
    await expect(page.locator(".section-page").getByRole("heading", { name: heading, exact: true })).toBeVisible();
  });
}

test("the browser's Back button closes a page", async ({ page }) => {
  await open(page, "/");
  await press(seeAll(page, "/stack"));
  await expect(page.locator(".section-page")).toBeVisible();
  await page.goBack();
  await expect(page.locator(".section-page")).toHaveCount(0);
});

test("project cards: the keys and dragging bring the next one to the front", async ({ page }) => {
  await open(page, "/");
  await expect(frontCard(page)).toHaveText(cards[0]);
  await page.locator(".fan").focus();
  await page.keyboard.press("ArrowRight");
  await expect(frontCard(page)).toHaveText(cards[1]);
  await page.keyboard.press("ArrowLeft");
  await expect(frontCard(page)).toHaveText(cards[0]);

  await page.locator(".fan").scrollIntoViewIfNeeded();
  const box = (await page.locator('.card[data-p="0"]').boundingBox())!;
  const [x, y] = [box.x + box.width / 2, box.y + box.height / 2];
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x - 120, y, { steps: 8 });
  await page.mouse.up();
  await expect(frontCard(page)).toHaveText(cards[1]);
});

test("Details opens that project", async ({ page }) => {
  await open(page, "/");
  await press(page.locator('.card[data-p="0"]').getByText("Details"));
  await expect(page).toHaveURL("/projects");
  await expect(page.locator(".section-page").getByRole("heading", { name: cards[0] })).toBeVisible();
});

test("a post on the home page opens that post", async ({ page }) => {
  await open(page, "/");
  await expect(page.locator(".post")).toHaveCount(Math.min(3, blogs.length));
  await press(page.locator(".post").first());
  await expect(page).toHaveURL("/blog");
  await expect(page.locator(".section-page").getByRole("heading", { level: 1 })).toHaveText(blogs[0].title);
});

test("GitHub: one dot per day and the total", async ({ page }) => {
  await open(page, "/");
  if (!site.githubUsername) {
    await expect(page.locator(".gh-foot")).toContainText("sample year");
    await expect(page.locator('.gh-cells i:not([style*="hidden"])')).toHaveCount(365);
    return;
  }
  const total = year.reduce((sum, d) => sum + d.count, 0);
  await expect(page.locator(".gh-foot")).toContainText(`${total.toLocaleString("en-US")} contributions`);
  await expect(page.locator('.gh-cells i:not([style*="hidden"])')).toHaveCount(year.length);
});

test("light/dark and sound are remembered", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "light" });
  await open(page, "/");
  await expect(page.locator("html")).not.toHaveClass(/dark/);
  await page.getByRole("button", { name: "Switch light or dark" }).click();
  await expect(page.locator("html")).toHaveClass(/dark/);
  await expect(page.locator("html")).not.toHaveClass(/theme-switching/);
  await page.getByRole("button", { name: "Turn sounds off" }).click();

  await page.reload();
  await expect(page.locator("html")).toHaveClass(/dark/);
  await expect(page.getByRole("button", { name: "Turn sounds on" })).toBeVisible();
});

test("the extras stay hidden until they are set up", async ({ page }) => {
  test.skip(!!process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.NEXT_PUBLIC_ASK_AI === "on", "they are set up here");
  await open(page, "/");
  await expect(page.locator(".ask-button, .who")).toHaveCount(0);
});

test("search engines find every page", async ({ request }) => {
  const map = await (await request.get("/sitemap.xml")).text();
  for (const [, path] of sections) expect(map).toContain(`${site.url}${path}</loc>`);
  expect((await request.get("/robots.txt")).ok()).toBe(true);
  expect((await request.get("/opengraph-image")).headers()["content-type"]).toBe("image/png");
});
