import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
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
});
