import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { StrictMode } from "react";
import { hydrateRoot } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ModernLoadingOverlay } from "../src/components/ModernLoadingOverlay";
import { ModernSnackbar } from "../src/components/ModernSnackbar";

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  delete (document as { hidden?: boolean }).hidden;
});

describe("ModernSnackbar", () => {
  it("calls onClose once after 3000 ms", () => {
    vi.useFakeTimers();
    const onClose = vi.fn();

    render(<ModernSnackbar open message="Đã lưu" onClose={onClose} />);

    act(() => {
      vi.advanceTimersByTime(2999);
    });
    expect(onClose).not.toHaveBeenCalled();

    act(() => {
      vi.advanceTimersByTime(1);
    });
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("pauses countdown when tab is hidden and resumes with remaining time", () => {
    vi.useFakeTimers();
    const onClose = vi.fn();
    let hidden = false;

    Object.defineProperty(document, "hidden", {
      configurable: true,
      get: () => hidden,
    });

    render(<ModernSnackbar open message="Đang chạy" autoHideDuration={3000} onClose={onClose} />);

    act(() => {
      vi.advanceTimersByTime(1000);
    });

    hidden = true;
    act(() => {
      document.dispatchEvent(new Event("visibilitychange"));
      vi.advanceTimersByTime(5000);
    });
    expect(onClose).not.toHaveBeenCalled();

    hidden = false;
    act(() => {
      document.dispatchEvent(new Event("visibilitychange"));
      vi.advanceTimersByTime(1999);
    });
    expect(onClose).not.toHaveBeenCalled();

    act(() => {
      vi.advanceTimersByTime(1);
    });
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("restarts countdown when string message changes, not when node message is recreated", () => {
    vi.useFakeTimers();
    const onClose = vi.fn();

    const { rerender } = render(
      <ModernSnackbar open message="Một" autoHideDuration={3000} onClose={onClose} />,
    );

    act(() => {
      vi.advanceTimersByTime(2000);
    });

    rerender(<ModernSnackbar open message="Hai" autoHideDuration={3000} onClose={onClose} />);

    act(() => {
      vi.advanceTimersByTime(2000);
    });
    expect(onClose).not.toHaveBeenCalled();

    act(() => {
      vi.advanceTimersByTime(1000);
    });
    expect(onClose).toHaveBeenCalledTimes(1);

    const onCloseNode = vi.fn();
    const { rerender: rerenderNode } = render(
      <ModernSnackbar
        open
        message={<strong>Xin chào</strong>}
        autoHideDuration={3000}
        onClose={onCloseNode}
      />,
    );

    act(() => {
      vi.advanceTimersByTime(2000);
    });

    rerenderNode(
      <ModernSnackbar
        open
        message={<strong>Xin chào</strong>}
        autoHideDuration={3000}
        onClose={onCloseNode}
      />,
    );

    act(() => {
      vi.advanceTimersByTime(1000);
    });
    expect(onCloseNode).toHaveBeenCalledTimes(1);
  });

  it("never closes when autoHideDuration is null", () => {
    vi.useFakeTimers();
    const onClose = vi.fn();

    render(<ModernSnackbar open message="Giữ nguyên" autoHideDuration={null} onClose={onClose} />);

    act(() => {
      vi.advanceTimersByTime(60000);
    });
    expect(onClose).not.toHaveBeenCalled();
  });

  it("stays paused when autoHideDuration changes while the toast has focus", () => {
    vi.useFakeTimers();
    const onClose = vi.fn();

    const { rerender } = render(
      <ModernSnackbar open message="Đang xem" autoHideDuration={3000} onClose={onClose} />,
    );

    const toast = screen.getByText("Đang xem").closest("li")!;
    act(() => {
      fireEvent.focus(toast);
      toast.focus();
    });

    rerender(<ModernSnackbar open message="Đang xem" autoHideDuration={1000} onClose={onClose} />);

    act(() => {
      vi.advanceTimersByTime(5000);
    });
    expect(onClose).not.toHaveBeenCalled();

    act(() => {
      fireEvent.blur(toast);
      toast.blur();
      vi.advanceTimersByTime(1000);
    });
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});

describe("ModernLoadingOverlay", () => {
  it("blocks background button with inert and restores focus after closing", async () => {
    const user = userEvent.setup();
    const onBehindClick = vi.fn();

    const { rerender, container } = render(
      <div>
        <button type="button" onClick={onBehindClick}>
          Lưu
        </button>
        <ModernLoadingOverlay open={false} />
      </div>,
    );

    const button = screen.getByRole("button", { name: "Lưu" });
    button.focus();

    rerender(
      <div>
        <button type="button" onClick={onBehindClick}>
          Lưu
        </button>
        <ModernLoadingOverlay open />
      </div>,
    );

    const wrapper = container;
    expect(wrapper.hasAttribute("inert")).toBe(true);

    await user.keyboard("{Enter}");
    expect(onBehindClick).not.toHaveBeenCalled();

    rerender(
      <div>
        <button type="button" onClick={onBehindClick}>
          Lưu
        </button>
        <ModernLoadingOverlay open={false} />
      </div>,
    );

    await Promise.resolve();
    expect(wrapper.hasAttribute("inert")).toBe(false);
    expect(document.activeElement).toBe(button);
  });

  it("keeps the page inert until both overlapping overlays close", () => {
    const { rerender, container } = render(
      <div>
        <button type="button">Nền</button>
        <ModernLoadingOverlay open />
        <ModernLoadingOverlay open />
      </div>,
    );

    const wrapper = container;
    expect(wrapper.hasAttribute("inert")).toBe(true);

    rerender(
      <div>
        <button type="button">Nền</button>
        <ModernLoadingOverlay open />
        <ModernLoadingOverlay open={false} />
      </div>,
    );
    expect(wrapper.hasAttribute("inert")).toBe(true);

    rerender(
      <div>
        <button type="button">Nền</button>
        <ModernLoadingOverlay open={false} />
        <ModernLoadingOverlay open={false} />
      </div>,
    );
    expect(wrapper.hasAttribute("inert")).toBe(false);
  });

  it("prevents Escape from reaching a keydown listener on document", () => {
    const onDocKeyDown = vi.fn();
    document.addEventListener("keydown", onDocKeyDown, true);

    try {
      render(<ModernLoadingOverlay open />);
      const dialog = screen.getByRole("dialog");
      fireEvent.keyDown(dialog, { key: "Escape" });
      expect(onDocKeyDown).not.toHaveBeenCalled();
    } finally {
      document.removeEventListener("keydown", onDocKeyDown, true);
    }
  });

  it("blocks background after hydrating with open=true", async () => {
    const container = document.createElement("div");
    document.body.appendChild(container);
    const ui = (
      <div>
        <button type="button">Nền</button>
        <ModernLoadingOverlay open />
      </div>
    );
    container.innerHTML = renderToString(ui);

    let root: ReturnType<typeof hydrateRoot> | null = null;
    try {
      await act(async () => {
        root = hydrateRoot(container, ui);
      });
      expect(container.hasAttribute("inert")).toBe(true);
    } finally {
      await act(async () => {
        root?.unmount();
      });
      container.remove();
    }
  });

  it("descends past excluded siblings so non-excluded content is still inert", () => {
    const { container } = render(
      <div>
        <button type="button">Bị chặn</button>
        <div data-radix-aria-hidden-exclude="">Thông báo</div>
      </div>,
    );

    render(<ModernLoadingOverlay open />);

    const button = screen.getByRole("button", { name: "Bị chặn" });
    const excluded = container.querySelector("[data-radix-aria-hidden-exclude]")!;
    expect(button.closest("[inert]")).not.toBeNull();
    expect(excluded.closest("[inert]")).toBeNull();
  });

  it("restores focus to opener under StrictMode", async () => {
    const { rerender } = render(
      <StrictMode>
        <button type="button">Lưu</button>
        <ModernLoadingOverlay open={false} />
      </StrictMode>,
    );

    const button = screen.getByRole("button", { name: "Lưu" });
    button.focus();

    rerender(
      <StrictMode>
        <button type="button">Lưu</button>
        <ModernLoadingOverlay open />
      </StrictMode>,
    );

    rerender(
      <StrictMode>
        <button type="button">Lưu</button>
        <ModernLoadingOverlay open={false} />
      </StrictMode>,
    );

    await Promise.resolve();
    expect(document.activeElement).toBe(button);
  });

  it("restores focus to original opener when overlay A closes as B opens", async () => {
    const { rerender } = render(
      <div>
        <button type="button">Lưu</button>
        <ModernLoadingOverlay open={false} label="A" />
        <ModernLoadingOverlay open={false} label="B" />
      </div>,
    );

    const button = screen.getByRole("button", { name: "Lưu" });
    button.focus();

    rerender(
      <div>
        <button type="button">Lưu</button>
        <ModernLoadingOverlay open label="A" />
        <ModernLoadingOverlay open={false} label="B" />
      </div>,
    );

    rerender(
      <div>
        <button type="button">Lưu</button>
        <ModernLoadingOverlay open={false} label="A" />
        <ModernLoadingOverlay open label="B" />
      </div>,
    );
    await Promise.resolve();

    rerender(
      <div>
        <button type="button">Lưu</button>
        <ModernLoadingOverlay open={false} label="A" />
        <ModernLoadingOverlay open={false} label="B" />
      </div>,
    );
    await Promise.resolve();

    expect(document.activeElement).toBe(button);
  });

  it("stacks sequentially opened overlays and stops native pointerdown propagation", () => {
    const docPointer = vi.fn();
    document.addEventListener("pointerdown", docPointer);
    const { rerender } = render(
      <>
        <button type="button">Opener</button>
        <ModernLoadingOverlay open label="Đang tải 1" />
      </>,
    );
    rerender(
      <>
        <button type="button">Opener</button>
        <ModernLoadingOverlay open label="Đang tải 1" />
        <ModernLoadingOverlay open label="Đang tải 2" />
      </>,
    );

    const dialogs = screen.getAllByRole("dialog");
    expect(dialogs).toHaveLength(2);
    fireEvent.pointerDown(dialogs[0]!.parentElement!);
    expect(docPointer).not.toHaveBeenCalled();
    document.removeEventListener("pointerdown", docPointer);
  });
});

describe("ModernSnackbar visibility pause", () => {
  it("pauses countdown while document is hidden and resumes when visible", () => {
    vi.useFakeTimers();
    const onClose = vi.fn();
    const hiddenGetter = vi.spyOn(document, "hidden", "get");
    hiddenGetter.mockReturnValue(false);

    render(<ModernSnackbar open autoHideDuration={1000} message="Tự ẩn" onClose={onClose} />);
    act(() => {
      vi.advanceTimersByTime(400);
    });
    expect(onClose).not.toHaveBeenCalled();

    hiddenGetter.mockReturnValue(true);
    document.dispatchEvent(new Event("visibilitychange"));
    act(() => {
      vi.advanceTimersByTime(2000);
    });
    expect(onClose).not.toHaveBeenCalled();

    hiddenGetter.mockReturnValue(false);
    document.dispatchEvent(new Event("visibilitychange"));
    act(() => {
      vi.advanceTimersByTime(700);
    });
    expect(onClose).toHaveBeenCalledTimes(1);

    hiddenGetter.mockRestore();
  });
});
