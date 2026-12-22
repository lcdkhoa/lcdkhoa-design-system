import { cleanup, createEvent, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ModernDropzone } from "../src/components/ModernDropzone";
import { ModernSearchBar } from "../src/components/ModernSearchBar";
import { ModernUIProvider } from "../src/provider/ModernUIProvider";

afterEach(() => {
  cleanup();
});

describe("ModernSearchBar", () => {
  it("focuses the first visible bar on / and ignores modifiers, inputs, composing, and open modals", () => {
    render(
      <ModernUIProvider locale="en">
        <div>
          <ModernSearchBar value="" onChange={() => {}} aria-label="First search" />
          <ModernSearchBar value="" onChange={() => {}} aria-label="Second search" />
          <input aria-label="Other input" />
        </div>
      </ModernUIProvider>,
    );

    const first = screen.getByRole("searchbox", { name: "First search" });
    const other = screen.getByRole("textbox", { name: "Other input" });

    // Modifier held -> ignored
    fireEvent.keyDown(document.body, { key: "/", ctrlKey: true });
    expect(document.activeElement).not.toBe(first);

    // Composing -> ignored
    fireEvent.keyDown(document.body, { key: "/", isComposing: true });
    expect(document.activeElement).not.toBe(first);

    // Typing in another input -> ignored
    other.focus();
    fireEvent.keyDown(other, { key: "/" });
    expect(document.activeElement).toBe(other);

    // Plain / on body -> focuses first visible bar
    document.body.focus();
    fireEvent.keyDown(document.body, { key: "/" });
    expect(document.activeElement).toBe(first);

    // Modal open outside search bar -> ignored
    first.blur();
    const modal = document.createElement("div");
    modal.setAttribute("role", "dialog");
    modal.setAttribute("aria-modal", "true");
    document.body.appendChild(modal);
    try {
      fireEvent.keyDown(document.body, { key: "/" });
      expect(document.activeElement).not.toBe(first);
    } finally {
      modal.remove();
    }
  });

  it("clears and stops propagation on Escape when not composing", () => {
    const onChange = vi.fn();
    const parentKeyDown = vi.fn();
    render(
      <div onKeyDown={parentKeyDown}>
        <ModernSearchBar value="math" onChange={onChange} aria-label="Search courses" />
      </div>,
    );

    const input = screen.getByRole("searchbox", { name: "Search courses" });
    fireEvent.keyDown(input, { key: "Escape", isComposing: true });
    expect(onChange).not.toHaveBeenCalled();

    parentKeyDown.mockClear();
    fireEvent.keyDown(input, { key: "Escape" });
    expect(onChange).toHaveBeenCalledWith("");
    expect(parentKeyDown).not.toHaveBeenCalled();
  });
});

describe("ModernDropzone", () => {
  it("filters dropped files by accept (ext, wildcard, exact MIME, empty-type fallback) and multiple={false}", () => {
    const onFiles = vi.fn();
    const onReject = vi.fn();
    render(
      <ModernDropzone
        accept=".CSV,image/*,application/pdf"
        multiple={false}
        label="Drop here"
        onFiles={onFiles}
        onReject={onReject}
      />,
    );

    const wrapper = screen.getByRole("button", { name: "Drop here" }).parentElement!;
    const good1 = new File(["a"], "PHOTO.PNG", { type: "" }); // empty type -> image/png via ext
    const good2 = new File(["b"], "report.pdf", { type: "application/pdf" });
    const bad = new File(["c"], "unknown.xyz", { type: "" }); // unknown ext, MIME token

    fireEvent.drop(wrapper, {
      dataTransfer: { types: ["Files"], files: [bad, good1, good2] },
    });

    expect(onFiles).toHaveBeenCalledTimes(1);
    expect(onFiles).toHaveBeenCalledWith([good1]);
    expect(onReject).toHaveBeenCalledTimes(1);
    expect(onReject).toHaveBeenCalledWith([bad, good2]);
  });

  it("never calls onFiles with an empty array when all files are rejected", () => {
    const onFiles = vi.fn();
    const onReject = vi.fn();
    render(
      <ModernDropzone accept="image/png" label="PNG only" onFiles={onFiles} onReject={onReject} />,
    );

    const wrapper = screen.getByRole("button", { name: "PNG only" }).parentElement!;
    const bad = new File(["x"], "doc.unknown", { type: "" });
    fireEvent.drop(wrapper, {
      dataTransfer: { types: ["Files"], files: [bad] },
    });

    expect(onFiles).not.toHaveBeenCalled();
    expect(onReject).toHaveBeenCalledWith([bad]);
  });

  it("always calls preventDefault on drop even when disabled and ignores non-file drags", () => {
    const onFiles = vi.fn();
    const { rerender } = render(<ModernDropzone disabled label="Locked" onFiles={onFiles} />);

    const lockedWrapper = screen.getByRole("button", { name: "Locked" }).parentElement!;
    const dropEvent = createEvent.drop(lockedWrapper, {
      dataTransfer: { types: ["Files"], files: [new File(["a"], "a.png", { type: "image/png" })] },
    });
    fireEvent(lockedWrapper, dropEvent);
    expect(dropEvent.defaultPrevented).toBe(true);
    expect(onFiles).not.toHaveBeenCalled();

    rerender(<ModernDropzone label="Active" onFiles={onFiles} />);
    const activeBtn = screen.getByRole("button", { name: "Active" });
    const activeWrapper = activeBtn.parentElement!;
    fireEvent.dragEnter(activeWrapper, { dataTransfer: { types: ["text/plain"] } });
    expect(activeBtn.className).not.toContain("dragging");
  });
});
