import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import type { CSSProperties } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ModernDrawer, ModernUIProvider } from "../src";

afterEach(cleanup);

describe("ModernDrawer", () => {
  it("renders a named dialog with no console.error", () => {
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    try {
      render(
        <ModernDrawer open onClose={() => {}} aria-label="Menu chính">
          <p>Nội dung</p>
        </ModernDrawer>,
      );
      expect(screen.getByRole("dialog", { name: "Menu chính" })).toBeTruthy();
      expect(errorSpy).not.toHaveBeenCalled();
    } finally {
      errorSpy.mockRestore();
    }
  });

  it("forwards className, style, and --lh-* custom properties to the dialog frame", () => {
    render(
      <ModernDrawer
        open
        onClose={() => {}}
        aria-label="Menu chính"
        className="custom-drawer"
        style={{ "--lh-surface-card": "var(--lh-surface-raised)" } as CSSProperties}
      >
        <p>Nội dung</p>
      </ModernDrawer>,
    );
    const dialog = screen.getByRole("dialog", { name: "Menu chính" });
    expect(dialog.classList.contains("custom-drawer")).toBe(true);
    expect(dialog.style.getPropertyValue("--lh-surface-card")).toBe("var(--lh-surface-raised)");
  });

  it("renders localized close button that calls onClose once when clicked", () => {
    const onClose = vi.fn();
    const { unmount } = render(
      <ModernDrawer open onClose={onClose} aria-label="Menu chính">
        <p>Nội dung</p>
      </ModernDrawer>,
    );
    fireEvent.click(screen.getByRole("button", { name: "Đóng" }));
    expect(onClose).toHaveBeenCalledTimes(1);
    unmount();

    const onCloseEn = vi.fn();
    render(
      <ModernUIProvider locale="en">
        <ModernDrawer open onClose={onCloseEn} aria-label="Main menu">
          <p>Content</p>
        </ModernDrawer>
      </ModernUIProvider>,
    );
    fireEvent.click(screen.getByRole("button", { name: "Close" }));
    expect(onCloseEn).toHaveBeenCalledTimes(1);
  });

  it("does not call onClose when clicking a link inside the drawer", () => {
    const onClose = vi.fn();
    render(
      <ModernDrawer open onClose={onClose} aria-label="Menu chính">
        <a
          href="/docs"
          onClick={(e) => {
            e.preventDefault();
          }}
        >
          Tài liệu
        </a>
      </ModernDrawer>,
    );
    fireEvent.click(screen.getByRole("link", { name: "Tài liệu" }));
    expect(onClose).not.toHaveBeenCalled();
  });

  it("renders nothing in DOM when open is false", () => {
    render(
      <ModernDrawer open={false} onClose={() => {}} aria-label="Menu chính">
        <p>Nội dung</p>
      </ModernDrawer>,
    );
    expect(screen.queryByRole("dialog")).toBeNull();
  });
});
