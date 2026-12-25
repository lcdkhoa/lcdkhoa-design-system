import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ModernSlider } from "../src";

afterEach(cleanup);

function getRatio(container: HTMLElement): string {
  const root = container.firstElementChild as HTMLElement;
  return root.style.getPropertyValue("--lcd-slider-ratio");
}

describe("ModernSlider — value and ratio", () => {
  it.each([
    ["value={25}", { value: 25, onChange: () => {} }, "0.25"],
    ["no value, no defaultValue", {}, "0.5"],
    ["min={-50} max={50} value={0}", { min: -50, max: 50, value: 0, onChange: () => {} }, "0.5"],
    ["min={10} max={10} value={10}", { min: 10, max: 10, value: 10, onChange: () => {} }, "0"],
    ["value={140}", { value: 140, onChange: () => {} }, "1"],
    [
      "min={0} max={100} step={5} value={33}",
      { min: 0, max: 100, step: 5, value: 33, onChange: () => {} },
      "0.35",
    ],
  ])("computes --lcd-slider-ratio for %s", (_label, props, expected) => {
    const { container } = render(<ModernSlider aria-label="Âm lượng" {...props} />);
    expect(getRatio(container)).toBe(expected);
  });

  it("updates ratio when controlled value changes from 25 to 60", () => {
    const { container, rerender } = render(
      <ModernSlider aria-label="Âm lượng" value={25} onChange={() => {}} />,
    );
    expect(getRatio(container)).toBe("0.25");
    rerender(<ModernSlider aria-label="Âm lượng" value={60} onChange={() => {}} />);
    expect(getRatio(container)).toBe("0.6");
  });

  it("resets ratio back to defaultValue after form.reset()", () => {
    vi.useFakeTimers();
    try {
      const { container } = render(
        <form>
          <ModernSlider aria-label="Âm lượng" defaultValue={20} />
        </form>,
      );
      const form = container.querySelector("form")!;
      const root = form.firstElementChild as HTMLElement;
      const input = screen.getByRole("slider", { name: "Âm lượng" }) as HTMLInputElement;
      expect(root.style.getPropertyValue("--lcd-slider-ratio")).toBe("0.2");

      fireEvent.input(input, { target: { value: "80" } });
      expect(root.style.getPropertyValue("--lcd-slider-ratio")).toBe("0.8");

      act(() => {
        form.reset();
        vi.runAllTimers();
      });
      expect(root.style.getPropertyValue("--lcd-slider-ratio")).toBe("0.2");
    } finally {
      vi.useRealTimers();
    }
  });

  it("emits --lcd-slider-ratio during SSR renderToString", () => {
    const html = renderToString(
      <ModernSlider aria-label="Âm lượng" value={25} onChange={() => {}} />,
    );
    expect(html).toContain("--lcd-slider-ratio:0.25");
  });

  it("snaps ratio back to controlled value after input when parent does not update it", () => {
    const onChange = vi.fn();
    const { container } = render(
      <ModernSlider aria-label="Âm lượng" value={25} onChange={onChange} />,
    );
    const input = screen.getByRole("slider", { name: "Âm lượng" });
    fireEvent.input(input, { target: { value: "80" } });
    expect(getRatio(container)).toBe("0.25");
  });
});

describe("ModernSlider — formatting and value display", () => {
  it("applies formatValue to aria-valuetext and displayed value", () => {
    const { container } = render(
      <ModernSlider
        aria-label="Tiến độ"
        value={25}
        showValue
        formatValue={(v) => `${v}%`}
        onChange={() => {}}
      />,
    );
    const input = screen.getByRole("slider", { name: "Tiến độ" });
    expect(input.getAttribute("aria-valuetext")).toBe("25%");
    const valueEl = container.querySelector('input ~ [aria-hidden="true"]') as HTMLElement;
    expect(valueEl.textContent).toBe("25%");
  });

  it("omits aria-valuetext and displays raw number when formatValue is absent", () => {
    const { container } = render(
      <ModernSlider aria-label="Tiến độ" value={25} showValue onChange={() => {}} />,
    );
    const input = screen.getByRole("slider", { name: "Tiến độ" });
    expect(input.hasAttribute("aria-valuetext")).toBe(false);
    const valueEl = container.querySelector('input ~ [aria-hidden="true"]') as HTMLElement;
    expect(valueEl.textContent).toBe("25");
  });

  it("preserves explicit aria-valuetext passed by caller", () => {
    render(
      <ModernSlider
        aria-label="Tiến độ"
        value={25}
        aria-valuetext="Một phần tư"
        formatValue={(v) => `${v}%`}
        onChange={() => {}}
      />,
    );
    const input = screen.getByRole("slider", { name: "Tiến độ" });
    expect(input.getAttribute("aria-valuetext")).toBe("Một phần tư");
  });

  it("omits displayed value span when showValue is false", () => {
    const { container } = render(
      <ModernSlider aria-label="Tiến độ" value={25} showValue={false} onChange={() => {}} />,
    );
    expect(container.querySelector('input ~ [aria-hidden="true"]')).toBeNull();
  });
});

