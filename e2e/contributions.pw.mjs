import { expect, test } from "@playwright/test";

const repository = "https://github.com/HichamELBSI/react-native-body-highlighter";
const destinations = [repository, `${repository}/pull/115`, `${repository}/issues/73`, `${repository}/pull/116`];

const locales = [
  { path: "/", section: "Open-source contributions", nav: "Open source" },
  { path: "/fr/", section: "Contributions au code libre", nav: "Code libre" },
];

for (const { path, section, nav } of locales) {
  test(`exposes contribution links with and without JavaScript on ${path}`, async ({ browser, page }) => {
    await page.goto(path);
    const navigationLink = page.getByRole("navigation").getByRole("link", { name: nav, exact: true });
    await navigationLink.focus();
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(/#contributions$/);

    const contributions = page.getByRole("region", { name: section });
    await expect(contributions.getByRole("listitem")).toHaveCount(2);
    await expect(contributions.getByRole("heading", { level: 3 })).toHaveCount(2);
    for (const href of destinations) {
      const link = contributions.locator(`a[href="${href}"]`);
      await link.focus();
      await expect(link).toBeFocused();
      await expect(link).toHaveAccessibleName(/\S/);
    }

    const fallback = await browser.newPage({ javaScriptEnabled: false });
    try {
      await fallback.goto(new URL(path, page.url()).href);
      await expect(fallback.getByRole("heading", { name: section })).toBeVisible();
      for (const href of destinations.slice(1)) {
        await expect(fallback.locator(`a[href="${href}"]`)).toBeVisible();
      }
    } finally {
      await fallback.close();
    }
  });
}

for (const theme of ["light", "dark"]) {
  test(`keeps contribution text readable in ${theme} mode on a narrow screen`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 800 });
    await page.emulateMedia({ colorScheme: theme });
    await page.goto("/fr/#contributions");

    const contributions = page.getByRole("region", { name: "Contributions au code libre" });
    await expect(contributions.getByRole("list")).toBeVisible();
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);

    const samples = await contributions.evaluate((section, mode) => {
      const channels = (color) => color.match(/[\d.]+/g).map(Number);
      const luminance = (rgb) => rgb.slice(0, 3).reduce((sum, value, index) => {
        const channel = value / 255;
        const linear = channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
        return sum + linear * [0.2126, 0.7152, 0.0722][index];
      }, 0);

      return [...section.querySelectorAll("h2, h3, p, a")].map((element) => {
        const surface = element.closest(".section-heading, .project");
        const [red, green, blue, alpha = 1] = channels(getComputedStyle(surface).backgroundColor);
        // Test the translucent heading against the worst backdrop for each theme.
        const backdrop = mode === "dark" ? 255 : 0;
        const background = luminance([red, green, blue].map((value) => value * alpha + backdrop * (1 - alpha)));
        const style = getComputedStyle(element);
        const foreground = luminance(channels(style.color));
        const size = parseFloat(style.fontSize);
        const large = size >= 24 || (size >= 18.667 && Number(style.fontWeight) >= 700);
        return {
          text: element.textContent.trim(),
          ratio: (Math.max(background, foreground) + 0.05) / (Math.min(background, foreground) + 0.05),
          minimum: large ? 3 : 4.5,
        };
      });
    }, theme);

    for (const { text, ratio, minimum } of samples) {
      expect(ratio, `${theme} mode: ${text}`).toBeGreaterThanOrEqual(minimum);
    }
  });
}
