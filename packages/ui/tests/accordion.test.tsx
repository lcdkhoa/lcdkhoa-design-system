import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { createPortal } from "react-dom";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ModernAccordion } from "../src";

afterEach(cleanup);

describe("ModernAccordion", () => {
  it("wires aria-expanded, aria-controls to an existing element, and headingLevel", () => {
    render(
      <ModernAccordion title="Câu hỏi 1" headingLevel={4}>
        <p>Nội dung 1</p>
      </ModernAccordion>,
    );
    const heading = screen.getByRole("heading", { level: 4 });
    const button = screen.getByRole("button", { name: "Câu hỏi 1" });
    expect(heading.contains(button)).toBe(true);
    expect(button.getAttribute("aria-expanded")).toBe("false");
    const controlsId = button.getAttribute("aria-controls");
    expect(controlsId).toBeTruthy();
    const panel = document.getElementById(controlsId!);
    expect(panel).not.toBeNull();
    expect(panel!.hasAttribute("inert")).toBe(true);
    fireEvent.click(button);
    expect(panel!.hasAttribute("inert")).toBe(false);
  });

  it("places actions outside trigger button and clicking actions does not toggle", () => {
    const onOpenChange = vi.fn();
    render(
      <ModernAccordion
        title="Mục"
        onOpenChange={onOpenChange}
        actions={<button type="button">Sửa</button>}
      >
        <p>Chi tiết</p>
      </ModernAccordion>,
    );
    const trigger = screen.getByRole("button", { name: "Mục" });
    const editBtn = screen.getByRole("button", { name: "Sửa" });
    expect(trigger.contains(editBtn)).toBe(false);
    fireEvent.click(editBtn);
    expect(onOpenChange).not.toHaveBeenCalled();
    expect(trigger.getAttribute("aria-expanded")).toBe("false");
  });

  it("respects controlled open prop when parent does not update it", () => {
    const onOpenChange = vi.fn();
    render(
      <ModernAccordion title="Kiểm soát" open={false} onOpenChange={onOpenChange}>
        <p>Nội dung</p>
      </ModernAccordion>,
    );
    const trigger = screen.getByRole("button", { name: "Kiểm soát" });
    fireEvent.click(trigger);
    fireEvent.click(trigger);
    expect(trigger.getAttribute("aria-expanded")).toBe("false");
    expect(onOpenChange).toHaveBeenNthCalledWith(1, true);
    expect(onOpenChange).toHaveBeenNthCalledWith(2, true);
  });

  it("keeps state when keepMounted is true", () => {
    render(
      <ModernAccordion title="Giữ DOM" keepMounted defaultOpen>
        <input aria-label="Ghi chú" />
      </ModernAccordion>,
    );
    const input = screen.getByLabelText("Ghi chú") as HTMLInputElement;
    fireEvent.change(input, { target: { value: "Đã gõ" } });
    const trigger = screen.getByRole("button", { name: "Giữ DOM" });
    fireEvent.click(trigger);
    expect(trigger.getAttribute("aria-expanded")).toBe("false");
    fireEvent.click(trigger);
    expect(trigger.getAttribute("aria-expanded")).toBe("true");
    expect((screen.getByLabelText("Ghi chú") as HTMLInputElement).value).toBe("Đã gõ");
  });

  it("mounts lazily and unmounts on close when keepMounted is false", () => {
    vi.useFakeTimers();
    try {
      let mountCount = 0;
      function HeavyChild() {
        mountCount += 1;
        return <input aria-label="Ô nặng" />;
      }

      render(
        <ModernAccordion title="Lười dựng" keepMounted={false}>
          <HeavyChild />
        </ModernAccordion>,
      );
      expect(mountCount).toBe(0);
      expect(screen.queryByLabelText("Ô nặng")).toBeNull();

      const trigger = screen.getByRole("button", { name: "Lười dựng" });
      fireEvent.click(trigger);
      expect(mountCount).toBeGreaterThan(0);
      expect(screen.getByLabelText("Ô nặng")).toBeTruthy();

      fireEvent.click(trigger);
      // Content stays mounted immediately after closing so the close animation can run.
      expect(screen.getByLabelText("Ô nặng")).toBeTruthy();
      act(() => {
        vi.advanceTimersByTime(300);
      });
      expect(screen.queryByLabelText("Ô nặng")).toBeNull();
    } finally {
      vi.useRealTimers();
    }
  });

  it("keeps content visible and ignores clicks when disabled with defaultOpen", () => {
    const onOpenChange = vi.fn();
    render(
      <ModernAccordion title="Bị khoá" disabled defaultOpen onOpenChange={onOpenChange}>
        <p>Vẫn hiện</p>
      </ModernAccordion>,
    );
    const trigger = screen.getByRole("button", { name: "Bị khoá" }) as HTMLButtonElement;
    expect(trigger.disabled).toBe(true);
    expect(trigger.getAttribute("aria-expanded")).toBe("true");
    fireEvent.click(trigger);
    expect(onOpenChange).not.toHaveBeenCalled();
    expect(trigger.getAttribute("aria-expanded")).toBe("true");
  });

  it("keeps outer accordion open when nested accordion closes", () => {
    function Nested() {
      const [outerOpen, setOuterOpen] = useState(true);
      const [innerOpen, setInnerOpen] = useState(true);
      return (
        <ModernAccordion title="Ngoài" open={outerOpen} onOpenChange={setOuterOpen}>
          <ModernAccordion title="Trong" open={innerOpen} onOpenChange={setInnerOpen}>
            <p>Bên trong</p>
          </ModernAccordion>
        </ModernAccordion>
      );
    }
    render(<Nested />);
    const outerTrigger = screen.getByRole("button", { name: "Ngoài" });
    const innerTrigger = screen.getByRole("button", { name: "Trong" });
    fireEvent.click(innerTrigger);
    expect(innerTrigger.getAttribute("aria-expanded")).toBe("false");
    expect(outerTrigger.getAttribute("aria-expanded")).toBe("true");
  });

  it("does not steal focus from a portaled dialog input when accordion closes", () => {
    function WithPortal() {
      const [open, setOpen] = useState(true);
      return (
        <div>
          <ModernAccordion title="Chứa portal" open={open} onOpenChange={setOpen}>
            {createPortal(
              <div role="dialog" aria-label="Hộp thoại">
                <input aria-label="Ô trong portal" />
              </div>,
              document.body,
            )}
          </ModernAccordion>
          <button type="button" onClick={() => setOpen(false)}>
            Đóng ngoài
          </button>
        </div>
      );
    }

    render(<WithPortal />);
    const portalInput = screen.getByLabelText("Ô trong portal");
    portalInput.focus();
    expect(document.activeElement).toBe(portalInput);

    fireEvent.click(screen.getByRole("button", { name: "Đóng ngoài" }));
    expect(document.activeElement).toBe(portalInput);
  });

  it("does not steal focus back after a focused button inside panel unmounts itself", () => {
    function RemovedFocusDemo() {
      const [openA, setOpenA] = useState(true);
      const [openB, setOpenB] = useState(false);
      const [rowExists, setRowExists] = useState(true);
      return (
        <div>
          <ModernAccordion title="Khối A" open={openA} onOpenChange={setOpenA}>
            {rowExists ? (
              <button type="button" onClick={() => setRowExists(false)}>
                Xoá dòng
              </button>
            ) : (
              <span>Đã xoá</span>
            )}
          </ModernAccordion>
          <ModernAccordion
            title="Khối B"
            open={openB}
            onOpenChange={(next) => {
              setOpenB(next);
              if (next) setOpenA(false);
            }}
          >
            <span>Nội dung B</span>
          </ModernAccordion>
          <input aria-label="Ô ngoài" />
          <button type="button" onClick={() => setOpenA(false)}>
            Đóng A
          </button>
        </div>
      );
    }

    // (a) click B after removing row in A
    const first = render(<RemovedFocusDemo />);
    const deleteBtn1 = screen.getByRole("button", { name: "Xoá dòng" });
    deleteBtn1.focus();
    fireEvent.click(deleteBtn1);
    const triggerB = screen.getByRole("button", { name: "Khối B" });
    triggerB.focus();
    fireEvent.click(triggerB);
    expect(document.activeElement).toBe(triggerB);
    first.unmount();

    // (b) focus external input after removing row in A, app closes A
    render(<RemovedFocusDemo />);
    const deleteBtn2 = screen.getByRole("button", { name: "Xoá dòng" });
    deleteBtn2.focus();
    fireEvent.click(deleteBtn2);
    const outsideInput = screen.getByLabelText("Ô ngoài");
    outsideInput.focus();
    fireEvent.click(screen.getByRole("button", { name: "Đóng A" }));
    expect(document.activeElement).toBe(outsideInput);
  });

  it("returns focus to trigger when focused child unmounts in the same commit as close (both keepMounted values)", () => {
    for (const keepMounted of [true, false]) {
      function SameCommitClose() {
        const [open, setOpen] = useState(true);
        return (
          <ModernAccordion
            title={keepMounted ? "Cùng commit giữ" : "Cùng commit gỡ"}
            open={open}
            onOpenChange={setOpen}
            keepMounted={keepMounted}
          >
            {open ? (
              <button type="button" onClick={() => setOpen(false)}>
                Lưu
              </button>
            ) : null}
          </ModernAccordion>
        );
      }

      const { unmount } = render(<SameCommitClose />);
      const trigger = screen.getByRole("button", {
        name: keepMounted ? "Cùng commit giữ" : "Cùng commit gỡ",
      });
      const saveBtn = screen.getByRole("button", { name: "Lưu" });
      saveBtn.focus();
      expect(document.activeElement).toBe(saveBtn);
      fireEvent.click(saveBtn);
      expect(document.activeElement).toBe(trigger);
      unmount();
    }
  });

  it("does not steal focus from an autoFocus element mounted outside in the same commit", () => {
    for (const position of ["after", "before"] as const) {
      function AutoFocusOutside() {
        const [open, setOpen] = useState(true);
        const input = !open ? <input autoFocus aria-label="Ô mới" /> : null;
        return (
          <div>
            {position === "before" ? input : null}
            <ModernAccordion title="Khối đóng" open={open} onOpenChange={setOpen}>
              {open ? (
                <button type="button" onClick={() => setOpen(false)}>
                  Hoàn tất
                </button>
              ) : null}
            </ModernAccordion>
            {position === "after" ? input : null}
          </div>
        );
      }

      const { unmount } = render(<AutoFocusOutside />);
      const doneBtn = screen.getByRole("button", { name: "Hoàn tất" });
      doneBtn.focus();
      fireEvent.click(doneBtn);
      const newInput = screen.getByLabelText("Ô mới");
      expect(document.activeElement).toBe(newInput);
      unmount();
    }
  });

  it("keeps focus on document.body when closing an open accordion whose focus was already on body", () => {
    function CloseFromBody() {
      const [open, setOpen] = useState(true);
      const [rowExists, setRowExists] = useState(true);
      return (
        <div>
          <ModernAccordion title="Khối mở" open={open} onOpenChange={setOpen}>
            {rowExists ? (
              <button type="button" onClick={() => setRowExists(false)}>
                Xoá nút
              </button>
            ) : null}
          </ModernAccordion>
          <button type="button" onClick={() => setOpen(false)}>
            Đóng ngoài
          </button>
        </div>
      );
    }

    render(<CloseFromBody />);
    const deleteBtn = screen.getByRole("button", { name: "Xoá nút" });
    deleteBtn.focus();
    fireEvent.click(deleteBtn);
    expect(document.activeElement).toBe(document.body);

    fireEvent.click(screen.getByRole("button", { name: "Đóng ngoài" }));
    expect(document.activeElement).toBe(document.body);
  });
});
