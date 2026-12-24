import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { StrictMode } from "react";
import { hydrateRoot } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ModernLoadingOverlay } from "../src/components/ModernLoadingOverlay";
import { ModernMenu } from "../src/components/ModernMenu";
import { ModernPopover } from "../src/components/ModernPopover";
import { ModernSelect } from "../src/components/ModernSelect";
import { PopoverShell } from "../src/internal/PopoverShell";

afterEach(cleanup);

describe("ModernPopover", () => {
  it("opens with trigger name, focuses first control, and returns focus on Escape", async () => {
    const user = userEvent.setup();

    render(
      <ModernPopover trigger={<button type="button">Bộ lọc</button>}>
        <button type="button">Áp dụng</button>
      </ModernPopover>,
    );

    const trigger = screen.getByRole("button", { name: "Bộ lọc" });
    await user.click(trigger);

    const dialog = screen.getByRole("dialog", { name: "Bộ lọc" });
    expect(dialog).not.toBeNull();
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Áp dụng" }));

    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(document.activeElement).toBe(trigger);
  });

  it("choosing an option in a ModernSelect inside does not close the popover", async () => {
    const user = userEvent.setup();

    render(
      <ModernPopover trigger={<button type="button">Mở bộ lọc</button>}>
        <ModernSelect
          label="Môn học"
          defaultValue="math"
          options={[
            { value: "math", label: "Toán" },
            { value: "lit", label: "Ngữ văn" },
          ]}
        />
      </ModernPopover>,
    );

    await user.click(screen.getByRole("button", { name: "Mở bộ lọc" }));
    const combobox = screen.getByRole("combobox");
    combobox.focus();
    await user.keyboard("{ArrowDown}");
    await user.keyboard("{ArrowDown}");
    await user.keyboard("{Enter}");

    expect(screen.getByRole("dialog", { name: "Mở bộ lọc" })).not.toBeNull();
  });

  it("stops form submit and click events from bubbling to parent React elements", async () => {
    const user = userEvent.setup();
    const parentSubmit = vi.fn((event: React.FormEvent) => event.preventDefault());
    const parentClick = vi.fn();

    render(
      <form onSubmit={parentSubmit} onClick={parentClick}>
        <ModernPopover trigger={<button type="button">Chỉnh sửa</button>}>
          <form onSubmit={(event) => event.preventDefault()}>
            <button type="submit">Lưu trong khung</button>
          </form>
        </ModernPopover>
      </form>,
    );

    await user.click(screen.getByRole("button", { name: "Chỉnh sửa" }));
    parentClick.mockClear();

    const submitButton = screen.getByRole("button", { name: "Lưu trong khung" });
    fireEvent.click(submitButton);
    fireEvent.submit(submitButton.closest("form")!);

    expect(parentClick).not.toHaveBeenCalled();
    expect(parentSubmit).not.toHaveBeenCalled();
  });

  it("supports aria-label override and preserves existing trigger id", async () => {
    const user = userEvent.setup();

    render(
      <ModernPopover
        aria-label="Tên tuỳ chỉnh"
        trigger={
          <button id="custom-trigger" type="button">
            Mở
          </button>
        }
      >
        <p>Nội dung</p>
      </ModernPopover>,
    );

    const trigger = screen.getByRole("button", { name: "Mở" });
    expect(trigger.getAttribute("id")).toBe("custom-trigger");

    await user.click(trigger);
    expect(screen.getByRole("dialog", { name: "Tên tuỳ chỉnh" })).not.toBeNull();
  });

  it("stays open and preserves input value when ModernLoadingOverlay opens", async () => {
    const user = userEvent.setup();

    const { rerender } = render(
      <div>
        <ModernPopover trigger={<button type="button">Ghi chú</button>}>
          <input aria-label="Nội dung" defaultValue="" />
        </ModernPopover>
        <ModernLoadingOverlay open={false} />
      </div>,
    );

    await user.click(screen.getByRole("button", { name: "Ghi chú" }));
    const input = screen.getByLabelText("Nội dung") as HTMLInputElement;
    await user.type(input, "Xin chào");

    rerender(
      <div>
        <ModernPopover trigger={<button type="button">Ghi chú</button>}>
          <input aria-label="Nội dung" defaultValue="" />
        </ModernPopover>
        <ModernLoadingOverlay open />
      </div>,
    );

    const stillOpenInput = screen.getByLabelText("Nội dung") as HTMLInputElement;
    expect(stillOpenInput.value).toBe("Xin chào");
  });

  it("closes the inner popover when clicking the outer panel", async () => {
    const user = userEvent.setup();
    const onWrapperClick = vi.fn();

    render(
      <div onClick={onWrapperClick}>
        <ModernPopover trigger={<button type="button">Khung ngoài</button>}>
          <p>Nội dung ngoài</p>
          <ModernPopover trigger={<button type="button">Khung trong</button>}>
            <p>Nội dung trong</p>
          </ModernPopover>
        </ModernPopover>
      </div>,
    );

    await user.click(screen.getByRole("button", { name: "Khung ngoài" }));
    await user.click(screen.getByRole("button", { name: "Khung trong" }));

    expect(screen.getByText("Nội dung ngoài")).toBeTruthy();
    expect(screen.getByText("Nội dung trong")).toBeTruthy();

    onWrapperClick.mockClear();
    await user.click(screen.getByText("Nội dung ngoài"));

    await waitFor(() => {
      expect(screen.queryByText("Nội dung trong")).toBeNull();
    });
    expect(screen.getByText("Nội dung ngoài")).toBeTruthy();
    expect(onWrapperClick).not.toHaveBeenCalled();
  });

  it("hydrates cleanly with open=true without console errors (normal and StrictMode)", async () => {
    for (const strict of [false, true]) {
      const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
      const container = document.createElement("div");
      document.body.appendChild(container);
      const element = (
        <ModernPopover open aria-label="Gợi ý" trigger={<button type="button">Mở gợi ý</button>}>
          <p>Nội dung gợi ý</p>
        </ModernPopover>
      );
      const tree = strict ? <StrictMode>{element}</StrictMode> : element;

      let root: ReturnType<typeof hydrateRoot> | null = null;
      try {
        container.innerHTML = renderToString(tree);
        await act(async () => {
          root = hydrateRoot(container, tree);
        });
        await waitFor(() => {
          expect(screen.getByRole("dialog", { name: "Gợi ý" })).not.toBeNull();
        });
        expect(errorSpy).not.toHaveBeenCalled();
      } finally {
        await act(async () => {
          root?.unmount();
        });
        container.remove();
        errorSpy.mockRestore();
      }
    }
  });

  it("keeps calling onOpenChange(false) when controlled open stays true", async () => {
    const onOpenChange = vi.fn();

    render(
      <div>
        <button type="button">Outside</button>
        <ModernPopover
          open
          onOpenChange={onOpenChange}
          aria-label="Controlled"
          trigger={<button type="button">Open</button>}
        >
          <p>Body</p>
        </ModernPopover>
      </div>,
    );

    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 20));
    });

    const outside = screen.getByRole("button", { name: "Outside" });
    fireEvent.pointerDown(outside, { button: 0, pointerType: "mouse" });
    fireEvent.click(outside);
    fireEvent.pointerDown(outside, { button: 0, pointerType: "mouse" });
    fireEvent.click(outside);

    expect(onOpenChange).toHaveBeenCalledTimes(2);
    expect(onOpenChange).toHaveBeenNthCalledWith(1, false);
    expect(onOpenChange).toHaveBeenNthCalledWith(2, false);
  });

  it("does not close when an outside click stops propagation, then closes on the next normal press", async () => {
    const onOpenChange = vi.fn();

    render(
      <div>
        <button type="button" onClick={(event) => event.nativeEvent.stopPropagation()}>
          Stopped
        </button>
        <button type="button">Normal</button>
        <ModernPopover
          open
          onOpenChange={onOpenChange}
          aria-label="Controlled"
          trigger={<button type="button">Open</button>}
        >
          <p>Body</p>
        </ModernPopover>
      </div>,
    );

    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 20));
    });

    const stopped = screen.getByRole("button", { name: "Stopped" });
    fireEvent.pointerDown(stopped, { button: 0, pointerType: "mouse" });
    fireEvent.click(stopped);
    expect(onOpenChange).not.toHaveBeenCalled();

    const normal = screen.getByRole("button", { name: "Normal" });
    fireEvent.pointerDown(normal, { button: 0, pointerType: "mouse" });
    fireEvent.click(normal);
    expect(onOpenChange).toHaveBeenCalledTimes(1);
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it("does not close on pointerDown followed by pointerCancel", async () => {
    const onOpenChange = vi.fn();

    render(
      <div>
        <button type="button">Outside</button>
        <ModernPopover
          open
          onOpenChange={onOpenChange}
          aria-label="Controlled"
          trigger={<button type="button">Open</button>}
        >
          <p>Body</p>
        </ModernPopover>
      </div>,
    );

    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 20));
    });

    const outside = screen.getByRole("button", { name: "Outside" });
    fireEvent.pointerDown(outside, { button: 0, pointerType: "mouse" });
    fireEvent.pointerCancel(outside);
    fireEvent.click(outside);

    expect(onOpenChange).not.toHaveBeenCalled();
  });

  it("calls onOpenChange(false) once when clicking the trigger while open", async () => {
    const onOpenChange = vi.fn();

    render(
      <ModernPopover
        open
        onOpenChange={onOpenChange}
        aria-label="Controlled"
        trigger={<button type="button">Open</button>}
      >
        <p>Body</p>
      </ModernPopover>,
    );

    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 20));
    });

    const trigger = screen.getByRole("button", { name: "Open" });
    fireEvent.pointerDown(trigger, { button: 0, pointerType: "mouse" });
    fireEvent.click(trigger);

    expect(onOpenChange).toHaveBeenCalledTimes(1);
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it("does not close the outer popover on pointerDown inside a nested ModernPopover", async () => {
    const onOuterOpenChange = vi.fn();

    render(
      <ModernPopover
        open
        onOpenChange={onOuterOpenChange}
        aria-label="Outer"
        trigger={<button type="button">Open outer</button>}
      >
        <ModernPopover open aria-label="Inner" trigger={<button type="button">Open inner</button>}>
          <button type="button">Inner action</button>
        </ModernPopover>
      </ModernPopover>,
    );

    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 20));
    });

    const innerAction = screen.getByRole("button", { name: "Inner action" });
    fireEvent.pointerDown(innerAction, { button: 0, pointerType: "mouse" });
    fireEvent.click(innerAction);

    expect(onOuterOpenChange).not.toHaveBeenCalled();
  });

  it("modal PopoverShell calls onOpenChange(false) on the outside press after a menu closes", async () => {
    const onOpenChange = vi.fn();

    render(
      <div>
        <button type="button">Outside</button>
        <PopoverShell
          modal
          open
          onOpenChange={onOpenChange}
          aria-label="Filter"
          trigger={<button type="button">Open filter</button>}
        >
          <ModernMenu
            trigger={<button type="button">Sort</button>}
            items={[{ key: "newest", label: "Newest" }]}
          />
        </PopoverShell>
      </div>,
    );

    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 20));
    });

    const outside = screen.getByRole("button", { name: "Outside", hidden: true });
    const sortButton = screen.getByRole("button", { name: "Sort" });
    fireEvent.pointerDown(sortButton, { button: 0, pointerType: "mouse" });
    fireEvent.click(sortButton, { detail: 1 });
    expect(screen.getByRole("menu")).not.toBeNull();

    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 20));
    });

    fireEvent.pointerDown(outside, { button: 0, pointerType: "mouse" });
    fireEvent.click(outside);
    await waitFor(() => {
      expect(screen.queryByRole("menu")).toBeNull();
    });
    expect(onOpenChange).not.toHaveBeenCalled();

    fireEvent.pointerDown(outside, { button: 0, pointerType: "mouse" });
    fireEvent.click(outside);
    expect(onOpenChange).toHaveBeenCalledTimes(1);
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });
});
