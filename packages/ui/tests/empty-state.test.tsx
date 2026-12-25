import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { ModernEmptyState } from "../src/components/ModernEmptyState";
import styles from "../src/components/ModernEmptyState/ModernEmptyState.module.css";

afterEach(cleanup);

describe("ModernEmptyState", () => {
  it("renders the title as a paragraph without headingLevel", () => {
    render(<ModernEmptyState icon={<svg />} title="No results" description="Try another word." />);

    expect(screen.queryByRole("heading")).toBeNull();
    expect(screen.getByText("No results").tagName).toBe("P");
  });

  it.each([2, 3, 4, 5, 6] as const)("renders the title as a level %i heading", (level) => {
    render(
      <ModernEmptyState
        icon={<svg />}
        title="No results"
        description="Try another word."
        headingLevel={level}
      />,
    );

    const heading = screen.getByRole("heading", { level, name: "No results" });
    expect(heading.className).toBe(styles.title);
  });

  it("renders no heading when there is no title", () => {
    render(<ModernEmptyState icon={<svg />} description="Try another word." headingLevel={2} />);

    expect(screen.queryByRole("heading")).toBeNull();
  });
});