describe("ModernSlider — marks", () => {
  it("renders 11 marks for min=0 max=100 step=10", () => {
    const { container } = render(
      <ModernSlider aria-label="Điểm" min={0} max={100} step={10} marks defaultValue={50} />,
    );
    expect(container.querySelectorAll("[data-slider-mark]").length).toBe(11);
  });

  it("renders 47 marks for decimal step min=0.02 max=0.25 step=0.005", () => {
    const { container } = render(
      <ModernSlider
        aria-label="Tỉ lệ"
        min={0.02}
        max={0.25}
        step={0.005}
        marks
        defaultValue={0.1}
      />,
    );
    expect(container.querySelectorAll("[data-slider-mark]").length).toBe(47);
  });

  it("renders no marks when count exceeds 50, step='any', or default step", () => {
    const { container: c1 } = render(
      <ModernSlider aria-label="A" min={0} max={100} step={2} marks defaultValue={50} />,
    );
    expect(c1.querySelectorAll("[data-slider-mark]").length).toBe(0);

    const { container: c2 } = render(
      <ModernSlider aria-label="B" min={0} max={100} step="any" marks defaultValue={50} />,
    );
    expect(c2.querySelectorAll("[data-slider-mark]").length).toBe(0);

    const { container: c3 } = render(
      <ModernSlider aria-label="C" min={0} max={100} marks defaultValue={50} />,
    );
    expect(c3.querySelectorAll("[data-slider-mark]").length).toBe(0);
  });
});

describe("ModernSlider — callback order and off-step max", () => {
  it("calls onChange before onCommit for keyboard step and for drag release", () => {
    const order: string[] = [];
    render(
      <ModernSlider
        aria-label="Âm lượng"
        defaultValue={50}
        onChange={(e) => order.push(`change:${e.target.value}`)}
        onCommit={(v) => order.push(`commit:${v}`)}
      />,
    );
    const input = screen.getByRole("slider", { name: "Âm lượng" });

    // Keyboard step (no pointer held)
    fireEvent.change(input, { target: { value: "51" } });
    expect(order).toEqual(["change:51", "commit:51"]);

    // Drag step (pointer held -> change -> release)
    order.length = 0;
    fireEvent.pointerDown(input);
    fireEvent.change(input, { target: { value: "70" } });
    expect(order).toEqual(["change:70"]);
    fireEvent.pointerUp(document);
    expect(order).toEqual(["change:70", "commit:70"]);
  });

  it("clamps to largest step <= max when max is not on a step (controlled, uncontrolled, SSR)", () => {
    const { container: c1, unmount } = render(
      <ModernSlider
        aria-label="Bước lẻ"
        min={0}
        max={10}
        step={4}
        value={10}
        showValue
        onChange={() => {}}
      />,
    );
    expect(getRatio(c1)).toBe("0.8");
    expect(c1.querySelector('input ~ [aria-hidden="true"]')?.textContent).toBe("8");
    unmount();

    const { container: c2 } = render(
      <ModernSlider
        aria-label="Bước lẻ không điều khiển"
        min={0}
        max={10}
        step={4}
        defaultValue={10}
        showValue
      />,
    );
    expect(getRatio(c2)).toBe("0.8");
    expect(c2.querySelector('input ~ [aria-hidden="true"]')?.textContent).toBe("8");

    const html = renderToString(
      <ModernSlider
        aria-label="SSR bước lẻ"
        min={0}
        max={10}
        step={4}
        value={10}
        showValue
        onChange={() => {}}
      />,
    );
    expect(html).toContain("--lcd-slider-ratio:0.8");
    expect(html).toContain(">8</span>");
  });
});
