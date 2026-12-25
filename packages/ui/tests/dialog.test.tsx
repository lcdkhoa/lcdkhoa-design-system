import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { StrictMode, useEffect, useRef, useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ModernButton } from "../src/components/ModernButton";
import { ModernDialog } from "../src/components/ModernDialog";
import dialogStyles from "../src/components/ModernDialog/ModernDialog.module.css";
import { ModernDrawerSection, ModernFormDrawer } from "../src/components/ModernFormDrawer";
import { ModernLoadingOverlay } from "../src/components/ModernLoadingOverlay";
import { ModernMenu } from "../src/components/ModernMenu";
import { ModernPopover } from "../src/components/ModernPopover";
import { ModernSearchBar } from "../src/components/ModernSearchBar";
import { ModernUIProvider } from "../src/provider/ModernUIProvider";

afterEach(cleanup);

function renderWithProvider(ui: React.ReactElement) {
  return render(<ModernUIProvider locale="en">{ui}</ModernUIProvider>);
}

describe("ModernDialog", () => {
  it("names the dialog from its title and calls onClose once for Escape, overlay click, and close button", async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();

    renderWithProvider(
      <ModernDialog open onClose={onClose} title="Delete article" showClose>
        <p>Body text</p>
      </ModernDialog>,
    );

    const dialog = screen.getByRole("dialog", { name: "Delete article" });
    expect(dialog.tagName).toBe("DIV");

    // Escape closes once
    await user.keyboard("{Escape}");
    expect(onClose).toHaveBeenCalledTimes(1);

    // Close button closes once
    onClose.mockClear();
    await user.click(screen.getByRole("button", { name: "Close" }));
    expect(onClose).toHaveBeenCalledTimes(1);

    // Overlay click closes once
    onClose.mockClear();
    const overlay = document.querySelector(".lcd-ModalShell-overlay, [class*='overlay']");
    expect(overlay).not.toBeNull();
    await user.click(overlay as Element);
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("stays open when the app ignores onClose", async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();

    renderWithProvider(
      <ModernDialog open onClose={onClose} title="Saving changes" showClose>
        <p>Still saving</p>
      </ModernDialog>,
    );

    await user.keyboard("{Escape}");
    await user.click(screen.getByRole("button", { name: "Close" }));
    expect(onClose).toHaveBeenCalledTimes(2);
    expect(screen.getByRole("dialog", { name: "Saving changes" })).not.toBeNull();
  });

  it("lets Escape in a non-empty ModernSearchBar clear it first, then closes on the second Escape", async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();

    function SearchDialog() {
      const [query, setQuery] = useState("algebra");
      return (
        <ModernDialog open onClose={onClose} title="Search items">
          <ModernSearchBar value={query} onChange={setQuery} aria-label="Search" />
        </ModernDialog>
      );
    }

    renderWithProvider(<SearchDialog />);

    const input = screen.getByRole("searchbox", { name: "Search" }) as HTMLInputElement;
    await user.click(input);
    expect(input.value).toBe("algebra");

    await user.keyboard("{Escape}");
    expect(input.value).toBe("");
    expect(onClose).toHaveBeenCalledTimes(0);

    await user.keyboard("{Escape}");
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("closes only the top dialog when two dialogs are stacked, each with its own name", async () => {
    const user = userEvent.setup();
    const onCloseOuter = vi.fn();
    const onCloseInner = vi.fn();

    function StackedDialogs() {
      const [innerOpen, setInnerOpen] = useState(true);
      return (
        <ModernDialog
          open
          onClose={() => {
            onCloseOuter();
          }}
          title="Outer dialog"
        >
          <p>Outer body</p>
          <ModernDialog
            open={innerOpen}
            onClose={() => {
              onCloseInner();
              setInnerOpen(false);
            }}
            title="Inner dialog"
          >
            <p>Inner body</p>
          </ModernDialog>
        </ModernDialog>
      );
    }

    renderWithProvider(<StackedDialogs />);

    expect(screen.getByRole("dialog", { name: "Inner dialog" })).not.toBeNull();
    // Outer dialog is still present in DOM (aria-hidden by Radix while inner modal is open)
    expect(screen.getByRole("heading", { name: "Outer dialog", hidden: true })).not.toBeNull();

    await user.keyboard("{Escape}");
    expect(onCloseInner).toHaveBeenCalledTimes(1);
    expect(onCloseOuter).toHaveBeenCalledTimes(0);
    expect(screen.getByRole("dialog", { name: "Outer dialog" })).not.toBeNull();
  });

  it("moves focus into dialog opened from ModernMenu onSelect, returns focus to menu button on close, and leaves body clickable", async () => {
    const user = userEvent.setup();

    function MenuOpensDialog() {
      const [open, setOpen] = useState(false);
      return (
        <>
          <ModernMenu
            trigger={<ModernButton>Actions</ModernButton>}
            items={[
              {
                key: "edit",
                label: "Edit item",
                onSelect: () => setOpen(true),
              },
            ]}
          />
          <ModernDialog open={open} onClose={() => setOpen(false)} title="Edit item" showClose>
            <p>Dialog body</p>
          </ModernDialog>
        </>
      );
    }

    renderWithProvider(<MenuOpensDialog />);

    const trigger = screen.getByRole("button", { name: "Actions" });
    await user.click(trigger);
    await user.click(screen.getByRole("menuitem", { name: "Edit item" }));

    const dialog = screen.getByRole("dialog", { name: "Edit item" });
    await waitFor(() => {
      expect(dialog.contains(document.activeElement)).toBe(true);
    });

    await user.keyboard("{Escape}");
    await waitFor(() => {
      expect(document.activeElement).toBe(trigger);
    });
    expect(document.body.style.pointerEvents).not.toBe("none");
  });

  it("keeps focus on an autoFocus input inside the dialog", async () => {
    renderWithProvider(
      <ModernDialog open onClose={() => {}} title="New note">
        <input autoFocus aria-label="Note title" />
      </ModernDialog>,
    );

    const input = screen.getByRole("textbox", { name: "Note title" });
    await waitFor(() => {
      expect(document.activeElement).toBe(input);
    });
  });

  it("returns focus to the popover trigger when opened from a ModernPopover that closes", async () => {
    const user = userEvent.setup();

    function PopoverOpensDialog() {
      const [popoverOpen, setPopoverOpen] = useState(false);
      const [dialogOpen, setDialogOpen] = useState(false);
      return (
        <>
          <ModernPopover
            open={popoverOpen}
            onOpenChange={setPopoverOpen}
            trigger={<ModernButton>More</ModernButton>}
          >
            <div style={{ padding: 12 }}>
              <ModernButton
                onClick={() => {
                  setDialogOpen(true);
                  setPopoverOpen(false);
                }}
              >
                Open dialog
              </ModernButton>
            </div>
          </ModernPopover>
          <ModernDialog open={dialogOpen} onClose={() => setDialogOpen(false)} title="Details">
            <p>Detail content</p>
          </ModernDialog>
        </>
      );
    }

    renderWithProvider(<PopoverOpensDialog />);

    const popoverTrigger = screen.getByRole("button", { name: "More" });
    await user.click(popoverTrigger);
    await user.click(screen.getByRole("button", { name: "Open dialog" }));

    const dialog = screen.getByRole("dialog", { name: "Details" });
    await waitFor(() => {
      expect(dialog.contains(document.activeElement)).toBe(true);
    });

    await user.keyboard("{Escape}");
    await waitFor(() => {
      expect(document.activeElement).toBe(popoverTrigger);
    });
  });

  it("keeps focus inside the open dialog under StrictMode", async () => {
    const user = userEvent.setup();

    function StrictDemo() {
      const [open, setOpen] = useState(false);
      return (
        <StrictMode>
          <ModernUIProvider locale="en">
            <ModernButton onClick={() => setOpen(true)}>Launch</ModernButton>
            <ModernDialog open={open} onClose={() => setOpen(false)} title="Strict dialog">
              <p>Content</p>
            </ModernDialog>
          </ModernUIProvider>
        </StrictMode>
      );
    }

    render(<StrictDemo />);
    await user.click(screen.getByRole("button", { name: "Launch" }));

    const dialog = screen.getByRole("dialog", { name: "Strict dialog" });
    await waitFor(() => {
      expect(dialog.contains(document.activeElement)).toBe(true);
    });
  });

  it("blocks React click events inside the dialog from reaching a parent onClick", async () => {
    const user = userEvent.setup();
    const onParentClick = vi.fn();

    renderWithProvider(
      <div onClick={onParentClick}>
        <ModernDialog open onClose={() => {}} title="Isolated">
          <button type="button">Inside</button>
        </ModernDialog>
      </div>,
    );

    await user.click(screen.getByRole("button", { name: "Inside" }));
    expect(onParentClick).toHaveBeenCalledTimes(0);
  });

  it("closes a nested ModernPopover when clicking elsewhere in the dialog while keeping the dialog open", async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();

    renderWithProvider(
      <ModernDialog open onClose={onClose} title="Host dialog">
        <p>Click here to dismiss popover</p>
        <ModernPopover trigger={<ModernButton>Show tips</ModernButton>}>
          <div style={{ padding: 12 }}>Popover content</div>
        </ModernPopover>
      </ModernDialog>,
    );

    await user.click(screen.getByRole("button", { name: "Show tips" }));
    expect(screen.getByRole("dialog", { name: "Show tips" })).not.toBeNull();

    await user.click(screen.getByText("Click here to dismiss popover"));
    await waitFor(() => {
      expect(screen.queryByRole("dialog", { name: "Show tips" })).toBeNull();
    });
    expect(onClose).toHaveBeenCalledTimes(0);
    expect(screen.getByRole("dialog", { name: "Host dialog" })).not.toBeNull();
  });

  it("adds tabindex=0 to a scrollable body when a child appends content after opening", async () => {
    const user = userEvent.setup();

    function GrowingContent() {
      const [expanded, setExpanded] = useState(false);
      return (
        <div>
          <p>{expanded ? "Long text loaded asynchronously." : "Short."}</p>
          {expanded ? null : (
            <button type="button" onClick={() => setExpanded(true)}>
              Load more
            </button>
          )}
        </div>
      );
    }

    function DialogWrapper() {
      const [open, setOpen] = useState(false);
      return (
        <>
          <ModernButton onClick={() => setOpen(true)}>Open growing</ModernButton>
          <ModernDialog open={open} onClose={() => setOpen(false)} title="Growing dialog">
            <GrowingContent />
          </ModernDialog>
        </>
      );
    }

    renderWithProvider(<DialogWrapper />);
    await user.click(screen.getByRole("button", { name: "Open growing" }));

    const dialog = screen.getByRole("dialog", { name: "Growing dialog" });
    const body = dialog.children[2] as HTMLElement;
    expect(body).not.toBeNull();

    Object.defineProperty(body, "clientHeight", { configurable: true, get: () => 200 });
    Object.defineProperty(body, "scrollHeight", { configurable: true, get: () => 600 });

    await user.click(screen.getByRole("button", { name: "Load more" }));
    await waitFor(() => {
      expect(body.getAttribute("tabindex")).toBe("0");
    });
  });

  it("returns focus to the original opener when dialog A is replaced by dialog B in one handler", async () => {
    const user = userEvent.setup();

    function ReplaceDialogs() {
      const [active, setActive] = useState<"none" | "a" | "b">("none");
      return (
        <>
          <ModernButton onClick={() => setActive("a")}>Open A</ModernButton>
          <ModernDialog open={active === "a"} onClose={() => setActive("none")} title="Dialog A">
            <ModernButton onClick={() => setActive("b")}>Go to B</ModernButton>
          </ModernDialog>
          <ModernDialog open={active === "b"} onClose={() => setActive("none")} title="Dialog B">
            <p>Step B</p>
          </ModernDialog>
        </>
      );
    }

    renderWithProvider(<ReplaceDialogs />);
    const opener = screen.getByRole("button", { name: "Open A" });
    await user.click(opener);
    await user.click(screen.getByRole("button", { name: "Go to B" }));
    expect(screen.getByRole("dialog", { name: "Dialog B" })).not.toBeNull();

    await user.keyboard("{Escape}");
    await waitFor(() => {
      expect(document.activeElement).toBe(opener);
    });
  });

  it("returns focus to the page button across loading overlay -> dialog and dialog -> loading overlay", async () => {
    // Flow 1: loading overlay -> dialog -> close
    function Flow1({ step }: { step: "idle" | "loading" | "dialog" }) {
      return (
        <ModernUIProvider locale="en">
          <ModernButton>Start 1</ModernButton>
          <ModernLoadingOverlay open={step === "loading"} label="Loading" />
          <ModernDialog open={step === "dialog"} onClose={() => {}} title="Result">
            <p>Result body</p>
          </ModernDialog>
        </ModernUIProvider>
      );
    }

    const { rerender, unmount } = render(<Flow1 step="idle" />);
    const btn1 = screen.getByRole("button", { name: "Start 1" });
    btn1.focus();
    rerender(<Flow1 step="loading" />);
    rerender(<Flow1 step="dialog" />);
    await Promise.resolve();
    rerender(<Flow1 step="idle" />);
    await waitFor(() => {
      expect(document.activeElement).toBe(btn1);
    });
    unmount();

    // Flow 2: dialog -> loading overlay -> close
    function Flow2({ step }: { step: "idle" | "dialog" | "loading" }) {
      return (
        <ModernUIProvider locale="en">
          <ModernButton>Start 2</ModernButton>
          <ModernDialog open={step === "dialog"} onClose={() => {}} title="Confirm">
            <p>Confirm body</p>
          </ModernDialog>
          <ModernLoadingOverlay open={step === "loading"} label="Saving" />
        </ModernUIProvider>
      );
    }

    const flow2 = render(<Flow2 step="idle" />);
    const btn2 = screen.getByRole("button", { name: "Start 2" });
    btn2.focus();
    flow2.rerender(<Flow2 step="dialog" />);
    flow2.rerender(<Flow2 step="loading" />);
    await Promise.resolve();
    flow2.rerender(<Flow2 step="idle" />);
    await waitFor(() => {
      expect(document.activeElement).toBe(btn2);
    });
  });

  it("moves focus back to the dialog frame when the focused Save button becomes disabled", async () => {
    const user = userEvent.setup();

    function SavingDialog() {
      const [saving, setSaving] = useState(false);
      return (
        <ModernDialog open onClose={() => {}} title="Edit">
          <ModernButton disabled={saving} onClick={() => setSaving(true)}>
            Save
          </ModernButton>
        </ModernDialog>
      );
    }

    renderWithProvider(<SavingDialog />);
    const dialog = screen.getByRole("dialog", { name: "Edit" });
    const save = screen.getByRole("button", { name: "Save" });
    await user.click(save);

    await waitFor(() => {
      expect(document.activeElement).toBe(dialog);
    });
  });

  it("focuses the last button on Shift+Tab right after opening", async () => {
    const user = userEvent.setup();

    renderWithProvider(
      <ModernDialog open onClose={() => {}} title="Actions">
        <ModernButton>First</ModernButton>
        <ModernButton>Last</ModernButton>
      </ModernDialog>,
    );

    const dialog = screen.getByRole("dialog", { name: "Actions" });
    const last = screen.getByRole("button", { name: "Last" });
    await waitFor(() => {
      expect(document.activeElement).toBe(dialog);
    });

    await user.keyboard("{Shift>}{Tab}{/Shift}");
    expect(document.activeElement).toBe(last);
  });

  it("wraps Tab from a checked first radio (last control group) to the first tab stop", async () => {
    const user = userEvent.setup();

    renderWithProvider(
      <ModernDialog open onClose={() => {}} title="Choice">
        <ModernButton>Top button</ModernButton>
        <div>
          <input type="radio" name="opt" defaultChecked aria-label="Option 1" />
          <input type="radio" name="opt" aria-label="Option 2" />
        </div>
      </ModernDialog>,
    );

    const topButton = screen.getByRole("button", { name: "Top button" });
    const radio1 = screen.getByRole("radio", { name: "Option 1" });
    radio1.focus();

    await user.tab();
    expect(document.activeElement).toBe(topButton);
  });

  it("orders nested modals with inner after outer when both open simultaneously, and keeps focus in outer when inner closes", async () => {
    const user = userEvent.setup();

    function BothOpen() {
      const [innerOpen, setInnerOpen] = useState(true);
      return (
        <ModernDialog open onClose={() => {}} title="Outer">
          <p>Outer body</p>
          <ModernDialog open={innerOpen} onClose={() => setInnerOpen(false)} title="Inner">
            <p>Inner body</p>
          </ModernDialog>
        </ModernDialog>
      );
    }

    renderWithProvider(<BothOpen />);
    await waitFor(() => {
      expect(document.querySelectorAll("[data-lcd-modal]").length).toBe(2);
    });

    const modals = document.querySelectorAll<HTMLElement>("[data-lcd-modal]");
    const outer = modals[0]!;
    const inner = modals[1]!;
    expect(outer.compareDocumentPosition(inner) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();

    await user.keyboard("{Escape}");
    await waitFor(() => {
      expect(document.querySelectorAll("[data-lcd-modal]").length).toBe(1);
    });
    expect(outer.contains(document.activeElement)).toBe(true);
  });

  it("does not call onClose on a middle mouse press outside the dialog", () => {
    const onClose = vi.fn();

    renderWithProvider(
      <ModernDialog open onClose={onClose} title="Middle click">
        <p>Body</p>
      </ModernDialog>,
    );

    const overlay = document.querySelector(".lcd-ModalShell-overlay, [class*='overlay']");
    expect(overlay).not.toBeNull();
    fireEvent.pointerDown(overlay as Element, { button: 1 });
    expect(onClose).toHaveBeenCalledTimes(0);
  });

  it("does not call onClose on Ctrl + primary press on the overlay", () => {
    const onClose = vi.fn();

    renderWithProvider(
      <ModernDialog open onClose={onClose} title="Ctrl click">
        <p>Body</p>
      </ModernDialog>,
    );

    const overlay = document.querySelector(".lcd-ModalShell-overlay, [class*='overlay']");
    expect(overlay).not.toBeNull();
    fireEvent.pointerDown(overlay as Element, { button: 0, ctrlKey: true });
    fireEvent.pointerUp(overlay as Element, { button: 0, ctrlKey: true });
    fireEvent.click(overlay as Element, { button: 0, ctrlKey: true });
    expect(onClose).toHaveBeenCalledTimes(0);
  });

  it("moves focus from the start sentinel to the first control after the frame, and to the last control otherwise", () => {
    renderWithProvider(
      <ModernDialog open onClose={() => {}} title="Sentinel direction">
        <ModernButton>First</ModernButton>
        <ModernButton>Last</ModernButton>
      </ModernDialog>,
    );

    const dialog = screen.getByRole("dialog", { name: "Sentinel direction" });
    const startSentinel = dialog.querySelector("[data-lcd-focus-sentinel]") as HTMLElement;
    const first = screen.getByRole("button", { name: "First" });
    const last = screen.getByRole("button", { name: "Last" });

    fireEvent.focus(startSentinel, { relatedTarget: dialog });
    expect(document.activeElement).toBe(first);

    fireEvent.focus(startSentinel, { relatedTarget: first });
    expect(document.activeElement).toBe(last);
  });

  it("restores focus through an appended return chain when A closes while B (opened blurred) has focus", async () => {
    function TwoDialogs({ openA, openB }: { openA: boolean; openB: boolean }) {
      return (
        <ModernUIProvider locale="en">
          <ModernButton>Page opener</ModernButton>
          <ModernDialog open={openA} onClose={() => {}} title="Dialog A">
            <p>A</p>
          </ModernDialog>
          <ModernDialog open={openB} onClose={() => {}} title="Dialog B">
            <p>B</p>
          </ModernDialog>
        </ModernUIProvider>
      );
    }

    const { rerender } = render(<TwoDialogs openA={false} openB={false} />);
    const opener = screen.getByRole("button", { name: "Page opener" });
    opener.focus();

    rerender(<TwoDialogs openA openB={false} />);
    await waitFor(() => {
      expect(document.activeElement).toBe(screen.getByRole("dialog", { name: "Dialog A" }));
    });

    // Blur focus before opening B so B captures an empty chain of its own.
    (document.activeElement as HTMLElement | null)?.blur();
    rerender(<TwoDialogs openA openB />);
    await waitFor(() => {
      expect(document.activeElement).toBe(screen.getByRole("dialog", { name: "Dialog B" }));
    });

    // Closing A while B holds focus appends A's chain onto B.
    rerender(<TwoDialogs openA={false} openB />);
    await waitFor(() => {
      expect(screen.queryByRole("dialog", { name: "Dialog A" })).toBeNull();
    });

    // Closing B restores focus to the original page opener from A's appended chain.
    rerender(<TwoDialogs openA={false} openB={false} />);
    await waitFor(() => {
      expect(document.activeElement).toBe(opener);
    });
  });

  it("keeps focus on an autoFocus input in a dialog opened over another dialog (child and sibling)", async () => {
    const user = userEvent.setup();

    function StackedAutoFocus() {
      const [childOpen, setChildOpen] = useState(false);
      const [siblingOpen, setSiblingOpen] = useState(false);
      return (
        <>
          <ModernDialog open onClose={() => {}} title="Outer">
            <ModernButton onClick={() => setChildOpen(true)}>Open child</ModernButton>
            <ModernButton onClick={() => setSiblingOpen(true)}>Open sibling</ModernButton>
            <ModernDialog open={childOpen} onClose={() => setChildOpen(false)} title="Child">
              <input autoFocus aria-label="Child input" />
            </ModernDialog>
          </ModernDialog>
          <ModernDialog open={siblingOpen} onClose={() => setSiblingOpen(false)} title="Sibling">
            <input autoFocus aria-label="Sibling input" />
          </ModernDialog>
        </>
      );
    }

    renderWithProvider(<StackedAutoFocus />);
    await user.click(screen.getByRole("button", { name: "Open child" }));
    await waitFor(() => {
      expect(document.activeElement).toBe(screen.getByRole("textbox", { name: "Child input" }));
    });
    await user.keyboard("{Escape}");

    await user.click(screen.getByRole("button", { name: "Open sibling" }));
    await waitFor(() => {
      expect(document.activeElement).toBe(screen.getByRole("textbox", { name: "Sibling input" }));
    });
  });

  it("keys checked radios by form so two forms sharing a name keep separate tab stops", async () => {
    const user = userEvent.setup();

    renderWithProvider(
      <ModernDialog open onClose={() => {}} title="Two forms">
        <form>
          <input type="radio" name="choice" defaultChecked aria-label="Form 1 A" />
          <input type="radio" name="choice" aria-label="Form 1 B" />
        </form>
        <form>
          <input type="radio" name="choice" defaultChecked aria-label="Form 2 A" />
          <input type="radio" name="choice" aria-label="Form 2 B" />
        </form>
      </ModernDialog>,
    );

    const f1a = screen.getByRole("radio", { name: "Form 1 A" });
    const f2a = screen.getByRole("radio", { name: "Form 2 A" });
    f2a.focus();
    await user.tab();
    expect(document.activeElement).toBe(f1a);
  });

  it("skips a control inside a closed details element when moving to the first tab stop", async () => {
    const user = userEvent.setup();

    renderWithProvider(
      <ModernDialog open onClose={() => {}} title="Details dialog">
        <details>
          <summary>More options</summary>
          <ModernButton>Hidden inside</ModernButton>
        </details>
        <ModernButton>Visible after</ModernButton>
      </ModernDialog>,
    );

    const dialog = screen.getByRole("dialog", { name: "Details dialog" });
    const summary = screen.getByText("More options");
    const visibleAfter = screen.getByRole("button", { name: "Visible after" });

    // Start sentinel after frame should land on the summary (not the hidden button).
    const startSentinel = dialog.querySelector("[data-lcd-focus-sentinel]") as HTMLElement;
    fireEvent.focus(startSentinel, { relatedTarget: dialog });
    expect(document.activeElement).toBe(summary);

    // Shift+Tab from frame should land on Visible after (skipping Hidden inside).
    dialog.focus();
    await user.keyboard("{Shift>}{Tab}{/Shift}");
    expect(document.activeElement).toBe(visibleAfter);
  });

  it("removes capture focusin/focusout listeners after opening and does not re-add them on rerender", async () => {
    const active = new Map<string, Set<EventListenerOrEventListenerObject>>();
    const addSpy = vi.spyOn(document, "addEventListener").mockImplementation(function (
      this: Document,
      type,
      listener,
      options,
    ) {
      if ((type === "focusin" || type === "focusout") && options === true && listener) {
        let set = active.get(type);
        if (!set) {
          set = new Set();
          active.set(type, set);
        }
        set.add(listener);
      }
      return Document.prototype.addEventListener.call(this, type, listener, options);
    });
    const removeSpy = vi.spyOn(document, "removeEventListener").mockImplementation(function (
      this: Document,
      type,
      listener,
      options,
    ) {
      if ((type === "focusin" || type === "focusout") && options === true && listener) {
        active.get(type)?.delete(listener);
      }
      return Document.prototype.removeEventListener.call(this, type, listener, options);
    });

    try {
      const { rerender } = render(
        <ModernUIProvider locale="en">
          <ModernDialog open onClose={() => {}} title="Count 1">
            <p>Body</p>
          </ModernDialog>
        </ModernUIProvider>,
      );

      rerender(
        <ModernUIProvider locale="en">
          <ModernDialog open onClose={() => {}} title="Count 2">
            <p>Body updated</p>
          </ModernDialog>
        </ModernUIProvider>,
      );

      await waitFor(() => {
        expect(active.get("focusin")?.size ?? 0).toBe(0);
        expect(active.get("focusout")?.size ?? 0).toBe(0);
      });
    } finally {
      addSpy.mockRestore();
      removeSpy.mockRestore();
    }
  });

  it("skips native controls with a negative tabindex attribute", () => {
    renderWithProvider(
      <ModernDialog open onClose={() => {}} title="Roving">
        <button type="button" tabIndex={-1}>
          Skip first
        </button>
        <button type="button" tabIndex={0}>
          Stop first
        </button>
        <button type="button" tabIndex={0}>
          Stop last
        </button>
        <button type="button" tabIndex={-1}>
          Skip last
        </button>
      </ModernDialog>,
    );

    const dialog = screen.getByRole("dialog", { name: "Roving" });
    const sentinels = dialog.querySelectorAll<HTMLElement>("[data-lcd-focus-sentinel]");
    const stopFirst = screen.getByRole("button", { name: "Stop first" });
    const stopLast = screen.getByRole("button", { name: "Stop last" });

    fireEvent.focus(sentinels[0]!, { relatedTarget: dialog });
    expect(document.activeElement).toBe(stopFirst);

    fireEvent.focus(sentinels[0]!, { relatedTarget: stopFirst });
    expect(document.activeElement).toBe(stopLast);

    fireEvent.focus(sentinels[1]!, { relatedTarget: stopLast });
    expect(document.activeElement).toBe(stopFirst);
  });

  it("closes only an open ModernPopover on the first overlay click, then calls onClose on the second", async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();

    renderWithProvider(
      <ModernDialog open onClose={onClose} title="Popover host">
        <ModernPopover trigger={<ModernButton>Open popover</ModernButton>}>
          <div style={{ padding: 12 }}>Popover body</div>
        </ModernPopover>
      </ModernDialog>,
    );

    const overlay = document.querySelector(".lcd-ModalShell-overlay, [class*='overlay']");
    expect(overlay).not.toBeNull();

    await user.click(screen.getByRole("button", { name: "Open popover" }));
    expect(screen.getByRole("dialog", { name: "Open popover" })).not.toBeNull();

    await user.click(overlay as Element);
    await waitFor(() => {
      expect(screen.queryByRole("dialog", { name: "Open popover" })).toBeNull();
    });
    expect(onClose).toHaveBeenCalledTimes(0);
    expect(screen.getByRole("dialog", { name: "Popover host" })).not.toBeNull();

    await user.click(overlay as Element);
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("calls onClose on the next overlay click after closing a ModernMenu by clicking the overlay", async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();

    renderWithProvider(
      <ModernDialog open onClose={onClose} title="Menu host">
        <ModernMenu
          trigger={<ModernButton>Open menu</ModernButton>}
          items={[{ key: "a", label: "Action A", onSelect: () => {} }]}
        />
      </ModernDialog>,
    );

    const overlay = document.querySelector(".lcd-ModalShell-overlay, [class*='overlay']");
    expect(overlay).not.toBeNull();

    await user.click(screen.getByRole("button", { name: "Open menu" }));
    expect(screen.getByRole("menu")).not.toBeNull();

    await user.click(overlay as Element);
    await waitFor(() => {
      expect(screen.queryByRole("menu")).toBeNull();
    });
    expect(onClose).toHaveBeenCalledTimes(0);

    await user.click(overlay as Element);
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("fullScreen wins over every size prop", () => {
    renderWithProvider(
      <ModernDialog
        open
        onClose={() => undefined}
        fullScreen
        maxWidth="md"
        width={640}
        height={420}
        fullScreenBelow="sm"
        title="CV"
      >
        Body
      </ModernDialog>,
    );

    const frame = screen.getByRole("dialog", { name: "CV" });

    expect(frame.getAttribute("data-fullscreen")).toBe("true");
    expect(frame.hasAttribute("data-fullscreen-below")).toBe(false);
    expect(frame.classList.contains(dialogStyles.maxMd!)).toBe(false);
    expect(frame.classList.contains(dialogStyles.customWidth!)).toBe(false);
    expect(frame.classList.contains(dialogStyles.customHeight!)).toBe(false);
    expect(frame.style.getPropertyValue("--lcd-dialog-width")).toBe("");
    expect(frame.style.getPropertyValue("--lcd-dialog-height")).toBe("");
  });

  it("fullScreen keeps the style of the app", () => {
    renderWithProvider(
      <ModernDialog open onClose={() => undefined} fullScreen title="CV" style={{ zIndex: 7 }}>
        Body
      </ModernDialog>,
    );

    const frame = screen.getByRole("dialog", { name: "CV" });
    expect(frame.style.zIndex).toBe("7");
  });

  it("stays the same without fullScreen", () => {
    renderWithProvider(
      <ModernDialog open onClose={() => undefined} maxWidth="md" fullScreenBelow="sm" title="CV">
        Body
      </ModernDialog>,
    );

    const frame = screen.getByRole("dialog", { name: "CV" });

    expect(frame.hasAttribute("data-fullscreen")).toBe(false);
    expect(frame.getAttribute("data-fullscreen-below")).toBe("sm");
    expect(frame.classList.contains(dialogStyles.maxMd!)).toBe(true);
  });

  it("hideHeader keeps the name and drops the bar, the icon and the close button", () => {
    renderWithProvider(
      <ModernDialog
        open
        onClose={() => undefined}
        hideHeader
        showClose
        icon={<svg data-testid="icon" />}
        title="CV"
      >
        <button type="button">Done</button>
      </ModernDialog>,
    );

    const frame = screen.getByRole("dialog", { name: "CV" });

    expect(screen.queryByTestId("icon")).toBeNull();
    expect(screen.queryByRole("button", { name: "Close" })).toBeNull();
    expect(frame.querySelector("." + dialogStyles.header!)).toBeNull();
    expect(screen.getByRole("heading", { level: 2, name: "CV" })).toBeTruthy();
  });

  it("hideHeader still closes once on Escape", async () => {
    const onClose = vi.fn();
    const user = userEvent.setup();

    renderWithProvider(
      <ModernDialog open hideHeader title="CV" onClose={onClose}>
        Body
      </ModernDialog>,
    );

    expect(screen.getByRole("dialog", { name: "CV" })).toBeTruthy();

    await user.keyboard("{Escape}");

    expect(onClose).toHaveBeenCalledTimes(1);
  });
});

describe("ModernFormDrawer", () => {
  it("names the drawer and sections, and calls onClose from close button and Escape", async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();

    renderWithProvider(
      <ModernFormDrawer open onClose={onClose} title="Course details">
        <ModernDrawerSection title="Basic info">
          <p>Fields</p>
        </ModernDrawerSection>
      </ModernFormDrawer>,
    );

    expect(screen.getByRole("dialog", { name: "Course details" })).not.toBeNull();
    expect(screen.getByRole("heading", { level: 3, name: "Basic info" })).not.toBeNull();
    expect(screen.getByRole("region", { name: "Basic info" })).not.toBeNull();

    await user.click(screen.getByRole("button", { name: "Close" }));
    expect(onClose).toHaveBeenCalledTimes(1);

    await user.keyboard("{Escape}");
    expect(onClose).toHaveBeenCalledTimes(2);
  });

  it("closes only an open ModernPopover on the first overlay click, then calls onClose on the second", async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();

    renderWithProvider(
      <ModernFormDrawer open onClose={onClose} title="Drawer host">
        <ModernPopover trigger={<ModernButton>Open popover</ModernButton>}>
          <div style={{ padding: 12 }}>Popover body</div>
        </ModernPopover>
      </ModernFormDrawer>,
    );

    const overlay = document.querySelector(".lcd-ModalShell-overlay, [class*='overlay']");
    expect(overlay).not.toBeNull();

    await user.click(screen.getByRole("button", { name: "Open popover" }));
    expect(screen.getByRole("dialog", { name: "Open popover" })).not.toBeNull();

    await user.click(overlay as Element);
    await waitFor(() => {
      expect(screen.queryByRole("dialog", { name: "Open popover" })).toBeNull();
    });
    expect(onClose).toHaveBeenCalledTimes(0);

    await user.click(overlay as Element);
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});

describe("Nested dialog effect focus", () => {
  it("keeps focus set in a child's useEffect under StrictMode", async () => {
    const user = userEvent.setup();

    function EffectFocusInput() {
      const ref = useRef<HTMLInputElement | null>(null);
      useEffect(() => {
        ref.current?.focus();
      }, []);
      return <input ref={ref} aria-label="Course name" />;
    }

    function NestedDemo() {
      const [outerOpen, setOuterOpen] = useState(false);
      const [innerOpen, setInnerOpen] = useState(false);
      return (
        <StrictMode>
          <ModernUIProvider locale="en">
            <ModernButton onClick={() => setOuterOpen(true)}>Open outer</ModernButton>
            <ModernDialog open={outerOpen} onClose={() => setOuterOpen(false)} title="Outer">
              <ModernButton onClick={() => setInnerOpen(true)}>Open inner</ModernButton>
              <ModernDialog open={innerOpen} onClose={() => setInnerOpen(false)} title="Inner">
                <ModernButton>First button</ModernButton>
                <EffectFocusInput />
              </ModernDialog>
            </ModernDialog>
          </ModernUIProvider>
        </StrictMode>
      );
    }

    render(<NestedDemo />);
    await user.click(screen.getByRole("button", { name: "Open outer" }));
    await user.click(screen.getByRole("button", { name: "Open inner" }));

    const input = screen.getByRole("textbox", { name: "Course name" });
    await waitFor(() => {
      expect(document.activeElement).toBe(input);
    });
  });
});
