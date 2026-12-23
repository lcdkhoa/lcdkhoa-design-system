import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { StrictMode, useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ModernButton } from "../src/components/ModernButton";
import { ModernDialog } from "../src/components/ModernDialog";
import { ModernDrawerSection, ModernFormDrawer } from "../src/components/ModernFormDrawer";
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
    const body = dialog.children[1] as HTMLElement;
    expect(body).not.toBeNull();

    Object.defineProperty(body, "clientHeight", { configurable: true, get: () => 200 });
    Object.defineProperty(body, "scrollHeight", { configurable: true, get: () => 600 });

    await user.click(screen.getByRole("button", { name: "Load more" }));
    await waitFor(() => {
      expect(body.getAttribute("tabindex")).toBe("0");
    });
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
});
