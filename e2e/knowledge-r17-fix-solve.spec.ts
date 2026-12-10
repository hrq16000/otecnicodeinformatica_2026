import { expect, test } from "@playwright/test";

const ROUTE = "/problemas/notebook-nao-liga";
const VIEWPORTS = [
  { name: "390", width: 390, height: 844 },
  { name: "768", width: 768, height: 900 },
  { name: "1440", width: 1440, height: 1000 },
] as const;

function luminance(rgb: number[]) {
  const linear = (channel: number) => {
    const value = channel / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  };
  return (
    0.2126 * linear(rgb[0]) + 0.7152 * linear(rgb[1]) + 0.0722 * linear(rgb[2])
  );
}

function contrastRatio(foreground: number[], background: number[]) {
  const fg = luminance(foreground);
  const bg = luminance(background);
  return (Math.max(fg, bg) + 0.05) / (Math.min(fg, bg) + 0.05);
}

test.describe("Conhecimento Vivo — Fix & Solve, contraste e hit-test", () => {
  for (const viewport of VIEWPORTS) {
    test(`${viewport.name}px: Eyebrow AA e hit-test após rolagem`, async ({
      browser,
    }, testInfo) => {
      const context = await browser.newContext({
        viewport: { width: viewport.width, height: viewport.height },
        reducedMotion: "reduce",
      });
      const page = await context.newPage();
      await page.goto(ROUTE, { waitUntil: "domcontentloaded" });
      await page.evaluate(() => document.fonts.ready.then(() => true));

      const eyebrow = page.getByText("Sintoma técnico · notebook", {
        exact: true,
      });
      await expect(eyebrow).toBeVisible();
      const colors = await eyebrow.evaluate((element) => {
        const rgb = (value: string) =>
          value
            .match(/[\d.]+/g)
            ?.slice(0, 3)
            .map(Number) ?? [];
        const foreground = rgb(getComputedStyle(element).color);
        let ancestor: HTMLElement | null = element as HTMLElement;
        let background: number[] = [];
        while (ancestor && background.length !== 3) {
          const color = getComputedStyle(ancestor).backgroundColor;
          const channels = rgb(color);
          if (channels.length === 3 && !color.endsWith(", 0)"))
            background = channels;
          ancestor = ancestor.parentElement;
        }
        return { foreground, background };
      });
      expect(colors.foreground).toHaveLength(3);
      expect(colors.background).toHaveLength(3);
      expect(
        contrastRatio(colors.foreground, colors.background),
      ).toBeGreaterThanOrEqual(4.5);

      const consent = page.getByRole("dialog", {
        name: "Aviso de privacidade e cookies",
      });
      await expect(consent).toBeVisible();

      const links = page.locator("main a[href]");
      const count = await links.count();
      expect(count).toBeGreaterThan(0);
      let selectedIndex = -1;
      let hasMultilineLink = false;
      for (let index = 0; index < count; index += 1) {
        const info = await links.nth(index).evaluate((element) => {
          const style = getComputedStyle(element);
          const rects = Array.from(element.getClientRects());
          return {
            inline: style.display === "inline",
            rectCount: rects.length,
            text: (element.textContent ?? "").trim(),
          };
        });
        if (
          info.rectCount > 0 &&
          (viewport.width !== 390 || (info.inline && info.rectCount > 1))
        ) {
          selectedIndex = index;
          hasMultilineLink = info.inline && info.rectCount > 1;
          break;
        }
      }
      expect(
        selectedIndex,
        "A route link must expose measurable client rects",
      ).toBeGreaterThanOrEqual(0);
      if (viewport.width === 390)
        expect(
          hasMultilineLink,
          "390px must include an inline link wrapping over multiple lines",
        ).toBe(true);

      const target = links.nth(selectedIndex);
      const initialVisibility = await target.evaluate((element) => {
        const rects = Array.from(element.getClientRects());
        return rects.some(
          (rect) =>
            rect.right > 0 &&
            rect.left < innerWidth &&
            rect.bottom > 0 &&
            rect.top < innerHeight,
        )
          ? "in-viewport"
          : "outside-viewport";
      });
      await target.evaluate((element) =>
        element.scrollIntoView({
          block: "center",
          inline: "nearest",
          behavior: "instant",
        }),
      );
      await page.evaluate(
        async (link) => {
          await new Promise<void>((resolve) => {
            let previous = "";
            let stableFrames = 0;
            let frames = 0;
            const sample = () => {
              const rect = link.getBoundingClientRect();
              const current = rect
                ? [rect.x, rect.y, rect.width, rect.height].join(":")
                : "missing";
              stableFrames = current === previous ? stableFrames + 1 : 0;
              previous = current;
              frames += 1;
              if (stableFrames >= 3 || frames >= 120) resolve();
              else requestAnimationFrame(sample);
            };
            requestAnimationFrame(sample);
          });
        },
        await target.elementHandle(),
      );
      const hitTest = await target.evaluate((element) => {
        const rects = Array.from(element.getClientRects()).map((rect) => ({
          left: rect.left,
          right: rect.right,
          top: rect.top,
          bottom: rect.bottom,
        }));
        const visible = rects.filter(
          (rect) =>
            rect.right > 0 &&
            rect.left < innerWidth &&
            rect.bottom > 0 &&
            rect.top < innerHeight,
        );
        if (visible.length === 0) return { state: "outside-viewport", rects };
        const points = visible.map((rect) => ({
          x: Math.max(
            0,
            Math.min(innerWidth - 1, (rect.left + rect.right) / 2),
          ),
          y: Math.max(
            0,
            Math.min(innerHeight - 1, (rect.top + rect.bottom) / 2),
          ),
        }));
        const intercepted = points.filter(({ x, y }) => {
          const hit = document.elementFromPoint(x, y);
          return !hit || !(hit === element || element.contains(hit));
        });
        const header = document.querySelector<HTMLElement>("header");
        const stickyHeader =
          header &&
          ["fixed", "sticky"].includes(getComputedStyle(header).position)
            ? header.getBoundingClientRect()
            : null;
        return {
          state: intercepted.length ? "intercepted" : "target",
          rects,
          visiblePoints: points,
          intercepted,
          stickyHeader: stickyHeader && {
            top: stickyHeader.top,
            bottom: stickyHeader.bottom,
          },
        };
      });
      expect(
        hitTest.state,
        JSON.stringify({ initialVisibility, ...hitTest }),
      ).toBe("target");

      const tabSelector =
        "a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex='-1'])";
      const tabOrder = await page
        .locator(tabSelector)
        .evaluateAll((items, targetIndex) => {
          const targetLink = document.querySelectorAll("main a[href]")[
            targetIndex
          ] as HTMLElement;
          const visibleIndexes = items.flatMap((item, itemIndex) => {
            const rect = item.getBoundingClientRect();
            const style = getComputedStyle(item);
            return rect.width > 0 &&
              rect.height > 0 &&
              style.visibility !== "hidden" &&
              style.display !== "none"
              ? [itemIndex]
              : [];
          });
          const index = items.indexOf(targetLink);
          const position = visibleIndexes.indexOf(index);
          return {
            index,
            previousIndex: position > 0 ? visibleIndexes[position - 1] : -1,
          };
        }, selectedIndex);
      expect(tabOrder.index).toBeGreaterThan(0);
      expect(tabOrder.previousIndex).toBeGreaterThanOrEqual(0);
      await page.locator(tabSelector).nth(tabOrder.previousIndex).focus();
      await page.keyboard.press("Tab");
      expect(
        await target.evaluate((element) => document.activeElement === element),
      ).toBe(true);

      await page.screenshot({
        path: testInfo.outputPath(`knowledge-${viewport.name}.png`),
        fullPage: false,
      });
      await context.close();
    });
  }
});
