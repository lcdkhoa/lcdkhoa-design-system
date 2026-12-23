import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useEffect, useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ModernCopyButton } from "../src/components/ModernCopyButton";
import { ModernHelpTooltip } from "../src/components/ModernHelpTooltip";
import { ModernShareButton } from "../src/components/ModernShareButton";
import { ModernUIProvider } from "../src/provider/ModernUIProvider";

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe("ModernHelpTooltip", () => {
  it("opens on focus and closes on Escape", async () => {
    const user = userEvent.setup();
    render(
      <ModernUIProvider locale="en">
        <ModernHelpTooltip title="Helpful explanation" />
      </ModernUIProvider>,
    );

    const trigger = screen.getByRole("button", { name: "More information" });
    await user.tab();
    expect(document.activeElement).toBe(trigger);
    expect((await screen.findByRole("tooltip")).textContent).toContain("Helpful explanation");

    await user.keyboard("{Escape}");
    await waitFor(() => {
      expect(screen.queryByRole("tooltip")).toBeNull();
    });
  });

  it("opens on touch/click, stays open, and closes on outside tap", async () => {
    render(
      <ModernUIProvider locale="en">
        <div>
          <ModernHelpTooltip title="Touch hint" />
          <button type="button">Outside</button>
        </div>
      </ModernUIProvider>,
    );

    const trigger = screen.getByRole("button", { name: "More information" });
    fireEvent.pointerDown(trigger, { pointerType: "touch" });
    fireEvent.click(trigger);
    expect((await screen.findByRole("tooltip")).textContent).toContain("Touch hint");

    const outside = screen.getByRole("button", { name: "Outside" });
    fireEvent.pointerDown(outside, { pointerType: "touch" });
    await waitFor(() => {
      expect(screen.queryByRole("tooltip")).toBeNull();
    });
  });

  it("closes a pinned tooltip when focus moves to another control with Tab", async () => {
    const user = userEvent.setup();
    render(
      <ModernUIProvider locale="en">
        <div>
          <ModernHelpTooltip ariaLabel="First help" title="First tip" />
          <ModernHelpTooltip ariaLabel="Second help" title="Second tip" />
        </div>
      </ModernUIProvider>,
    );

    const first = screen.getByRole("button", { name: "First help" });
    const second = screen.getByRole("button", { name: "Second help" });

    await user.tab();
    expect(document.activeElement).toBe(first);
    await user.keyboard("{Enter}");
    expect((await screen.findByRole("tooltip")).textContent).toContain("First tip");

    await user.tab();
    expect(document.activeElement).toBe(second);
    await waitFor(() => {
      const tips = screen.queryAllByRole("tooltip");
      expect(tips.some((el) => el.textContent?.includes("First tip"))).toBe(false);
    });
  });

  it("keeps a click-pinned tooltip open when blur has null relatedTarget (clicking plain text inside)", async () => {
    render(
      <ModernUIProvider locale="en">
        <ModernHelpTooltip title="Pinned copy" />
      </ModernUIProvider>,
    );

    const trigger = screen.getByRole("button", { name: "More information" });
    fireEvent.pointerDown(trigger, { pointerType: "mouse" });
    fireEvent.click(trigger);
    expect((await screen.findByRole("tooltip")).textContent).toContain("Pinned copy");

    fireEvent.blur(trigger, { relatedTarget: null });
    expect(screen.getByRole("tooltip").textContent).toContain("Pinned copy");
  });

  it("moves Tab focus from trigger to link inside open tooltip, Shift+Tab back, and Tab past last closes", async () => {
    const user = userEvent.setup();
    render(
      <ModernUIProvider locale="en">
        <div>
          <ModernHelpTooltip
            ariaLabel="Link help"
            title={
              <span>
                See <a href="#guide">guide</a> for details.
              </span>
            }
          />
          <button type="button">After</button>
        </div>
      </ModernUIProvider>,
    );

    const trigger = screen.getByRole("button", { name: "Link help" });
    const after = screen.getByRole("button", { name: "After" });

    await user.tab();
    expect(document.activeElement).toBe(trigger);
    await user.keyboard("{Enter}");
    expect(await screen.findByRole("tooltip")).toBeTruthy();

    await user.tab();
    expect(document.activeElement?.tagName).toBe("A");
    expect(document.activeElement?.getAttribute("href")).toBe("#guide");

    await user.tab({ shift: true });
    expect(document.activeElement).toBe(trigger);

    await user.tab();
    expect(document.activeElement?.tagName).toBe("A");

    await user.tab();
    expect(document.activeElement).toBe(after);
    await waitFor(() => {
      expect(screen.queryByRole("tooltip")).toBeNull();
    });
  });

  it("moves Tab-only focus (without Enter) from trigger to link, then to next control and closes tooltip", async () => {
    const user = userEvent.setup();
    render(
      <ModernUIProvider locale="en">
        <div>
          <ModernHelpTooltip
            ariaLabel="Tab only help"
            title={
              <span>
                Open <a href="#docs">docs</a>.
              </span>
            }
          />
          <button type="button">Next</button>
        </div>
      </ModernUIProvider>,
    );

    const trigger = screen.getByRole("button", { name: "Tab only help" });
    const next = screen.getByRole("button", { name: "Next" });

    await user.tab();
    expect(document.activeElement).toBe(trigger);
    expect(await screen.findByRole("tooltip")).toBeTruthy();

    await user.tab();
    expect(document.activeElement?.tagName).toBe("A");
    expect(document.activeElement?.getAttribute("href")).toBe("#docs");

    await user.tab();
    expect(document.activeElement).toBe(next);
    await waitFor(() => {
      expect(screen.queryByRole("tooltip")).toBeNull();
    });
  });

  it("does not reopen tooltip synchronously when Tab-out returns focus to the trigger", async () => {
    const user = userEvent.setup();
    render(
      <ModernUIProvider locale="en">
        <ModernHelpTooltip
          ariaLabel="Suppress reopen help"
          title={
            <span>
              Go to <a href="#docs">docs</a>.
            </span>
          }
        />
      </ModernUIProvider>,
    );

    const trigger = screen.getByRole("button", { name: "Suppress reopen help" });
    await user.tab();
    expect(document.activeElement).toBe(trigger);
    await user.tab();
    expect(document.activeElement?.tagName).toBe("A");

    fireEvent.keyDown(document.activeElement!, { key: "Tab" });
    expect(document.activeElement).toBe(trigger);
    expect(screen.queryByRole("tooltip")).toBeNull();
  });

  it("returns focus to trigger without reopening when Escape is pressed inside tooltip content", async () => {
    const user = userEvent.setup();
    render(
      <ModernUIProvider locale="en">
        <ModernHelpTooltip
          ariaLabel="Escape link help"
          title={
            <span>
              Read <a href="#guide">guide</a> first.
            </span>
          }
        />
      </ModernUIProvider>,
    );

    const trigger = screen.getByRole("button", { name: "Escape link help" });
    await user.tab();
    expect(document.activeElement).toBe(trigger);
    expect(await screen.findByRole("tooltip")).toBeTruthy();

    await user.tab();
    expect(document.activeElement?.tagName).toBe("A");

    await user.keyboard("{Escape}");
    expect(document.activeElement).toBe(trigger);
    await waitFor(() => {
      expect(screen.queryByRole("tooltip")).toBeNull();
    });
  });

  it("portals tooltip inside a modal <dialog> when portalContainer uses a state callback ref", async () => {
    function DialogPortalExample() {
      const [dialog, setDialog] = useState<HTMLDialogElement | null>(null);

      useEffect(() => {
        if (dialog && typeof dialog.showModal === "function" && !dialog.open) {
          dialog.showModal();
        }
      }, [dialog]);

      return (
        <dialog ref={setDialog} open>
          <ModernUIProvider locale="en" portalContainer={dialog}>
            <ModernHelpTooltip ariaLabel="Dialog help" title="Inside modal" />
          </ModernUIProvider>
        </dialog>
      );
    }

    const { container } = render(<DialogPortalExample />);
    const dialog = container.querySelector("dialog")!;
    const trigger = screen.getByRole("button", { name: "Dialog help" });
    fireEvent.pointerDown(trigger, { pointerType: "mouse" });
    fireEvent.click(trigger);

    const tooltip = await screen.findByRole("tooltip");
    expect(dialog.contains(tooltip)).toBe(true);
  });
});

