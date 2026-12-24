import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { hydrateRoot } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ModernAvatar } from "../src";

afterEach(cleanup);

describe("ModernAvatar", () => {
  it("extracts uppercase Vietnamese initial properly including NFD input", () => {
    const cases = [
      { name: "nguyễn An", expected: "N" },
      { name: "ánh".normalize("NFD"), expected: "Á" },
      { name: "  đức", expected: "Đ" },
    ];
    for (const tc of cases) {
      const { container, unmount } = render(<ModernAvatar name={tc.name} />);
      expect(container.textContent).toBe(tc.expected);
      expect(Array.from(container.textContent ?? "")).toHaveLength(1);
      unmount();
    }
  });

  it("renders UserCircleIcon when name is empty or whitespace", () => {
    for (const name of ["", "   "]) {
      const { container, unmount } = render(<ModernAvatar name={name} />);
      expect(container.querySelector("svg")).not.toBeNull();
      unmount();
    }
  });

  it("renders children instead of initial when no image is shown", () => {
    render(
      <ModernAvatar name="Nguyễn An">
        <span data-testid="custom-icon">*</span>
      </ModernAvatar>,
    );
    expect(screen.getByTestId("custom-icon").textContent).toBe("*");
    expect(screen.queryByText("N")).toBeNull();
  });

  it("skips img for null or empty src, falls back on error, and retries when src changes", () => {
    const first = render(<ModernAvatar name="An" src={null} />);
    expect(first.container.querySelector("img")).toBeNull();
    first.unmount();

    const second = render(<ModernAvatar name="An" src="" />);
    expect(second.container.querySelector("img")).toBeNull();
    second.unmount();

    const { container, rerender } = render(
      <ModernAvatar name="An" src="data:image/png;base64,bad" />,
    );
    const img = container.querySelector("img");
    expect(img).not.toBeNull();
    fireEvent.error(img!);
    expect(container.querySelector("img")).toBeNull();
    expect(container.textContent).toBe("A");

    rerender(<ModernAvatar name="An" src="data:image/png;base64,next" />);
    expect(container.querySelector("img")?.getAttribute("src")).toBe("data:image/png;base64,next");
  });

  it("switches to fallback after hydrating an already-broken SSR img without console.error", () => {
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    const host = document.createElement("div");
    document.body.appendChild(host);
    try {
      const src = "data:image/png;base64,broken";
      host.innerHTML = renderToString(<ModernAvatar name="Lan" src={src} />);
      const img = host.querySelector("img") as HTMLImageElement;
      expect(img).not.toBeNull();
      Object.defineProperty(img, "complete", { value: true, configurable: true });
      Object.defineProperty(img, "naturalWidth", { value: 0, configurable: true });

      let root: ReturnType<typeof hydrateRoot>;
      act(() => {
        root = hydrateRoot(host, <ModernAvatar name="Lan" src={src} />);
      });
      expect(host.querySelector("img")).toBeNull();
      expect(host.textContent).toBe("L");
      expect(errorSpy).not.toHaveBeenCalled();
      act(() => {
        root.unmount();
      });
    } finally {
      host.remove();
      errorSpy.mockRestore();
    }
  });

  it("is decorative by default and exposes exactly one img role when alt is provided", () => {
    const first = render(<ModernAvatar name="An" />);
    expect(screen.queryByRole("img")).toBeNull();
    const fallback = first.container.querySelector('[aria-hidden="true"]');
    expect(fallback?.textContent).toBe("A");
    first.unmount();

    const second = render(
      <ModernAvatar name="An" src="data:image/png;base64,ok" alt="Ảnh của An" />,
    );
    expect(screen.getAllByRole("img", { name: "Ảnh của An" })).toHaveLength(1);
    second.unmount();

    render(<ModernAvatar name="An" alt="Ảnh của An" />);
    expect(screen.getAllByRole("img", { name: "Ảnh của An" })).toHaveLength(1);
  });

  it("ignores false and empty string children and falls back to initial", () => {
    const first = render(<ModernAvatar name="nguyễn An">{false}</ModernAvatar>);
    expect(first.container.textContent).toBe("N");
    first.unmount();

    render(<ModernAvatar name="đức">{""}</ModernAvatar>);
    expect(document.body.textContent).toBe("Đ");
  });

  it("marks image state via data-has-image for transparent background styling", () => {
    const { container, rerender } = render(
      <ModernAvatar name="An" src="data:image/png;base64,ok" />,
    );
    const root = container.firstElementChild as HTMLElement;
    expect(root.getAttribute("data-has-image")).toBe("true");

    rerender(<ModernAvatar name="An" />);
    expect(root.getAttribute("data-has-image")).toBeNull();
  });

  it("uses aria-label like alt when alt is empty, for both image and fallback, with one role=img", () => {
    const first = render(
      <ModernAvatar name="An" src="data:image/png;base64,ok" aria-label="Ảnh người dùng" />,
    );
    expect(screen.getAllByRole("img", { name: "Ảnh người dùng" })).toHaveLength(1);
    first.unmount();

    render(<ModernAvatar name="An" aria-label="Ảnh người dùng" />);
    expect(screen.getAllByRole("img", { name: "Ảnh người dùng" })).toHaveLength(1);
  });

  it("retries src A after A fails, changes to B, and changes back to A", () => {
    const srcA = "data:image/png;base64,a";
    const srcB = "data:image/png;base64,b";
    const { container, rerender } = render(<ModernAvatar name="An" src={srcA} />);

    fireEvent.error(container.querySelector("img")!);
    expect(container.querySelector("img")).toBeNull();
    expect(container.textContent).toBe("A");

    rerender(<ModernAvatar name="An" src={srcB} />);
    expect(container.querySelector("img")?.getAttribute("src")).toBe(srcB);

    rerender(<ModernAvatar name="An" src={srcA} />);
    expect(container.querySelector("img")?.getAttribute("src")).toBe(srcA);
  });
});
