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

  it("suppresses refocus tooltip while controlled layer closes and clears when focus moves elsewhere", async () => {
    const user = userEvent.setup();
    const onBlur = vi.fn();
    let capturedNode: HTMLElement | null = null;
    const setNodeRef = (node: HTMLElement | null) => {
      capturedNode = node;
    };

    const layer = document.createElement("div");
    layer.id = "controlled-layer";
    const layerBtn = document.createElement("button");
    layerBtn.type = "button";
    layerBtn.textContent = "Inside";
    layer.appendChild(layerBtn);
    document.body.appendChild(layer);

    try {
      // Render with forwarded aria-expanded, aria-controls, ref, and onBlur
      const ExtraTooltip = (props: Record<string, unknown>) => (
        <ModernTooltip title="Mở lớp" {...(props as object)}>
          <button type="button">Mở</button>
        </ModernTooltip>
      );

      const { rerender } = render(
        <div>
          <ExtraTooltip
            aria-expanded={true}
            aria-controls="controlled-layer"
            onBlur={onBlur}
            ref={setNodeRef}
          />
          <button type="button">Khác</button>
        </div>,
      );

      const openBtn = screen.getByRole("button", { name: "Mở" });
      expect(capturedNode).toBe(openBtn);
      // Blur while expanded must not clear suppression or hide forwarded onBlur
      fireEvent.blur(openBtn);
      expect(onBlur).toHaveBeenCalledTimes(1);

      // Focus inside the controlled layer while closing keeps suppression active
      layerBtn.focus();
      rerender(
        <div>
          <ExtraTooltip
            aria-expanded={false}
            aria-controls={undefined}
            onBlur={onBlur}
            ref={setNodeRef}
          />
          <button type="button">Khác</button>
        </div>,
      );
      expect(document.activeElement).toBe(layerBtn);

      // Moving focus to another live element clears suppression
      const otherBtn = screen.getByRole("button", { name: "Khác" });
      otherBtn.focus();
      await user.tab({ shift: true });
      expect(document.activeElement).toBe(openBtn);
      const tip = await screen.findByRole("tooltip");
      expect(tip.textContent).toContain("Mở lớp");

      // Closing while focus is already on another element clears immediately
      rerender(
        <div>
          <ExtraTooltip
            aria-expanded={true}
            aria-controls="controlled-layer"
            onBlur={onBlur}
            ref={setNodeRef}
          />
          <button type="button">Khác</button>
        </div>,
      );
      otherBtn.focus();
      rerender(
        <div>
          <ExtraTooltip
            aria-expanded={false}
            aria-controls={undefined}
            onBlur={onBlur}
            ref={setNodeRef}
          />
          <button type="button">Khác</button>
        </div>,
      );
      await user.tab({ shift: true });
      expect(document.activeElement).toBe(openBtn);
      expect((await screen.findByRole("tooltip")).textContent).toContain("Mở lớp");
    } finally {
      layer.remove();
    }
  });

  it("restores aria-describedby without duplicates when title changes from matching name to different text while open", async () => {
    const user = userEvent.setup();
    const { rerender } = render(
      <>
        <span id="existing-hint">Gợi ý cũ</span>
        <ModernTooltip title="Lưu">
          <button type="button" aria-describedby="existing-hint">
            Lưu
          </button>
        </ModernTooltip>
      </>,
    );
    const button = screen.getByRole("button", { name: "Lưu" });
    await user.tab();
    await screen.findByRole("tooltip");
    expect(button.getAttribute("aria-describedby")).toBe("existing-hint");

    rerender(
      <>
        <span id="existing-hint">Gợi ý cũ</span>
        <ModernTooltip title="Lưu bản nháp ngay">
          <button type="button" aria-describedby="existing-hint">
            Lưu
          </button>
        </ModernTooltip>
      </>,
    );

    const tip = await screen.findByRole("tooltip");
    const tipId = tip.id || tip.querySelector("[role='tooltip']")?.id;
    const tokens = (button.getAttribute("aria-describedby") ?? "").split(/\s+/).filter(Boolean);
    expect(tokens).toContain("existing-hint");
    expect(tipId).toBeTruthy();
    expect(tokens.filter((t) => t === tipId)).toHaveLength(1);
    expect(new Set(tokens).size).toBe(tokens.length);
  });

  it("does not leave dangling aria-describedby when title becomes empty or aria-expanded becomes true while open", async () => {
    const user = userEvent.setup();
    const TriggerTooltip = ({ title, expanded }: { title: string; expanded?: boolean }) => (
      <ModernTooltip title={title} {...({ "aria-expanded": expanded } as object)}>
        <button type="button" aria-describedby="hint-keep">
          Nút
        </button>
      </ModernTooltip>
    );

    const { rerender } = render(
      <>
        <span id="hint-keep">Mẹo</span>
        <TriggerTooltip title="Mô tả khác" />
      </>,
    );
    const button = screen.getByRole("button", { name: "Nút" });
    await user.tab();
    await screen.findByRole("tooltip");
    expect(button.getAttribute("aria-describedby")).toContain("hint-keep");

    // Title becomes empty while open
    rerender(
      <>
        <span id="hint-keep">Mẹo</span>
        <TriggerTooltip title="" />
      </>,
    );
    expect(screen.queryByRole("tooltip")).toBeNull();
    expect(button.getAttribute("aria-describedby")).toBe("hint-keep");

    // Reopen by refocusing, then aria-expanded turns true at the same time title changes
    rerender(
      <>
        <span id="hint-keep">Mẹo</span>
        <TriggerTooltip title="Mô tả mới" />
      </>,
    );
    await user.tab();
    await user.tab({ shift: true });
    await screen.findByRole("tooltip");

    rerender(
      <>
        <span id="hint-keep">Mẹo</span>
        <TriggerTooltip title="Mô tả khác nữa" expanded={true} />
      </>,
    );
    expect(screen.queryByRole("tooltip")).toBeNull();
    expect(button.getAttribute("aria-describedby")).toBe("hint-keep");
  });
});
