import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { ModernProgressBar, ModernSpinner, ModernUIProvider } from "../src";

afterEach(cleanup);

describe("ModernSpinner", () => {
  it("renders a progressbar with default Vietnamese label and supports en provider and override", () => {
    const first = render(<ModernSpinner />);
    expect(screen.getByRole("progressbar", { name: "Đang xử lý…" })).toBeTruthy();
    first.unmount();

    const second = render(
      <ModernUIProvider locale="en">
        <ModernSpinner />
      </ModernUIProvider>,
    );
    expect(screen.getByRole("progressbar", { name: "Processing…" })).toBeTruthy();
    second.unmount();

    render(<ModernSpinner label="Đang tải bài học" />);
    expect(screen.getByRole("progressbar", { name: "Đang tải bài học" })).toBeTruthy();
  });

  it("hides itself from assistive tech when decorative", () => {
    const { container } = render(<ModernSpinner decorative />);
    expect(screen.queryByRole("progressbar")).toBeNull();
    const el = container.firstElementChild as HTMLElement;
    expect(el.getAttribute("aria-hidden")).toBe("true");
  });

  it("applies width and height from size prop", () => {
    render(<ModernSpinner size={40} />);
    const el = screen.getByRole("progressbar");
    expect(el.style.width).toBe("40px");
    expect(el.style.height).toBe("40px");
  });
});

describe("ModernProgressBar", () => {
  const valueCases: Array<{ label: string; value: number; now: string; width: string }> = [
    { label: "40", value: 40, now: "40", width: "40%" },
    { label: "33.333", value: 33.333, now: "33", width: "33.333%" },
    { label: "-5", value: -5, now: "0", width: "0%" },
    { label: "NaN", value: Number.NaN, now: "0", width: "0%" },
    { label: "140", value: 140, now: "100", width: "100%" },
  ];

  for (const tc of valueCases) {
    it(`maps value=${tc.label} to aria-valuenow="${tc.now}" and fill width "${tc.width}"`, () => {
      render(<ModernProgressBar value={tc.value} />);
      const bar = screen.getByRole("progressbar", { name: "Tiến độ" });
      expect(bar.getAttribute("aria-valuenow")).toBe(tc.now);
      expect(bar.getAttribute("aria-valuemin")).toBe("0");
      expect(bar.getAttribute("aria-valuemax")).toBe("100");
      const fill = bar.firstElementChild as HTMLElement;
      expect(fill.style.width).toBe(tc.width);
    });
  }

  it("renders indeterminate progress without aria-valuenow or inline fill width", () => {
    render(<ModernProgressBar />);
    const bar = screen.getByRole("progressbar", { name: "Tiến độ" });
    expect(bar.getAttribute("aria-valuenow")).toBeNull();
    const fill = bar.firstElementChild as HTMLElement;
    expect(fill.style.width).toBe("");
  });

  it("supports en locale, label override, and decorative mode", () => {
    const first = render(
      <ModernUIProvider locale="en">
        <ModernProgressBar value={50} />
      </ModernUIProvider>,
    );
    expect(screen.getByRole("progressbar", { name: "Progress" })).toBeTruthy();
    first.unmount();

    const second = render(<ModernProgressBar value={50} label="Đang tải tệp" />);
    expect(screen.getByRole("progressbar", { name: "Đang tải tệp" })).toBeTruthy();
    second.unmount();

    const { container } = render(<ModernProgressBar value={50} decorative />);
    expect(screen.queryByRole("progressbar")).toBeNull();
    const el = container.firstElementChild as HTMLElement;
    expect(el.getAttribute("aria-hidden")).toBe("true");
  });
});
