import { expect, test, type Locator } from "@playwright/test";
import { openStory } from "./stories";

test("a heading title looks the same as a paragraph title", async ({ page }) => {
  const checkErrors = await openStory(page, "feedback-modernemptystate--with-heading-level");

  const readLook = (title: Locator) =>
    title.evaluate((el) => {
      const style = getComputedStyle(el);

      return {
        fontSize: style.fontSize,
        fontWeight: style.fontWeight,
        fontFamily: style.fontFamily,
        lineHeight: style.lineHeight,
        letterSpacing: style.letterSpacing,
        marginTop: style.marginTop,
        marginBottom: style.marginBottom,
        color: style.color,
        height: Math.round(el.getBoundingClientRect().height),
      };
    });

  const paragraphLook = await readLook(page.locator("p", { hasText: "No courses yet" }).first());
  const headingLook = await readLook(
    page.getByRole("heading", { level: 2, name: "No courses yet" }),
  );

  expect(headingLook).toEqual(paragraphLook);

  await checkErrors();
});
