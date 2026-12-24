import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createRef, useEffect } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ModernTooltip } from "../src";

afterEach(cleanup);

describe("ModernTooltip", () => {
  it("opens on focus, closes on Escape keeping focus on trigger, and wires aria-describedby", async () => {
    const user = userEvent.setup();
    render(
      <ModernTooltip title="Gợi ý hữu ích">
        <button type="button">Lưu</button>
      </ModernTooltip>,
    );
    const button = screen.getByRole("button", { name: "Lưu" });
    await user.tab();
    expect(document.activeElement).toBe(button);

    const tooltip = await screen.findByRole("tooltip");
    expect(tooltip.textContent).toContain("Gợi ý hữu ích");
    expect(button.getAttribute("aria-describedby")).toBeTruthy();

    await user.keyboard("{Escape}");
    expect(screen.queryByRole("tooltip")).toBeNull();
    expect(document.activeElement).toBe(button);
  });

  it("renders nothing for empty titles and keeps child DOM node mounted when toggling title", async () => {
    const user = userEvent.setup();
    let mountCount = 0;
    let unmountCount = 0;
    function TrackedButton(props: React.ButtonHTMLAttributes<HTMLButtonElement>) {
      useEffect(() => {
        mountCount += 1;
        return () => {
          unmountCount += 1;
        };
      }, []);
      return (
        <button type="button" {...props}>
          Theo dõi
        </button>
      );
    }

    const { rerender } = render(
      <ModernTooltip title={null}>
        <TrackedButton />
      </ModernTooltip>,
    );
    const button = screen.getByRole("button", { name: "Theo dõi" });
    await user.tab();
    expect(document.activeElement).toBe(button);
    await new Promise((resolve) => setTimeout(resolve, 150));
    expect(document.querySelector('[role="tooltip"]')).toBeNull();
    expect(screen.queryByRole("tooltip")).toBeNull();

    for (const empty of [undefined, "", false] as const) {
      rerender(
        <ModernTooltip title={empty}>
          <TrackedButton />
        </ModernTooltip>,
      );
      await user.tab();
      await user.tab({ shift: true });
      expect(document.activeElement).toBe(button);
      await new Promise((resolve) => setTimeout(resolve, 150));
      expect(document.querySelector('[role="tooltip"]')).toBeNull();
      expect(screen.queryByRole("tooltip")).toBeNull();
    }

    rerender(
      <ModernTooltip title="Có chữ">
        <TrackedButton />
      </ModernTooltip>,
    );
    expect(screen.getByRole("button", { name: "Theo dõi" })).toBe(button);

    rerender(
      <ModernTooltip title="">
        <TrackedButton />
      </ModernTooltip>,
    );
    expect(screen.getByRole("button", { name: "Theo dõi" })).toBe(button);
    expect(mountCount).toBe(1);
    expect(unmountCount).toBe(0);
  });

  it("omits aria-describedby when title matches button name (text, aria-label, or aria-labelledby)", async () => {
    const user = userEvent.setup();

    // Text content match
    const first = render(
      <ModernTooltip title="Trang chủ">
        <button type="button">Trang chủ</button>
      </ModernTooltip>,
    );
    await user.tab();
    await screen.findByRole("tooltip");
    expect(
      screen.getByRole("button", { name: "Trang chủ" }).getAttribute("aria-describedby"),
    ).toBeNull();
    first.unmount();

    // aria-label match
    const second = render(
      <ModernTooltip title="Cài đặt">
        <button type="button" aria-label="Cài đặt">
          *
        </button>
      </ModernTooltip>,
    );
    await user.tab();
    await screen.findByRole("tooltip");
    expect(
      screen.getByRole("button", { name: "Cài đặt" }).getAttribute("aria-describedby"),
    ).toBeNull();
    second.unmount();

    // aria-labelledby match
    render(
      <>
        <span id="lbl-1">Hồ sơ</span>
        <ModernTooltip title="Hồ sơ">
          <button type="button" aria-labelledby="lbl-1">
            #
          </button>
        </ModernTooltip>
      </>,
    );
    await user.tab();
    await screen.findByRole("tooltip");
    expect(
      screen.getByRole("button", { name: "Hồ sơ" }).getAttribute("aria-describedby"),
    ).toBeNull();
  });

  it("merges tooltip id with existing aria-describedby when title differs from name", async () => {
    const user = userEvent.setup();
    render(
      <>
        <span id="hint">Mẹo sẵn có</span>
        <ModernTooltip title="Mô tả khác">
          <button type="button" aria-describedby="hint">
            Lưu
          </button>
        </ModernTooltip>
      </>,
    );
    const button = screen.getByRole("button", { name: "Lưu" });
    await user.tab();
    await screen.findByRole("tooltip");
    const tokens = (button.getAttribute("aria-describedby") ?? "").split(/\s+/).filter(Boolean);
    expect(tokens).toContain("hint");
    expect(tokens.length).toBeGreaterThanOrEqual(2);
  });

  it("forwards ref and preserves button onClick handler", () => {
    const ref = createRef<HTMLButtonElement>();
    const onClick = vi.fn();
    render(
      <ModernTooltip title="Bấm tôi">
        <button ref={ref} type="button" onClick={onClick}>
          Hành động
        </button>
      </ModernTooltip>,
    );
    const button = screen.getByRole("button", { name: "Hành động" });
    expect(ref.current).toBe(button);
    fireEvent.click(button);
    expect(onClick).toHaveBeenCalledTimes(1);
  });
});
