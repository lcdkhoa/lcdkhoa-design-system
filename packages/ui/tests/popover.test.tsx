import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import {
  StrictMode,
  createRef,
  useEffect,
  useRef,
  useState,
  type ComponentProps,
  type ReactNode,
} from "react";
import { hydrateRoot } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ModernFilter } from "../src/components/ModernFilter";
import { ModernIconButton } from "../src/components/ModernIconButton";
import { ModernLoadingOverlay } from "../src/components/ModernLoadingOverlay";
import { ModernMenu } from "../src/components/ModernMenu";
import { ModernPopover } from "../src/components/ModernPopover";
import { ModernSelect } from "../src/components/ModernSelect";
import { ModernSnackbar } from "../src/components/ModernSnackbar";
import { ModernTooltip } from "../src/components/ModernTooltip";
import { PopoverShell } from "../src/internal/PopoverShell";
import { ModernUIProvider } from "../src/provider/ModernUIProvider";

afterEach(cleanup);

async function waitForTick(ms = 20) {
  await act(async () => {
    await new Promise((resolve) => setTimeout(resolve, ms));
  });
}

async function renderOpenPopover(options?: {
  onOpenChange?: (open: boolean) => void;
  outside?: ReactNode;
  children?: ReactNode;
}) {
  const onOpenChange = options?.onOpenChange ?? vi.fn();
  render(
    <ModernUIProvider locale="en">
      <div>
        {options?.outside ?? <button type="button">Outside</button>}
        <ModernPopover
          open
          onOpenChange={onOpenChange}
          aria-label="Controlled"
          trigger={<button type="button">Open</button>}
        >
          {options?.children ?? <p>Body</p>}
        </ModernPopover>
      </div>
    </ModernUIProvider>,
  );
  await waitForTick();
  return { onOpenChange };
}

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
    const { onOpenChange } = await renderOpenPopover();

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
    const { onOpenChange } = await renderOpenPopover({
      outside: (
        <>
          <button type="button" onClick={(event) => event.nativeEvent.stopPropagation()}>
            Stopped
          </button>
          <button type="button">Normal</button>
        </>
      ),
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
    const { onOpenChange } = await renderOpenPopover();

    const outside = screen.getByRole("button", { name: "Outside" });
    fireEvent.pointerDown(outside, { button: 0, pointerType: "mouse" });
    fireEvent.pointerCancel(outside);
    fireEvent.click(outside);

    expect(onOpenChange).not.toHaveBeenCalled();
  });

  it("calls onOpenChange(false) once when clicking the trigger while open", async () => {
    const { onOpenChange } = await renderOpenPopover();

    const trigger = screen.getByRole("button", { name: "Open" });
    fireEvent.pointerDown(trigger, { button: 0, pointerType: "mouse" });
    fireEvent.click(trigger);

    expect(onOpenChange).toHaveBeenCalledTimes(1);
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it("does not close the outer popover on pointerDown inside a nested ModernPopover", async () => {
    const { onOpenChange: onOuterOpenChange } = await renderOpenPopover({
      children: (
        <ModernPopover open aria-label="Inner" trigger={<button type="button">Open inner</button>}>
          <button type="button">Inner action</button>
        </ModernPopover>
      ),
    });

    const innerAction = screen.getByRole("button", { name: "Inner action" });
    fireEvent.pointerDown(innerAction, { button: 0, pointerType: "mouse" });
    fireEvent.click(innerAction);

    expect(onOuterOpenChange).not.toHaveBeenCalled();
  });

  it("keeps a controlled ModernPopover open when pressing a ModernSnackbar text or close button", async () => {
    const onToastClose = vi.fn();
    const { onOpenChange } = await renderOpenPopover({
      outside: (
        <ModernSnackbar
          open
          message="Saved changes"
          showClose
          autoHideDuration={null}
          onClose={onToastClose}
        />
      ),
    });

    const message = screen.getByText("Saved changes");
    fireEvent.pointerDown(message, { button: 0, pointerType: "mouse" });
    fireEvent.click(message);
    expect(onOpenChange).not.toHaveBeenCalled();

    const closeButton = screen.getByRole("button", { name: "Close" });
    fireEvent.pointerDown(closeButton, { button: 0, pointerType: "mouse" });
    fireEvent.click(closeButton);
    expect(onOpenChange).not.toHaveBeenCalled();
    expect(onToastClose).toHaveBeenCalledTimes(1);
  });

  it("keeps ModernFilter open with its unsaved draft choice when closing a ModernSnackbar", async () => {
    const user = userEvent.setup();

    function FilterWithToast() {
      const [toastOpen, setToastOpen] = useState(true);
      return (
        <ModernUIProvider locale="en">
          <ModernFilter
            config={[
              {
                name: "status",
                label: "Status",
                type: "multiselect",
                options: [
                  { value: "draft", label: "Draft" },
                  { value: "published", label: "Published" },
                ],
              },
            ]}
            value={{}}
            onApply={vi.fn()}
          />
          <ModernSnackbar
            open={toastOpen}
            message="Saved changes"
            showClose
            autoHideDuration={null}
            onClose={() => setToastOpen(false)}
          />
        </ModernUIProvider>
      );
    }

    render(<FilterWithToast />);
    await user.click(screen.getByRole("button", { name: /Filter/i }));
    const draftChip = screen.getByRole("button", { name: "Draft" });
    await user.click(draftChip);
    expect(draftChip.getAttribute("aria-pressed")).toBe("true");

    await waitForTick();

    const closeButton = screen.getByRole("button", { name: "Close" });
    fireEvent.pointerDown(closeButton, { button: 0, pointerType: "mouse" });
    fireEvent.click(closeButton);

    await waitFor(() => {
      expect(screen.queryByText("Saved changes")).toBeNull();
    });
    expect(screen.getByRole("button", { name: "Draft" }).getAttribute("aria-pressed")).toBe("true");
  });

  it.each(["mouse", "pen"] as const)(
    "closes immediately on non-left pointerdown with %s before click",
    async (pointerType) => {
      const { onOpenChange } = await renderOpenPopover();

      const outside = screen.getByRole("button", { name: "Outside" });
      fireEvent.pointerDown(outside, { button: 2, pointerType });

      expect(onOpenChange).toHaveBeenCalledTimes(1);
      expect(onOpenChange).toHaveBeenCalledWith(false);
    },
  );

  it.each(["pointerup", "mousedown", "mouseup", "touchstart", "touchend"] as const)(
    "does not close when an outside element stops %s natively, then closes on the next normal press",
    async (stoppedEvent) => {
      const { onOpenChange } = await renderOpenPopover({
        outside: (
          <>
            <button type="button">Stopped</button>
            <button type="button">Normal</button>
          </>
        ),
      });

      const isTouch = stoppedEvent === "touchstart" || stoppedEvent === "touchend";
      const pointerType = isTouch ? "touch" : "mouse";
      const stopped = screen.getByRole("button", { name: "Stopped" });
      stopped.addEventListener(stoppedEvent, (event) => event.stopPropagation());

      fireEvent.pointerDown(stopped, { button: 0, pointerType });
      if (isTouch) fireEvent.touchStart(stopped);
      fireEvent.mouseDown(stopped, { button: 0 });
      fireEvent.pointerUp(stopped, { button: 0, pointerType });
      if (isTouch) fireEvent.touchEnd(stopped);
      fireEvent.mouseUp(stopped, { button: 0 });
      fireEvent.click(stopped);
      expect(onOpenChange).not.toHaveBeenCalled();

      const normal = screen.getByRole("button", { name: "Normal" });
      fireEvent.pointerDown(normal, { button: 0, pointerType: "mouse" });
      fireEvent.mouseDown(normal, { button: 0 });
      fireEvent.pointerUp(normal, { button: 0, pointerType: "mouse" });
      fireEvent.mouseUp(normal, { button: 0 });
      fireEvent.click(normal);
      expect(onOpenChange).toHaveBeenCalledTimes(1);
      expect(onOpenChange).toHaveBeenCalledWith(false);
    },
  );

  it("resets an unfinished outside press when a new press starts inside", async () => {
    const { onOpenChange } = await renderOpenPopover({
      children: <button type="button">Inside action</button>,
    });

    fireEvent.pointerDown(screen.getByRole("button", { name: "Outside" }), {
      button: 0,
      pointerType: "mouse",
    });

    const inside = screen.getByRole("button", { name: "Inside action" });
    fireEvent.pointerDown(inside, { button: 0, pointerType: "mouse" });
    fireEvent.click(inside);

    expect(onOpenChange).not.toHaveBeenCalled();
  });

  it("resets pending press after a stopped click so clicking a button inside does not close", async () => {
    const { onOpenChange } = await renderOpenPopover({
      outside: (
        <button type="button" onClick={(event) => event.nativeEvent.stopPropagation()}>
          Stopped
        </button>
      ),
      children: <button type="button">Inside action</button>,
    });

    const stopped = screen.getByRole("button", { name: "Stopped" });
    fireEvent.pointerDown(stopped, { button: 0, pointerType: "mouse" });
    fireEvent.click(stopped);
    expect(onOpenChange).not.toHaveBeenCalled();

    await waitForTick();

    fireEvent.click(screen.getByRole("button", { name: "Inside action" }));
    expect(onOpenChange).not.toHaveBeenCalled();
  });

  it("waits for click on outside touch pointerdown", async () => {
    const { onOpenChange } = await renderOpenPopover();

    const outside = screen.getByRole("button", { name: "Outside" });
    fireEvent.pointerDown(outside, { button: 0, pointerType: "touch" });
    expect(onOpenChange).not.toHaveBeenCalled();

    fireEvent.click(outside);
    expect(onOpenChange).toHaveBeenCalledTimes(1);
    expect(onOpenChange).toHaveBeenCalledWith(false);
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

    await waitForTick();

    const outside = screen.getByRole("button", { name: "Outside", hidden: true });
    const sortButton = screen.getByRole("button", { name: "Sort" });
    fireEvent.pointerDown(sortButton, { button: 0, pointerType: "mouse" });
    fireEvent.click(sortButton, { detail: 1 });
    expect(screen.getByRole("menu")).not.toBeNull();

    await waitForTick();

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

  it("reads aria-labelledby from a button wrapped in ModernTooltip (with and without id)", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();

    const first = render(
      <ModernPopover
        trigger={
          <ModernTooltip title="Lọc danh sách">
            <ModernIconButton id="my-popover-btn" label="Bộ lọc" onClick={onClick}>
              <span>F</span>
            </ModernIconButton>
          </ModernTooltip>
        }
      >
        <p>Nội dung bộ lọc</p>
      </ModernPopover>,
    );

    const btnWithId = screen.getByRole("button", { name: "Bộ lọc" });
    await user.click(btnWithId);
    const dialog1 = await screen.findByRole("dialog");
    expect(dialog1.getAttribute("aria-labelledby")).toBe("my-popover-btn");
    expect(onClick).toHaveBeenCalledTimes(1);
    first.unmount();

    render(
      <ModernPopover
        trigger={
          <ModernTooltip title="Xem thông báo">
            <ModernIconButton label="Thông báo">
              <span>B</span>
            </ModernIconButton>
          </ModernTooltip>
        }
      >
        <p>Nội dung thông báo</p>
      </ModernPopover>,
    );

    await user.click(screen.getByRole("button", { name: "Thông báo" }));
    const dialog2 = await screen.findByRole("dialog", { name: "Thông báo" });
    expect(dialog2).toBeTruthy();
  });
});

describe("ModernPopover with anchor", () => {
  function AnchoredField({
    buttonRef,
    useAnchor = true,
    ...props
  }: {
    buttonRef?: React.Ref<HTMLButtonElement>;
    useAnchor?: boolean;
  } & Partial<ComponentProps<typeof ModernPopover>>) {
    const anchorRef = useRef<HTMLDivElement>(null);
    return (
      <div>
        <div ref={anchorRef} data-testid="field">
          <input aria-label="URL" />
          <ModernPopover
            anchor={useAnchor ? anchorRef : undefined}
            width="anchor"
            trigger={
              <button type="button" id="history" ref={buttonRef}>
                History
              </button>
            }
            {...props}
          >
            <button type="button">First URL</button>
          </ModernPopover>
        </div>
        <button type="button">Outside</button>
      </div>
    );
  }

  it("keeps ref, id and focus of the trigger when an effect focuses it on mount", async () => {
    const buttonRef = createRef<HTMLButtonElement>();
    function FocusedOnMount() {
      useEffect(() => {
        buttonRef.current?.focus();
      }, []);
      return <AnchoredField buttonRef={buttonRef} />;
    }
    render(<FocusedOnMount />);
    await waitForTick();
    const trigger = screen.getByRole("button", { name: "History" });
    expect(trigger).toBe(buttonRef.current);
    expect(trigger.id).toBe("history");
    expect(document.activeElement).toBe(trigger);
  });

  it("keeps focus on the trigger when the page hydrates", async () => {
    const container = document.createElement("div");
    document.body.appendChild(container);
    let root: ReturnType<typeof hydrateRoot> | null = null;
    try {
      container.innerHTML = renderToString(<AnchoredField />);
      const initial = container.querySelector<HTMLButtonElement>("#history");
      expect(initial).not.toBeNull();
      initial!.focus();
      expect(document.activeElement).toBe(initial);

      await act(async () => {
        root = hydrateRoot(container, <AnchoredField />);
      });
      await waitForTick();

      const current = container.querySelector<HTMLButtonElement>("#history");
      expect(current).not.toBeNull();
      expect(document.activeElement).toBe(current);
    } finally {
      await act(async () => {
        root?.unmount();
      });
      container.remove();
    }
  });

  it("does not replace the trigger node without an anchor", async () => {
    const container = document.createElement("div");
    document.body.appendChild(container);
    let root: ReturnType<typeof hydrateRoot> | null = null;
    try {
      const element = <AnchoredField useAnchor={false} width={240} />;
      container.innerHTML = renderToString(element);
      const initial = container.querySelector<HTMLButtonElement>("#history");
      expect(initial).not.toBeNull();
      initial!.focus();
      expect(document.activeElement).toBe(initial);

      await act(async () => {
        root = hydrateRoot(container, element);
      });
      await waitForTick();

      const current = container.querySelector<HTMLButtonElement>("#history");
      expect(current).toBe(initial);
      expect(document.activeElement).toBe(initial);
    } finally {
      await act(async () => {
        root?.unmount();
      });
      container.remove();
    }
  });

  it("does not take focus when the trigger disappears and comes back", async () => {
    function ToggleableTrigger({
      hidden,
      ref,
      ...props
    }: ComponentProps<"button"> & { hidden?: boolean }) {
      if (hidden) return null;
      return <button type="button" ref={ref} {...props} />;
    }

    function Harness({ hidden }: { hidden: boolean }) {
      const anchorRef = useRef<HTMLDivElement>(null);
      return (
        <div ref={anchorRef}>
          <ModernPopover
            anchor={anchorRef}
            width="anchor"
            trigger={<ToggleableTrigger hidden={hidden}>History</ToggleableTrigger>}
          >
            <button type="button">First URL</button>
          </ModernPopover>
        </div>
      );
    }

    const { rerender } = render(<Harness hidden={false} />);
    await waitForTick();
    const trigger = screen.getByRole("button", { name: "History" });
    trigger.focus();
    expect(document.activeElement).toBe(trigger);

    rerender(<Harness hidden />);
    await waitForTick();
    rerender(<Harness hidden={false} />);
    await waitForTick();

    expect(document.activeElement).toBe(document.body);
  });

  it("leaves focus alone when the app swaps the trigger without an anchor", async () => {
    const { rerender } = render(
      <ModernPopover
        width={240}
        trigger={
          <button key="first" type="button">
            History
          </button>
        }
      >
        <button type="button">First URL</button>
      </ModernPopover>,
    );
    const initial = screen.getByRole("button", { name: "History" });
    initial.focus();
    expect(document.activeElement).toBe(initial);

    rerender(
      <ModernPopover
        width={240}
        trigger={
          <button key="second" type="button">
            History
          </button>
        }
      >
        <button type="button">First URL</button>
      </ModernPopover>,
    );
    await waitForTick();

    const current = screen.getByRole("button", { name: "History" });
    expect(current).not.toBe(initial);
    expect(document.activeElement).toBe(document.body);
  });

  it("does not take focus from a field that gets it in the same update", async () => {
    function Harness({ swapped }: { swapped: boolean }) {
      const anchorRef = useRef<HTMLDivElement>(null);
      return (
        <div ref={anchorRef}>
          {swapped && <input autoFocus aria-label="New field" />}
          <ModernPopover
            anchor={anchorRef}
            width="anchor"
            trigger={
              <button key={swapped ? "second" : "first"} type="button">
                History
              </button>
            }
          >
            <button type="button">First URL</button>
          </ModernPopover>
        </div>
      );
    }

    const { rerender } = render(<Harness swapped={false} />);
    await waitForTick();
    const trigger = screen.getByRole("button", { name: "History" });
    trigger.focus();
    expect(document.activeElement).toBe(trigger);

    rerender(<Harness swapped />);
    await waitForTick();

    expect(document.activeElement).toBe(screen.getByRole("textbox", { name: "New field" }));
  });

  it("names the panel from the trigger and returns focus to it", async () => {
    const user = userEvent.setup();
    render(<AnchoredField />);
    const trigger = screen.getByRole("button", { name: "History" });
    await user.click(trigger);
    await waitForTick();
    const dialog = screen.getByRole("dialog", { name: "History" });
    expect(trigger.getAttribute("aria-expanded")).toBe("true");
    expect(trigger.getAttribute("aria-controls")).toBe(dialog.id);
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "First URL" }));
    await user.keyboard("{Escape}");
    await waitFor(() => {
      expect(screen.queryByRole("dialog")).toBeNull();
    });
    await waitFor(() => {
      expect(document.activeElement).toBe(trigger);
    });
  });

  it("makes the panel as wide as the anchor", async () => {
    const user = userEvent.setup();
    const { unmount } = render(<AnchoredField />);
    await user.click(screen.getByRole("button", { name: "History" }));
    await waitForTick();
    expect(screen.getByRole("dialog").style.width).toBe("var(--radix-popover-trigger-width)");
    unmount();
    render(<AnchoredField width={240} />);
    await user.click(screen.getByRole("button", { name: "History" }));
    await waitForTick();
    expect(screen.getByRole("dialog").style.width).toBe("240px");
  });

  it("closes on a press on the anchor", async () => {
    const user = userEvent.setup();
    render(<AnchoredField />);
    await user.click(screen.getByRole("button", { name: "History" }));
    await waitForTick();
    expect(screen.queryByRole("dialog")).not.toBeNull();
    await user.click(screen.getByRole("textbox", { name: "URL" }));
    await waitForTick();
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("calls onOpenChange once with false when the trigger inside the anchor is pressed", async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();
    render(<AnchoredField open onOpenChange={onOpenChange} />);
    await waitForTick();
    await user.click(screen.getByRole("button", { name: "History" }));
    await waitForTick();
    expect(onOpenChange).toHaveBeenCalledTimes(1);
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it("is placed against the trigger when the anchor element is missing", async () => {
    const user = userEvent.setup();
    render(
      <ModernPopover
        anchor={{ current: null }}
        width="anchor"
        trigger={<button type="button">History</button>}
      >
        <button type="button">First URL</button>
      </ModernPopover>,
    );
    const trigger = screen.getByRole("button", { name: "History" });
    const rectSpy = vi.spyOn(trigger, "getBoundingClientRect");
    await user.click(trigger);
    await waitForTick();
    expect(screen.queryByRole("dialog", { name: "History" })).not.toBeNull();
    expect(rectSpy).toHaveBeenCalled();
  });
});
