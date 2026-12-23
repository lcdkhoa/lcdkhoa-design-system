import { cleanup, createEvent, fireEvent, render, screen } from "@testing-library/react";
import type { MouseEvent } from "react";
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

  it("clears and stops propagation on Escape when not composing, and respects disabled/readOnly/autoComplete", () => {
    const onChange = vi.fn();
    const parentKeyDown = vi.fn();
    const { rerender } = render(
      <div onKeyDown={parentKeyDown}>
        <ModernSearchBar
          value="math"
          onChange={onChange}
          aria-label="Search courses"
          autoComplete="on"
        />
      </div>,
    );

    const input = screen.getByRole("searchbox", { name: "Search courses" }) as HTMLInputElement;
    expect(input.getAttribute("autocomplete")).toBe("on");
    fireEvent.keyDown(input, { key: "Escape", isComposing: true });
    expect(onChange).not.toHaveBeenCalled();

    parentKeyDown.mockClear();
    const escEv = createEvent.keyDown(input, { key: "Escape" });
    fireEvent(input, escEv);
    expect(escEv.defaultPrevented).toBe(true);
    expect(onChange).toHaveBeenCalledWith("");
    expect(parentKeyDown).not.toHaveBeenCalled();

    onChange.mockClear();
    rerender(
      <ModernSearchBar value="math" onChange={onChange} aria-label="Search courses" disabled />,
    );
    expect(screen.queryByRole("button", { name: "Xoá nội dung tìm kiếm" })).toBeNull();
    fireEvent.keyDown(screen.getByRole("searchbox", { name: "Search courses" }), { key: "Escape" });
    expect(onChange).not.toHaveBeenCalled();

    rerender(
      <ModernSearchBar value="math" onChange={onChange} aria-label="Search courses" readOnly />,
    );
    expect(screen.queryByRole("button", { name: "Xoá nội dung tìm kiếm" })).toBeNull();
    fireEvent.keyDown(screen.getByRole("searchbox", { name: "Search courses" }), { key: "Escape" });
    expect(onChange).not.toHaveBeenCalled();
  });

  it("skips bars inside display:none, inert, or aria-hidden parents for / shortcut", () => {
    render(
      <div>
        <div style={{ display: "none" }}>
          <ModernSearchBar value="" onChange={() => {}} aria-label="Hidden bar" />
        </div>
        <div aria-hidden="true">
          <ModernSearchBar value="" onChange={() => {}} aria-label="Aria hidden bar" />
        </div>
        <ModernSearchBar value="" onChange={() => {}} aria-label="Visible bar" />
      </div>,
    );

    const visible = screen.getByRole("searchbox", { name: "Visible bar" });
    document.body.focus();
    fireEvent.keyDown(document.body, { key: "/" });
    expect(document.activeElement).toBe(visible);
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
    const winCsv = new File(["d"], "data.csv", { type: "application/vnd.ms-excel" });
    const emptyDocx = new File(["e"], "notes.docx", { type: "" });

    fireEvent.drop(wrapper, {
      dataTransfer: { types: ["Files"], files: [bad, good1, good2] },
    });

    expect(onFiles).toHaveBeenCalledTimes(1);
    expect(onFiles).toHaveBeenCalledWith([good1]);
    expect(onReject).toHaveBeenCalledTimes(1);
    expect(onReject).toHaveBeenCalledWith([bad, good2]);

    onFiles.mockClear();
    onReject.mockClear();
    fireEvent.drop(wrapper, {
      dataTransfer: { types: ["Files"], files: [winCsv] },
    });
    expect(onFiles).toHaveBeenCalledWith([winCsv]);

    onFiles.mockClear();
    render(
      <ModernDropzone
        accept="application/vnd.openxmlformats-officedocument.wordprocessingml.document"
        aria-label="Upload docx"
        onFiles={onFiles}
      />,
    );
    const docxWrapper = screen.getByRole("button", { name: "Upload docx" }).parentElement!;
    fireEvent.drop(docxWrapper, {
      dataTransfer: { types: ["Files"], files: [emptyDocx] },
    });
    expect(onFiles).toHaveBeenCalledWith([emptyDocx]);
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

  it("keeps focusable button with aria-disabled when busy, forwards native attrs/onClick, and rejects drops inside <fieldset disabled>", () => {
    const onFiles = vi.fn();
    const onClick = vi.fn((e: MouseEvent<HTMLButtonElement>) => e.preventDefault());
    const { rerender } = render(
      <ModernDropzone
        busy
        aria-label="Busy zone"
        data-testid="dz-btn"
        onClick={onClick}
        onFiles={onFiles}
      />,
    );

    const btn = screen.getByTestId("dz-btn") as HTMLButtonElement;
    expect(btn.disabled).toBe(false);
    expect(btn.getAttribute("aria-disabled")).toBe("true");
    expect(btn.getAttribute("aria-busy")).toBe("true");
    fireEvent.click(btn);
    expect(onClick).toHaveBeenCalledTimes(1);

    rerender(
      <fieldset disabled>
        <ModernDropzone aria-label="Fieldset zone" onFiles={onFiles} />
      </fieldset>,
    );
    const fsWrapper = screen.getByRole("button", { name: "Fieldset zone" }).parentElement!;
    fireEvent.drop(fsWrapper, {
      dataTransfer: { types: ["Files"], files: [new File(["a"], "a.png", { type: "image/png" })] },
    });
    expect(onFiles).not.toHaveBeenCalled();
  });

  it("shows drag state for file drags, ignores text drags, resets on leave, and forwards hidden input files", () => {
    const onFiles = vi.fn();
    const { container } = render(<ModernDropzone label="Tải tệp" onFiles={onFiles} />);
    const button = screen.getByRole("button", { name: "Tải tệp" });
    const wrapper = button.parentElement!;
    const input = container.querySelector('input[type="file"]') as HTMLInputElement;
    const inputClick = vi.spyOn(input, "click");
    const file = new File(["hello"], "notes.txt", { type: "text/plain" });

    fireEvent.dragEnter(wrapper, { dataTransfer: { types: ["text/plain"] } });
    expect(button.className).not.toContain("dragging");

    fireEvent.dragEnter(wrapper, { dataTransfer: { types: ["Files"] } });
    expect(button.className).toContain("dragging");

    // Moving to a child fires dragEnter on the child before dragLeave on the wrapper.
    fireEvent.dragEnter(button, { dataTransfer: { types: ["Files"] } });
    const leaveChild = createEvent.dragLeave(wrapper);
    Object.defineProperty(leaveChild, "relatedTarget", { value: button });
    fireEvent(wrapper, leaveChild);
    expect(button.className).toContain("dragging");

    fireEvent.dragLeave(wrapper, { relatedTarget: null });
    expect(button.className).not.toContain("dragging");

    fireEvent.dragOver(wrapper, { dataTransfer: { types: ["Files"] } });
    expect(button.className).toContain("dragging");

    fireEvent.drop(wrapper, { dataTransfer: { types: ["Files"], files: [file] } });
    expect(button.className).not.toContain("dragging");
    expect(onFiles).toHaveBeenCalledWith([file]);

    onFiles.mockClear();
    fireEvent.click(button);
    expect(inputClick).toHaveBeenCalledTimes(1);
    fireEvent.change(input, { target: { files: [file] } });
    expect(onFiles).toHaveBeenCalledWith([file]);
  });
});
