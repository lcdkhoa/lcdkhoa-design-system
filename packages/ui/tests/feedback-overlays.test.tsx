import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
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
});