describe("Copy and Share tooltips", () => {
  it("ModernCopyButton keeps tooltip open and switches to copied text without aria-describedby", async () => {
    const user = userEvent.setup();
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", {
      value: { writeText },
      configurable: true,
    });

    render(
      <ModernUIProvider locale="en">
        <ModernCopyButton value="hello" />
      </ModernUIProvider>,
    );

    const btn = screen.getByRole("button", { name: "Copy" });
    await user.hover(btn);
    expect((await screen.findByRole("tooltip")).textContent).toContain("Copy");
    expect(btn.getAttribute("aria-describedby")).toBeNull();

    await user.click(btn);
    expect(writeText).toHaveBeenCalledWith("hello");
    await waitFor(() => {
      expect(screen.getByRole("tooltip").textContent).toContain("Copied!");
    });
    expect(btn.getAttribute("aria-describedby")).toBeNull();
  });

  it("ModernShareButton keeps tooltip open and switches to linkCopied without aria-describedby", async () => {
    const user = userEvent.setup();
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", {
      value: { writeText },
      configurable: true,
    });
    Object.defineProperty(navigator, "share", {
      value: undefined,
      configurable: true,
    });

    render(
      <ModernUIProvider locale="en">
        <ModernShareButton url="https://example.com/a" />
      </ModernUIProvider>,
    );

    const btn = screen.getByRole("button", { name: "Share" });
    await user.hover(btn);
    expect((await screen.findByRole("tooltip")).textContent).toContain("Share");
    expect(btn.getAttribute("aria-describedby")).toBeNull();

    await user.click(btn);
    expect(writeText).toHaveBeenCalledWith("https://example.com/a");
    await waitFor(() => {
      expect(screen.getByRole("tooltip").textContent).toContain("Link copied");
    });
    expect(btn.getAttribute("aria-describedby")).toBeNull();
  });

  it("ModernCopyButton closes tooltip when copied state ends", async () => {
    vi.useFakeTimers();
    try {
      const writeText = vi.fn().mockResolvedValue(undefined);
      Object.defineProperty(navigator, "clipboard", {
        value: { writeText },
        configurable: true,
      });

      render(
        <ModernUIProvider locale="en">
          <ModernCopyButton value="fade" />
        </ModernUIProvider>,
      );

      const btn = screen.getByRole("button", { name: "Copy" });
      fireEvent.focus(btn);
      fireEvent.click(btn);
      await act(async () => {
        await Promise.resolve();
      });
      expect(screen.getByRole("tooltip").textContent).toContain("Copied!");

      await act(async () => {
        vi.advanceTimersByTime(2100);
      });
      expect(screen.queryByRole("tooltip")).toBeNull();
    } finally {
      vi.useRealTimers();
    }
  });

  it("ModernShareButton closes tooltip after navigator.share resolves", async () => {
    const user = userEvent.setup();
    const share = vi.fn().mockResolvedValue(undefined);
    const onShared = vi.fn();
    Object.defineProperty(navigator, "share", {
      value: share,
      configurable: true,
    });

    render(
      <ModernUIProvider locale="en">
        <ModernShareButton title="Lesson" url="https://example.com/lesson" onShared={onShared} />
      </ModernUIProvider>,
    );

    const btn = screen.getByRole("button", { name: "Share" });
    await user.hover(btn);
    expect((await screen.findByRole("tooltip")).textContent).toContain("Share");

    await user.click(btn);
    expect(share).toHaveBeenCalledWith({ title: "Lesson", url: "https://example.com/lesson" });
    await waitFor(() => {
      expect(onShared).toHaveBeenCalledWith("share");
      expect(screen.queryByRole("tooltip")).toBeNull();
    });
  });
});
