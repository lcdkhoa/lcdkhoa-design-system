import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Profiler, StrictMode, useEffect, useRef, useState } from "react";
import { hydrateRoot } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ModernIconButton } from "../src/components/ModernIconButton";
import { ModernImportButton } from "../src/components/ModernImportButton";
import { ModernMenu } from "../src/components/ModernMenu";
import { ModernTooltip } from "../src/components/ModernTooltip";
import { ModernUIProvider } from "../src/provider/ModernUIProvider";

afterEach(cleanup);

describe("ModernMenu", () => {
  it("opens and selects with keyboard, closing and returning focus to trigger", async () => {
    const user = userEvent.setup();
    const onFirst = vi.fn();
    const onSecond = vi.fn();

    render(
      <ModernMenu
        trigger={<button type="button">Mở menu</button>}
        items={[
          { key: "first", label: "Mục một", onSelect: onFirst },
          { key: "second", label: "Mục hai", onSelect: onSecond },
        ]}
      />,
    );

    const trigger = screen.getByRole("button", { name: "Mở menu" });
    trigger.focus();
    await user.keyboard("{Enter}");
    expect(screen.getByRole("menu")).not.toBeNull();

    await user.keyboard("{ArrowDown}");
    expect(document.activeElement?.textContent).toBe("Mục hai");
    await user.keyboard("{Enter}");

    expect(onFirst).not.toHaveBeenCalled();
    expect(onSecond).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole("menu")).toBeNull();
    expect(document.activeElement).toBe(trigger);
  });

  it("closes synchronously before onSelect so a dialog keeps focus and body stays clickable", async () => {
    const user = userEvent.setup();
    let activeBeforeDialogFocus: Element | null = null;

    function Demo() {
      const [dialogOpen, setDialogOpen] = useState(false);
      const dialogButtonRef = useRef<HTMLButtonElement | null>(null);

      useEffect(() => {
        if (dialogOpen) {
          activeBeforeDialogFocus = document.activeElement;
          dialogButtonRef.current?.focus();
        }
      }, [dialogOpen]);

      return (
        <div>
          <ModernMenu
            trigger={<button type="button">Mở menu</button>}
            items={[
              { key: "open-dialog", label: "Mở hộp thoại", onSelect: () => setDialogOpen(true) },
            ]}
          />
          {dialogOpen ? (
            <div role="dialog" aria-label="Hộp thoại">
              <button ref={dialogButtonRef} type="button">
                Xác nhận
              </button>
            </div>
          ) : null}
        </div>
      );
    }

    render(<Demo />);
    const trigger = screen.getByRole("button", { name: "Mở menu" });
    await user.click(trigger);
    await user.click(screen.getByRole("menuitem", { name: "Mở hộp thoại" }));

    await new Promise((resolve) => setTimeout(resolve, 20));

    expect(activeBeforeDialogFocus).toBe(trigger);
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Xác nhận" }));
    expect(document.body.style.pointerEvents).not.toBe("none");
  });

  it("renders links with rel for _blank and disables href when item is disabled", () => {
    render(
      <ModernMenu
        open
        trigger={<button type="button">Mở menu</button>}
        items={[
          { key: "blank", label: "Ngoài", href: "https://example.com", target: "_blank" },
          { key: "off", label: "Khoá", href: "https://example.com/off", disabled: true },
        ]}
      />,
    );

    const link = screen.getByRole("menuitem", { name: "Ngoài" });
    expect(link.tagName).toBe("A");
    expect(link.getAttribute("href")).toBe("https://example.com");
    expect(link.getAttribute("rel")).toBe("noopener noreferrer");

    const disabledItem = screen.getByRole("menuitem", { name: "Khoá" });
    expect(disabledItem.getAttribute("href")).toBeNull();
  });

  it("does not call onSelect on a disabled item", async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();

    render(
      <ModernMenu
        open
        trigger={<button type="button">Mở menu</button>}
        items={[{ key: "disabled", label: "Không bấm được", disabled: true, onSelect }]}
      />,
    );

    await user.click(screen.getByRole("menuitem", { name: "Không bấm được" }));
    expect(onSelect).not.toHaveBeenCalled();
  });

  it("stops React click events from bubbling to parent element", () => {
    const parentClick = vi.fn();
    const onSelect = vi.fn();

    render(
      <div onClick={parentClick}>
        <ModernMenu
          open
          trigger={<button type="button">Mở menu</button>}
          items={[{ key: "one", label: "Chọn tôi", onSelect }]}
        />
      </div>,
    );

    fireEvent.click(screen.getByRole("menuitem", { name: "Chọn tôi" }));
    expect(parentClick).not.toHaveBeenCalled();
    expect(onSelect).toHaveBeenCalledTimes(1);
  });

  it("drops null/false items and leading, trailing, and duplicate separators", () => {
    render(
      <ModernMenu
        open
        trigger={<button type="button">Mở menu</button>}
        items={[
          null,
          false,
          { type: "separator", key: "lead" },
          { key: "a", label: "A" },
          { type: "separator", key: "mid1" },
          { type: "separator", key: "mid2" },
          { key: "b", label: "B" },
          { type: "separator", key: "trail" },
        ]}
      />,
    );

    expect(screen.getAllByRole("separator").length).toBe(1);
  });

  it("renders selectable items as menuitemradio with aria-checked", () => {
    render(
      <ModernMenu
        open
        trigger={<button type="button">Sắp xếp</button>}
        items={[
          { key: "a", label: "A", selected: true },
          { key: "b", label: "B", selected: false },
        ]}
      />,
    );

    expect(screen.getByRole("menuitemradio", { name: "A" }).getAttribute("aria-checked")).toBe(
      "true",
    );
    expect(screen.getByRole("menuitemradio", { name: "B" }).getAttribute("aria-checked")).toBe(
      "false",
    );
  });

  it("keeps notifying onOpenChange on separate Escape presses when controlled open stays true", async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();

    render(
      <ModernMenu
        open
        onOpenChange={onOpenChange}
        trigger={<button type="button">Mở menu</button>}
        items={[{ key: "a", label: "Mục A" }]}
      />,
    );

    await user.keyboard("{Escape}");
    await Promise.resolve();
    await user.keyboard("{Escape}");

    expect(onOpenChange).toHaveBeenCalledTimes(2);
    expect(onOpenChange).toHaveBeenNthCalledWith(1, false);
    expect(onOpenChange).toHaveBeenNthCalledWith(2, false);
  });

  it("defers touch outside dismissal until click and ignores scrolled taps", async () => {
    const createTouchPointerDown = () => {
      const event = new MouseEvent("pointerdown", { bubbles: true, cancelable: true, button: 0 });
      Object.defineProperty(event, "pointerType", { value: "touch" });
      return event;
    };

    const { unmount } = render(
      <ModernMenu
        trigger={<button type="button">Mở menu</button>}
        items={[{ key: "a", label: "Mục A" }]}
      />,
    );

    const user = userEvent.setup();
    await user.click(screen.getByRole("button", { name: "Mở menu" }));
    // Radix attaches its outside pointerdown listener in a timeout.
    await new Promise((resolve) => setTimeout(resolve, 10));

    act(() => {
      document.documentElement.dispatchEvent(createTouchPointerDown());
    });
    expect(screen.queryByRole("menu")).not.toBeNull();

    act(() => {
      document.documentElement.dispatchEvent(new MouseEvent("click", { bubbles: true }));
    });
    expect(screen.queryByRole("menu")).toBeNull();

    unmount();

    render(
      <ModernMenu
        trigger={<button type="button">Mở lại</button>}
        items={[{ key: "a", label: "Mục A" }]}
      />,
    );

    await user.click(screen.getByRole("button", { name: "Mở lại" }));
    await new Promise((resolve) => setTimeout(resolve, 10));

    act(() => {
      document.documentElement.dispatchEvent(createTouchPointerDown());
      document.documentElement.dispatchEvent(new Event("pointercancel", { bubbles: true }));
      document.documentElement.dispatchEvent(new MouseEvent("click", { bubbles: true }));
    });
    expect(screen.queryByRole("menu")).not.toBeNull();
  });

  it("drops stale touch listener on next pointerdown so tapping an item still selects it", async () => {
    const onSelect = vi.fn();
    const user = userEvent.setup();

    render(
      <ModernMenu
        trigger={<button type="button">Mở menu</button>}
        items={[{ key: "a", label: "Mục A", onSelect }]}
      />,
    );

    await user.click(screen.getByRole("button", { name: "Mở menu" }));
    await new Promise((resolve) => setTimeout(resolve, 10));

    act(() => {
      const outside = new MouseEvent("pointerdown", { bubbles: true, cancelable: true, button: 0 });
      Object.defineProperty(outside, "pointerType", { value: "touch" });
      document.documentElement.dispatchEvent(outside);
    });

    // Drag outside leaves no click/pointercancel; next interaction is tapping an item.
    await user.click(screen.getByRole("menuitem", { name: "Mục A" }));
    expect(onSelect).toHaveBeenCalledTimes(1);
  });

  it("opens on programmatic click() after being opened by mouse and closed with Escape", async () => {
    const user = userEvent.setup();

    render(
      <ModernMenu
        trigger={<button type="button">Mở menu</button>}
        items={[{ key: "a", label: "Mục A" }]}
      />,
    );

    const trigger = screen.getByRole("button", { name: "Mở menu" });
    await user.click(trigger);
    expect(screen.queryByRole("menu")).not.toBeNull();

    await user.keyboard("{Escape}");
    expect(screen.queryByRole("menu")).toBeNull();

    act(() => {
      trigger.click();
    });
    expect(screen.queryByRole("menu")).not.toBeNull();
  });

  it("hydrates cleanly with open=true without console errors (normal and StrictMode)", async () => {
    for (const strict of [false, true]) {
      const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
      const container = document.createElement("div");
      document.body.appendChild(container);
      const element = (
        <ModernMenu
          open
          trigger={<button type="button">Mở menu</button>}
          items={[{ key: "copy", label: "Sao chép" }]}
        />
      );
      const tree = strict ? <StrictMode>{element}</StrictMode> : element;

      let root: ReturnType<typeof hydrateRoot> | null = null;
      try {
        container.innerHTML = renderToString(tree);
        await act(async () => {
          root = hydrateRoot(container, tree);
        });
        await waitFor(() => {
          expect(screen.getByRole("menu")).not.toBeNull();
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
});

describe("ModernImportButton", () => {
  it("keeps locked option clickable with localized accessible name and disables when empty", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();

    render(
      <ModernUIProvider locale="en">
        <ModernImportButton
          label="Import"
          options={[{ id: "pro", label: "Excel", locked: true, onClick }]}
        />
        <ModernImportButton label="Empty" options={[]} />
      </ModernUIProvider>,
    );

    const emptyButton = screen.getByRole("button", { name: "Empty" });
    expect((emptyButton as HTMLButtonElement).disabled).toBe(true);

    await user.click(screen.getByRole("button", { name: "Import" }));
    const item = screen.getByRole("menuitem", { name: /Excel.*Locked/i });
    await user.click(item);
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("reads aria-labelledby from a button wrapped in ModernTooltip (with and without id)", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();

    const first = render(
      <ModernMenu
        trigger={
          <ModernTooltip title="Mở menu tài khoản">
            <ModernIconButton id="my-menu-btn" label="Tài khoản" onClick={onClick}>
              <span>A</span>
            </ModernIconButton>
          </ModernTooltip>
        }
        items={[{ key: "profile", label: "Hồ sơ" }]}
      />,
    );

    const btnWithId = screen.getByRole("button", { name: "Tài khoản" });
    await user.click(btnWithId);
    const menu1 = await screen.findByRole("menu");
    expect(menu1.getAttribute("aria-labelledby")).toBe("my-menu-btn");
    expect(onClick).toHaveBeenCalledTimes(1);
    first.unmount();

    render(
      <ModernMenu
        trigger={
          <ModernTooltip title="Mở tuỳ chọn">
            <ModernIconButton label="Tuỳ chọn">
              <span>O</span>
            </ModernIconButton>
          </ModernTooltip>
        }
        items={[{ key: "opt", label: "Mục 1" }]}
      />,
    );

    await user.click(screen.getByRole("button", { name: "Tuỳ chọn" }));
    const menu2 = await screen.findByRole("menu", { name: "Tuỳ chọn" });
    expect(menu2).toBeTruthy();
  });

  it("updates aria-labelledby when a tooltip-wrapped trigger changes id from one to two", async () => {
    const user = userEvent.setup();
    const { rerender } = render(
      <ModernMenu
        trigger={
          <ModernTooltip title="Mở menu">
            <ModernIconButton id="one" label="Tài khoản">
              <span>A</span>
            </ModernIconButton>
          </ModernTooltip>
        }
        items={[{ key: "profile", label: "Hồ sơ" }]}
      />,
    );

    rerender(
      <ModernMenu
        trigger={
          <ModernTooltip title="Mở menu">
            <ModernIconButton id="two" label="Tài khoản">
              <span>A</span>
            </ModernIconButton>
          </ModernTooltip>
        }
        items={[{ key: "profile", label: "Hồ sơ" }]}
      />,
    );

    await user.click(screen.getByRole("button", { name: "Tài khoản" }));
    const menu = await screen.findByRole("menu");
    expect(menu.getAttribute("aria-labelledby")).toBe("two");
  });

  it("does not trigger an extra commit on mount when trigger has no tooltip", () => {
    const phases: string[] = [];
    render(
      <Profiler id="menu-mount" onRender={(_id, phase) => phases.push(phase)}>
        <ModernMenu
          trigger={
            <button id="plain-btn" type="button">
              Mở
            </button>
          }
          items={[{ key: "a", label: "A" }]}
        />
      </Profiler>,
    );
    expect(phases).toEqual(["mount"]);
  });
});
