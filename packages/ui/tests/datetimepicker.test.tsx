import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ModernDateTimePicker } from "../src/components/ModernDateTimePicker";
import { DEFAULT_DATETIME_PICKER_MESSAGES } from "../src/components/ModernDateTimePicker/messages";
import { RangeEndpoints } from "../src/components/ModernDateTimePicker/RangeEndpoints";
import { YearGrid } from "../src/components/ModernDateTimePicker/YearGrid";
import { ModernUIProvider } from "../src/provider/ModernUIProvider";

// Fixed reference date so every test is deterministic across dates and time zones.
const REF = new Date(2026, 5, 15, 14, 30, 0, 0);

beforeEach(() => {
  vi.useFakeTimers({ shouldAdvanceTime: true });
  vi.setSystemTime(REF);
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.restoreAllMocks();
});

function getDayCell(dateStr: string): HTMLButtonElement {
  const el = document.querySelector<HTMLButtonElement>(
    `button[data-day="${dateStr}"]:not([data-dim="true"])`,
  );
  if (!el) throw new Error(`day cell ${dateStr} not found`);
  return el;
}

describe("ModernDateTimePicker", () => {
  it("opens datetime dialog, keeps focus in grid, and commits day preserving time", async () => {
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    const onChange = vi.fn();
    render(
      <ModernUIProvider locale="en">
        <ModernDateTimePicker
          mode="datetime"
          label="Due date"
          value={REF}
          onChange={onChange}
          presets={false}
        />
      </ModernUIProvider>,
    );

    const trigger = screen.getByRole("button", { name: /Due date.*15\/06\/2026 14:30/i });
    await user.click(trigger);
    expect(await screen.findByRole("dialog")).toBeTruthy();
    expect(onChange).not.toHaveBeenCalled();

    // Clicking a day preserves existing time (14:30).
    await user.click(getDayCell("2026-06-25"));
    const committed = onChange.mock.calls.at(-1)?.[0] as Date;
    expect(committed.getDate()).toBe(25);
    expect(committed.getHours()).toBe(14);
    expect(committed.getMinutes()).toBe(30);
  });

  it("sets midnight in date mode with no prior value and clamps datetime to limits", async () => {
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    const onDate = vi.fn();
    const { unmount } = render(
      <ModernUIProvider locale="en">
        <ModernDateTimePicker
          mode="date"
          label="Start"
          minDateTime={new Date(2026, 5, 10, 15, 0)}
          onChange={onDate}
          presets={false}
        />
      </ModernUIProvider>,
    );

    await user.click(screen.getByRole("button", { name: /Start/i }));
    const day10 = getDayCell("2026-06-10");
    expect(day10.disabled).toBe(false);
    expect(getDayCell("2026-06-09").disabled).toBe(true);
    await user.click(day10);
    const d = onDate.mock.calls.at(-1)?.[0] as Date;
    expect(d.getDate()).toBe(10);
    expect(d.getHours()).toBe(0);
    expect(d.getMinutes()).toBe(0);
    unmount();

    const onDt = vi.fn();
    render(
      <ModernUIProvider locale="en">
        <ModernDateTimePicker
          mode="datetime"
          label="Deadline"
          value={new Date(2026, 5, 15, 9, 0)}
          minDateTime={new Date(2026, 5, 10, 14, 0)}
          onChange={onDt}
          presets={false}
        />
      </ModernUIProvider>,
    );
    await user.click(screen.getByRole("button", { name: /Deadline/i }));
    await user.click(getDayCell("2026-06-10"));
    const clamped = onDt.mock.calls.at(-1)?.[0] as Date;
    expect(clamped.getDate()).toBe(10);
    expect(clamped.getHours()).toBe(14);
    expect(clamped.getMinutes()).toBe(0);
  });

  it("supports range mode with single tab stop across dual months, start/end swap, and clear", async () => {
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    const onChange = vi.fn();
    render(
      <ModernUIProvider locale="en">
        <ModernDateTimePicker
          mode="range"
          label="Period"
          value={[new Date(2026, 5, 10), new Date(2026, 5, 20)]}
          onChange={onChange}
        />
      </ModernUIProvider>,
    );

    await user.click(screen.getByRole("button", { name: /Period/i }));
    const dialog = await screen.findByRole("dialog");

    // Only one tab stop across BOTH month grids.
    const tabStops = Array.from(
      dialog.querySelectorAll<HTMLButtonElement>('button[data-day][tabindex="0"]'),
    );
    expect(tabStops).toHaveLength(1);
    expect(tabStops[0]!.getAttribute("data-dim")).toBeNull();

    // Start, end and in-range are readable via aria-label.
    expect(getDayCell("2026-06-10").getAttribute("aria-label")).toContain("range start");
    expect(getDayCell("2026-06-20").getAttribute("aria-label")).toContain("range end");
    expect(getDayCell("2026-06-15").getAttribute("aria-label")).toContain("in range");

    // Picking a start past end clears end.
    await user.click(getDayCell("2026-06-25"));
    expect(onChange).toHaveBeenLastCalledWith([new Date(2026, 5, 25, 0, 0, 0, 0), null]);

    // Clear resets range to [null, null].
    await user.click(screen.getByRole("button", { name: "Clear" }));
    expect(onChange).toHaveBeenLastCalledWith([null, null]);
  });

  it("supports keyboard navigation in day grid including arrows, Home/End, PageUp/Down, and Shift+PageUp", async () => {
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    render(
      <ModernUIProvider locale="en">
        <ModernDateTimePicker mode="date" label="Date" value={REF} presets={false} />
      </ModernUIProvider>,
    );

    await user.click(screen.getByRole("button", { name: /Date/i }));
    const day15 = getDayCell("2026-06-15");
    day15.focus();

    await user.keyboard("{ArrowRight}");
    expect(document.activeElement).toBe(getDayCell("2026-06-16"));

    await user.keyboard("{Home}");
    expect(document.activeElement).toBe(getDayCell("2026-06-15"));

    await user.keyboard("{End}");
    expect(document.activeElement).toBe(getDayCell("2026-06-21"));

    await user.keyboard("{PageDown}");
    await waitFor(() => {
      expect(document.activeElement?.getAttribute("data-day")).toBe("2026-07-21");
    });

    await user.keyboard("{Shift>}{PageUp}{/Shift}");
    await waitFor(() => {
      expect(document.activeElement?.getAttribute("data-day")).toBe("2025-07-21");
    });
  });

  it("time mode: spinbutton keyboard, distinct arrow names, Cancel restores snapshot, Save/Escape keep value", async () => {
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    const onChange = vi.fn();
    const initial = new Date(2026, 5, 15, 9, 10);
    render(
      <ModernUIProvider locale="en">
        <ModernDateTimePicker mode="time" label="Time" defaultValue={initial} onChange={onChange} />
      </ModernUIProvider>,
    );

    const trigger = screen.getByRole("button", { name: /Time.*09:10/i });
    await user.click(trigger);

    const hourSpin = screen.getByRole("spinbutton", { name: "Hour" });
    const minSpin = screen.getByRole("spinbutton", { name: "Minute" });
    expect(screen.getByRole("button", { name: "Increase Hour" }).tabIndex).toBe(-1);
    expect(screen.getByRole("button", { name: "Decrease Hour" }).tabIndex).toBe(-1);

    hourSpin.focus();
    // WAI-ARIA spinbutton: ArrowUp/PageUp increase, ArrowDown/PageDown decrease.
    await user.keyboard("{ArrowUp}");
    expect((onChange.mock.calls.at(-1)?.[0] as Date).getHours()).toBe(10);
    await user.keyboard("{ArrowDown}");
    expect((onChange.mock.calls.at(-1)?.[0] as Date).getHours()).toBe(9);

    minSpin.focus();
    await user.keyboard("{PageUp}");
    expect((onChange.mock.calls.at(-1)?.[0] as Date).getMinutes()).toBe(20);
    await user.keyboard("{PageDown}");
    expect((onChange.mock.calls.at(-1)?.[0] as Date).getMinutes()).toBe(10);

    // Cancel restores pre-open snapshot.
    await user.click(screen.getByRole("button", { name: "Cancel" }));
    const restored = onChange.mock.calls.at(-1)?.[0] as Date;
    expect(restored.getHours()).toBe(9);
    expect(restored.getMinutes()).toBe(10);
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    expect(document.activeElement).toBe(trigger);

    // Reopen and press Escape: keeps changed value and returns focus.
    await user.click(trigger);
    await user.click(screen.getByRole("button", { name: "Increase Hour" }));
    onChange.mockClear();
    await user.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    expect(onChange).not.toHaveBeenCalled();
    expect(document.activeElement).toBe(trigger);
  });

  it("flushes pending wheel scroll commit when closing popover before pause ends", async () => {
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    const onChange = vi.fn();
    render(
      <ModernUIProvider locale="en">
        <ModernDateTimePicker
          mode="time"
          label="Time"
          value={new Date(2026, 5, 15, 9, 0)}
          onChange={onChange}
        />
      </ModernUIProvider>,
    );

    await user.click(screen.getByRole("button", { name: /Time/i }));
    const minSpin = screen.getByRole("spinbutton", { name: "Minute" });
    // Flush initial programmatic scroll microtask.
    await act(async () => {
      await Promise.resolve();
    });
    onChange.mockClear();

    let st = 44 * 5;
    Object.defineProperty(minSpin, "scrollTop", {
      configurable: true,
      get: () => st,
      set: (v: number) => {
        st = v;
      },
    });
    fireEvent.scroll(minSpin);
    // Close immediately before the 110ms settle timer finishes.
    await user.click(screen.getByRole("button", { name: "Save" }));
    expect(onChange).toHaveBeenCalled();
  });

  it("handles month/year views with Vietnamese Năm trước/Năm sau, year input, and disabled arrow focus shift", async () => {
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    render(
      <ModernUIProvider locale="vi">
        <ModernDateTimePicker
          mode="date"
          label="Ngày sinh"
          value={new Date(2026, 11, 19)}
          minDateTime={new Date(2025, 0, 1)}
          presets={false}
        />
      </ModernUIProvider>,
    );

    await user.click(screen.getByRole("button", { name: /Ngày sinh/i }));
    await user.click(await screen.findByRole("button", { name: "Tháng 12" }));

    const prevYear = screen.getByRole("button", { name: "Năm trước" });
    const nextYear = screen.getByRole("button", { name: "Năm sau" });
    await user.click(prevYear);
    expect(prevYear.matches(":disabled")).toBe(true);
    expect(document.activeElement).toBe(nextYear);

    await user.click(screen.getByRole("button", { name: "2025" }));
    const yearInput = screen.getByRole("textbox", { name: "Gõ năm" });
    expect(document.activeElement).toBe(yearInput);
    await user.clear(yearInput);
    await user.type(yearInput, "2026");
    expect(screen.getByRole("gridcell", { name: "Tháng 12" })).toBeTruthy();
  });

  it("handles rangePresets in date mode (calls onRangePreset, not onChange) and hides time-based default presets", async () => {
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    const onRangePreset = vi.fn();
    const onChange = vi.fn();
    const range: [Date, Date] = [new Date(2026, 5, 8), new Date(2026, 5, 15)];

    const { unmount } = render(
      <ModernUIProvider locale="en">
        <ModernDateTimePicker mode="date" label="Default presets" onChange={onChange} />
      </ModernUIProvider>,
    );
    await user.click(screen.getByRole("button", { name: /Default presets/i }));
    expect(screen.queryByRole("button", { name: "Now" })).toBeNull();
    expect(screen.queryByRole("button", { name: "Today 23:59" })).toBeNull();
    expect(screen.queryByRole("button", { name: "Tomorrow 9:00" })).toBeNull();
    expect(screen.getByRole("button", { name: "+3 days" })).toBeTruthy();
    unmount();

    render(
      <ModernUIProvider locale="en">
        <ModernDateTimePicker
          mode="date"
          label="Range presets"
          rangePresets={[{ label: "Last 7 days", getRange: () => range }]}
          onRangePreset={onRangePreset}
          onChange={onChange}
        />
      </ModernUIProvider>,
    );
    await user.click(screen.getByRole("button", { name: /Range presets/i }));
    await user.click(screen.getByRole("button", { name: "Last 7 days" }));
    expect(onRangePreset).toHaveBeenCalledWith(range);
    expect(onChange).not.toHaveBeenCalled();
  });

  it("supports uncontrolled native form submit, reset, range dual hidden inputs, and ValidationProxy required", async () => {
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    let submitted: Array<[string, FormDataEntryValue]> = [];
    const { container } = render(
      <ModernUIProvider locale="en">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            submitted = Array.from(new FormData(e.currentTarget).entries());
          }}
        >
          <ModernDateTimePicker
            name="due"
            mode="date"
            label="Due"
            defaultValue={REF}
            required
            presets={false}
          />
          <ModernDateTimePicker
            name="span"
            mode="range"
            label="Span"
            defaultValue={[new Date(2026, 5, 1), new Date(2026, 5, 10)]}
          />
          <button type="submit">Send</button>
        </form>
      </ModernUIProvider>,
    );

    // Range renders two hidden inputs with the same name.
    const spanInputs = container.querySelectorAll<HTMLInputElement>(
      'input[type="hidden"][name="span"]',
    );
    expect(spanInputs).toHaveLength(2);
    expect(spanInputs[0]!.value).toBe("2026-06-01");
    expect(spanInputs[1]!.value).toBe("2026-06-10");

    await user.click(screen.getByRole("button", { name: "Send" }));
    expect(submitted).toEqual([
      ["due", "2026-06-15"],
      ["span", "2026-06-01"],
      ["span", "2026-06-10"],
    ]);

    // Change due date and reset form -> restores defaultValue.
    await user.click(screen.getByRole("button", { name: /Due/i }));
    await user.click(getDayCell("2026-06-22"));
    expect(
      (container.querySelector('input[type="hidden"][name="due"]') as HTMLInputElement).value,
    ).toBe("2026-06-22");
    act(() => {
      container.querySelector("form")!.reset();
    });
    expect(
      (container.querySelector('input[type="hidden"][name="due"]') as HTMLInputElement).value,
    ).toBe("2026-06-15");
  });

  it("merges nested ModernUIProvider messages.dateTimePicker overrides", async () => {
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    render(
      <ModernUIProvider locale="en" messages={{ dateTimePicker: { done: "Apply now" } }}>
        <ModernUIProvider messages={{ dateTimePicker: { clear: "Reset date" } }}>
          <ModernDateTimePicker mode="date" label="Nested" presets={false} />
        </ModernUIProvider>
      </ModernUIProvider>,
    );

    await user.click(screen.getByRole("button", { name: /Nested/i }));
    expect(await screen.findByRole("button", { name: "Apply now" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Reset date" })).toBeTruthy();
  });

  it("does not leak parent dateTimePicker message overrides when nested provider changes locale", async () => {
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    render(
      <ModernUIProvider locale="vi" messages={{ dateTimePicker: { done: "Xong rồi" } }}>
        <ModernUIProvider locale="en" messages={{ dateTimePicker: { clear: "Reset date" } }}>
          <ModernDateTimePicker mode="date" label="Child" presets={false} />
        </ModernUIProvider>
      </ModernUIProvider>,
    );

    await user.click(screen.getByRole("button", { name: /Child/i }));
    expect(await screen.findByRole("button", { name: "Done" })).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Xong rồi" })).toBeNull();
    expect(screen.getByRole("button", { name: "Reset date" })).toBeTruthy();
  });

  it("rejects mismatched mode and value combinations at type level", () => {
    const check = (
      <>
        {/* @ts-expect-error range value is invalid without mode="range" */}
        <ModernDateTimePicker mode="date" value={[REF, null]} />
        {/* @ts-expect-error single Date value is invalid with mode="range" */}
        <ModernDateTimePicker mode="range" value={REF} />
      </>
    );
    expect(check).toBeTruthy();
  });

  it("range dual-month keyboard crosses into second month and back with one tab stop", async () => {
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    render(
      <ModernUIProvider locale="en">
        <ModernDateTimePicker
          mode="range"
          label="Span"
          value={[new Date(2026, 11, 20), new Date(2027, 0, 5)]}
        />
      </ModernUIProvider>,
    );

    await user.click(screen.getByRole("button", { name: /Span/i }));
    const dialog = await screen.findByRole("dialog");

    const expectSingleTabStopOn = (dateStr: string) => {
      const stops = Array.from(
        dialog.querySelectorAll<HTMLButtonElement>('button[data-day][tabindex="0"]'),
      );
      expect(stops).toHaveLength(1);
      expect(stops[0]!.getAttribute("data-day")).toBe(dateStr);
      expect(stops[0]!.getAttribute("data-dim")).toBeNull();
      expect(document.activeElement).toBe(stops[0]);
    };

    getDayCell("2026-12-20").focus();
    await user.keyboard("{ArrowDown}");
    expectSingleTabStopOn("2026-12-27");

    await user.keyboard("{ArrowDown}");
    await waitFor(() => expectSingleTabStopOn("2027-01-03"));

    await user.keyboard("{ArrowDown}");
    expectSingleTabStopOn("2027-01-10");

    await user.keyboard("{ArrowDown}{ArrowDown}{ArrowDown}{ArrowDown}");
    await waitFor(() => expectSingleTabStopOn("2027-02-07"));

    // Navigate back into December.
    await user.keyboard("{ArrowUp}{ArrowUp}{ArrowUp}{ArrowUp}{ArrowUp}{ArrowUp}");
    await waitFor(() => expectSingleTabStopOn("2026-12-27"));
  });

  it("opens on clamped month when value is missing/outside limits and falls back to header when no enabled cell", async () => {
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    render(
      <ModernUIProvider locale="en">
        <ModernDateTimePicker
          mode="date"
          label="Old date"
          maxDateTime={new Date(2010, 11, 31)}
          presets={false}
        />
      </ModernUIProvider>,
    );

    await user.click(screen.getByRole("button", { name: /Old date/i }));
    const dialog = await screen.findByRole("dialog");
    expect(dialog.contains(document.activeElement)).toBe(true);
    expect(screen.getByRole("grid", { name: "December 2010" })).toBeTruthy();
  });

  it("keeps exactly one enabled tabindex=0 gridcell in range mode after nav arrow clicks", async () => {
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    render(
      <ModernUIProvider locale="vi">
        <ModernDateTimePicker
          mode="range"
          label="Khoảng"
          value={[new Date(2026, 11, 20), new Date(2027, 0, 5)]}
        />
      </ModernUIProvider>,
    );

    await user.click(screen.getByRole("button", { name: /Khoảng/i }));
    const dialog = await screen.findByRole("dialog");

    const checkTabStop = () => {
      const stops = dialog.querySelectorAll<HTMLButtonElement>(
        '[role="gridcell"][tabindex="0"]:not(:disabled)',
      );
      expect(stops).toHaveLength(1);
    };

    checkTabStop();
    await user.click(screen.getByRole("button", { name: "Tháng tiếp theo" }));
    checkTabStop();
    await user.click(screen.getByRole("button", { name: "Năm sau" }));
    checkTabStop();
    await user.click(screen.getByRole("button", { name: "Tháng trước" }));
    checkTabStop();
    await user.click(screen.getByRole("button", { name: "Tháng trước" }));
    checkTabStop();
  });

  it("re-aligns time wheel scrollTop after clamped scroll commit", async () => {
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    const onChange = vi.fn();
    render(
      <ModernUIProvider locale="en">
        <ModernDateTimePicker
          mode="time"
          label="Clamped"
          value={new Date(2026, 5, 15, 10, 0)}
          minDateTime={new Date(2026, 5, 15, 10, 0)}
          onChange={onChange}
        />
      </ModernUIProvider>,
    );

    await user.click(screen.getByRole("button", { name: /Clamped/i }));
    const hourSpin = screen.getByRole("spinbutton", { name: "Hour" });
    await act(async () => {
      await Promise.resolve();
    });

    // Hour 10 = index 9 -> midStart (24) + 9 - 2 = 31 rows * 44px = 1364.
    let st = 44 * (24 + 7 - 2); // scroll to 08
    Object.defineProperty(hourSpin, "scrollTop", {
      configurable: true,
      get: () => st,
      set: (v: number) => {
        st = v;
      },
    });
    fireEvent.scroll(hourSpin);
    await act(async () => {
      vi.advanceTimersByTime(150);
    });
    expect(st).toBe(44 * (24 + 9 - 2));
  });

  it("wraps month and year gridcells inside role=row and clamps PageUp/PageDown to limits", async () => {
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    render(
      <ModernUIProvider locale="vi">
        <ModernDateTimePicker
          mode="date"
          label="Giới hạn"
          value={new Date(2026, 5, 15)}
          minDateTime={new Date(2026, 0, 1)}
          maxDateTime={new Date(2026, 11, 31)}
          presets={false}
        />
      </ModernUIProvider>,
    );

    await user.click(screen.getByRole("button", { name: /Giới hạn/i }));
    await user.click(await screen.findByRole("button", { name: "Tháng 6" }));

    const monthGrid = screen.getByRole("grid", { name: "2026" });
    const monthRows = monthGrid.querySelectorAll('[role="row"]');
    expect(monthRows).toHaveLength(4);
    expect(monthGrid.querySelectorAll('[role="row"] > [role="gridcell"]')).toHaveLength(12);

    // PageUp/PageDown stay clamped to 2026.
    await user.keyboard("{PageUp}");
    expect(screen.getByRole("grid", { name: "2026" })).toBeTruthy();
    await user.keyboard("{PageDown}");
    expect(screen.getByRole("grid", { name: "2026" })).toBeTruthy();
  });

  it("combines caller aria-label with value on trigger and names dialog with caller label", async () => {
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    render(
      <ModernUIProvider locale="en">
        <ModernDateTimePicker
          mode="date"
          aria-label="Start date"
          value={new Date(2026, 5, 15)}
          presets={false}
        />
      </ModernUIProvider>,
    );

    const trigger = screen.getByRole("button", { name: "Start date 15/06/2026" });
    await user.click(trigger);
    const dialog = await screen.findByRole("dialog", { name: "Start date" });
    expect(dialog).toBeTruthy();
  });

  it("requires both ends in range mode for native form validation", () => {
    const { container, rerender } = render(
      <ModernUIProvider locale="en">
        <form>
          <ModernDateTimePicker
            name="span"
            mode="range"
            label="Span"
            required
            value={[new Date(2026, 5, 1), null]}
          />
        </form>
      </ModernUIProvider>,
    );

    const proxy = container.querySelector(
      'input[data-validation-proxy="true"]',
    ) as HTMLInputElement;
    expect(proxy.checkValidity()).toBe(false);

    rerender(
      <ModernUIProvider locale="en">
        <form>
          <ModernDateTimePicker
            name="span"
            mode="range"
            label="Span"
            required
            value={[new Date(2026, 5, 1), new Date(2026, 5, 10)]}
          />
        </form>
      </ModernUIProvider>,
    );
    expect(proxy.checkValidity()).toBe(true);
  });

  it("commits two wheels settling in the same frame in one onChange without losing either", async () => {
    const onChange = vi.fn();
    render(
      <ModernUIProvider locale="en">
        <ModernDateTimePicker
          mode="time"
          label="Dual settle"
          value={new Date(2026, 5, 15, 14, 42)}
          onChange={onChange}
        />
      </ModernUIProvider>,
    );

    fireEvent.click(screen.getByRole("button", { name: /Dual settle/i }));
    const hourSpin = screen.getByRole("spinbutton", { name: "Hour" });
    const minSpin = screen.getByRole("spinbutton", { name: "Minute" });
    await act(async () => {
      vi.advanceTimersByTime(10);
      await Promise.resolve();
    });
    onChange.mockClear();

    Object.defineProperty(hourSpin, "scrollTop", {
      configurable: true,
      get: () => 44 * (24 + 3 - 2), // 04 PM = 16
      set: () => {},
    });
    Object.defineProperty(minSpin, "scrollTop", {
      configurable: true,
      get: () => 44 * (120 + 47 - 2), // 47
      set: () => {},
    });
    fireEvent.scroll(hourSpin);
    fireEvent.scroll(minSpin);
    await act(async () => {
      vi.advanceTimersByTime(150);
    });

    expect(onChange).toHaveBeenCalledTimes(1);
    const result = onChange.mock.calls[0]![0] as Date;
    expect(result.getHours()).toBe(16);
    expect(result.getMinutes()).toBe(47);
  });

  it("prevents Enter in year input from submitting an ancestor form", async () => {
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    const onSubmit = vi.fn((e: React.FormEvent) => e.preventDefault());
    const { container } = render(
      <ModernUIProvider locale="vi">
        <form onSubmit={onSubmit}>
          <ModernDateTimePicker
            mode="date"
            label="Ngày"
            value={new Date(2026, 5, 15)}
            presets={false}
          />
        </form>
      </ModernUIProvider>,
    );

    await user.click(screen.getByRole("button", { name: /Ngày/i }));
    await user.click(await screen.findByRole("button", { name: "2026" }));
    const yearInput = screen.getByRole("textbox", { name: "Gõ năm" });
    expect(yearInput).toBeTruthy();
    await user.keyboard("{Enter}");
    expect(onSubmit).not.toHaveBeenCalled();
    expect(container.querySelector("form")).toBeTruthy();
  });

  it("closes popover without calling onChange when disabled becomes true while open", async () => {
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    const onChange = vi.fn();
    const { rerender } = render(
      <ModernUIProvider locale="en">
        <ModernDateTimePicker mode="date" label="Lockable" onChange={onChange} presets={false} />
      </ModernUIProvider>,
    );

    await user.click(screen.getByRole("button", { name: /Lockable/i }));
    expect(await screen.findByRole("dialog")).toBeTruthy();
    rerender(
      <ModernUIProvider locale="en">
        <ModernDateTimePicker
          mode="date"
          label="Lockable"
          disabled
          onChange={onChange}
          presets={false}
        />
      </ModernUIProvider>,
    );
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    expect(onChange).not.toHaveBeenCalled();
  });

  it("handles PageUp/PageDown in month and year grids and keeps focus on new page", async () => {
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    render(
      <ModernUIProvider locale="vi">
        <ModernDateTimePicker
          mode="date"
          label="Ngày"
          value={new Date(2026, 5, 15)}
          presets={false}
        />
      </ModernUIProvider>,
    );

    await user.click(screen.getByRole("button", { name: /Ngày/i }));
    await user.click(await screen.findByRole("button", { name: "Tháng 6" }));

    const monthGrid = screen.getByRole("grid", { name: "2026" });
    expect(monthGrid).toBeTruthy();
    await user.keyboard("{PageDown}");
    await waitFor(() => {
      expect(screen.getByRole("grid", { name: "2027" })).toBeTruthy();
      expect(document.activeElement?.getAttribute("role")).toBe("gridcell");
    });

    await user.click(screen.getByRole("button", { name: "2027" }));
    expect(screen.getByRole("grid", { name: "2020 – 2039" })).toBeTruthy();
    const cell2037 = screen.getByRole("gridcell", { name: "2037" });
    cell2037.focus();
    await user.keyboard("{PageUp}");
    await waitFor(() => {
      expect(screen.getByRole("grid", { name: "2000 – 2019" })).toBeTruthy();
      expect(document.activeElement).toBe(screen.getByRole("gridcell", { name: "2017" }));
    });
  });

  it("puts aria-selected on role=gridcell, names all grids and columnheaders, and labels range endpoints with aria-pressed", async () => {
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    render(
      <ModernUIProvider locale="vi">
        <ModernDateTimePicker
          mode="range"
          label="Khoảng"
          value={[new Date(2026, 11, 20), new Date(2027, 0, 5)]}
        />
      </ModernUIProvider>,
    );

    await user.click(screen.getByRole("button", { name: /Khoảng/i }));
    const grids = screen.getAllByRole("grid");
    expect(grids).toHaveLength(2);
    expect(grids[0]!.getAttribute("aria-label")).toMatch(/2026/);
    expect(grids[1]!.getAttribute("aria-label")).toMatch(/2027/);

    // No button inside a separate gridcell with aria-selected: gridcell itself is the button.
    const day20 = getDayCell("2026-12-20");
    expect(day20.getAttribute("role")).toBe("gridcell");
    expect(day20.getAttribute("aria-selected")).toBe("true");

    // Column headers expose full weekday name as non-aria-hidden text.
    const headers = screen.getAllByRole("columnheader");
    expect(headers[0]!.textContent?.length).toBeGreaterThan(2);

    // Range endpoint buttons carry start/end labels and aria-pressed.
    const startBtn = screen.getByRole("button", { name: "Khởi đầu, 20/12/2026" });
    const endBtn = screen.getByRole("button", { name: "Kết thúc, 05/01/2027" });
    expect(startBtn.getAttribute("aria-pressed")).toBe("true");
    expect(endBtn.getAttribute("aria-pressed")).toBe("false");
  });

  it("commits pending hour and minute wheel scrolls in a single onChange when closing", async () => {
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    const onChange = vi.fn();
    render(
      <ModernUIProvider locale="en">
        <ModernDateTimePicker
          mode="time"
          label="Time"
          value={new Date(2026, 5, 15, 9, 0)}
          onChange={onChange}
        />
      </ModernUIProvider>,
    );

    await user.click(screen.getByRole("button", { name: /Time/i }));
    await act(async () => {
      await Promise.resolve();
    });
    onChange.mockClear();

    const hourSpin = screen.getByRole("spinbutton", { name: "Hour" });
    const minSpin = screen.getByRole("spinbutton", { name: "Minute" });
    Object.defineProperty(hourSpin, "scrollTop", {
      configurable: true,
      get: () => 44 * (2 * 12 + 10 - 2),
      set: () => {},
    });
    Object.defineProperty(minSpin, "scrollTop", {
      configurable: true,
      get: () => 44 * (2 * 60 + 25 - 2),
      set: () => {},
    });

    fireEvent.scroll(hourSpin);
    fireEvent.scroll(minSpin);
    await user.click(screen.getByRole("button", { name: "Save" }));

    expect(onChange).toHaveBeenCalledTimes(1);
    const result = onChange.mock.calls[0]![0] as Date;
    expect(result.getHours()).toBe(11);
    expect(result.getMinutes()).toBe(25);
  });

  // Round 2 Item A tests
  it("waits for both wheels scrolled 50ms apart and commits once at the end", async () => {
    const onChange = vi.fn();
    render(
      <ModernUIProvider locale="en">
        <ModernDateTimePicker
          mode="time"
          label="Shared timer"
          value={new Date(2026, 5, 15, 14, 10)}
          onChange={onChange}
        />
      </ModernUIProvider>,
    );

    fireEvent.click(screen.getByRole("button", { name: /Shared timer/i }));
    await act(async () => {
      await Promise.resolve();
    });
    onChange.mockClear();

    const hourSpin = screen.getByRole("spinbutton", { name: "Hour" });
    const minSpin = screen.getByRole("spinbutton", { name: "Minute" });
    Object.defineProperty(hourSpin, "scrollTop", {
      configurable: true,
      get: () => 44 * (24 + 3 - 2), // 04 PM = 16
      set: () => {},
    });
    Object.defineProperty(minSpin, "scrollTop", {
      configurable: true,
      get: () => 44 * (120 + 25 - 2), // 25
      set: () => {},
    });

    fireEvent.scroll(hourSpin);
    await act(async () => {
      vi.advanceTimersByTime(50);
    });
    fireEvent.scroll(minSpin);
    await act(async () => {
      vi.advanceTimersByTime(70); // t=120: past hour's 110ms, before min's 110ms
    });
    expect(onChange).not.toHaveBeenCalled();

    await act(async () => {
      vi.advanceTimersByTime(60); // t=180: timer fires once
    });
    expect(onChange).toHaveBeenCalledTimes(1);
    const d = onChange.mock.calls[0]![0] as Date;
    expect(d.getHours()).toBe(16);
    expect(d.getMinutes()).toBe(25);
  });

  it("snaps both wheels back to value when clamped to minDateTime", async () => {
    const onChange = vi.fn();
    render(
      <ModernUIProvider locale="en">
        <ModernDateTimePicker
          mode="time"
          label="Both clamped"
          value={new Date(2026, 5, 15, 10, 0)}
          minDateTime={new Date(2026, 5, 15, 10, 0)}
          onChange={onChange}
        />
      </ModernUIProvider>,
    );

    fireEvent.click(screen.getByRole("button", { name: /Both clamped/i }));
    await act(async () => {
      await Promise.resolve();
    });
    const hourSpin = screen.getByRole("spinbutton", { name: "Hour" });
    const minSpin = screen.getByRole("spinbutton", { name: "Minute" });

    let hTop = 44 * (24 + 7 - 2); // 08 (-2h)
    let mTop = 44 * (120 + 5 - 2); // 05 (+5m)
    Object.defineProperty(hourSpin, "scrollTop", {
      configurable: true,
      get: () => hTop,
      set: (v: number) => {
        hTop = v;
      },
    });
    Object.defineProperty(minSpin, "scrollTop", {
      configurable: true,
      get: () => mTop,
      set: (v: number) => {
        mTop = v;
      },
    });

    fireEvent.scroll(hourSpin);
    fireEvent.scroll(minSpin);
    await act(async () => {
      vi.advanceTimersByTime(150);
    });
    expect(hTop).toBe(44 * (24 + 9 - 2)); // 10
    expect(mTop).toBe(44 * (120 + 0 - 2)); // 00
  });

  it("never sets scrollTop back to old row when accepted scroll commits", async () => {
    const { rerender } = render(
      <ModernUIProvider locale="en">
        <ModernDateTimePicker
          mode="time"
          label="No flash"
          value={new Date(2026, 5, 15, 10, 0)}
          onChange={(d) => {
            rerender(
              <ModernUIProvider locale="en">
                <ModernDateTimePicker mode="time" label="No flash" value={d} onChange={() => {}} />
              </ModernUIProvider>,
            );
          }}
        />
      </ModernUIProvider>,
    );

    fireEvent.click(screen.getByRole("button", { name: /No flash/i }));
    await act(async () => {
      await Promise.resolve();
    });
    const hourSpin = screen.getByRole("spinbutton", { name: "Hour" });
    const oldTop = 44 * (24 + 9 - 2); // 10
    const newTop = 44 * (24 + 11 - 2); // 12
    let hTop = newTop;
    const writes: number[] = [];
    Object.defineProperty(hourSpin, "scrollTop", {
      configurable: true,
      get: () => hTop,
      set: (v: number) => {
        writes.push(v);
        hTop = v;
      },
    });

    fireEvent.scroll(hourSpin);
    await act(async () => {
      vi.advanceTimersByTime(150);
    });
    expect(writes).not.toContain(oldTop);
  });

  it("does not call onChange after unmount while wheel settle timer is pending", async () => {
    const onChange = vi.fn();
    const { unmount } = render(
      <ModernUIProvider locale="en">
        <ModernDateTimePicker
          mode="time"
          label="Unmount wheel"
          value={new Date(2026, 5, 15, 10, 0)}
          onChange={onChange}
        />
      </ModernUIProvider>,
    );

    fireEvent.click(screen.getByRole("button", { name: /Unmount wheel/i }));
    await act(async () => {
      await Promise.resolve();
    });
    onChange.mockClear();

    const hourSpin = screen.getByRole("spinbutton", { name: "Hour" });
    Object.defineProperty(hourSpin, "scrollTop", {
      configurable: true,
      get: () => 44 * (24 + 11 - 2),
      set: () => {},
    });
    fireEvent.scroll(hourSpin);
    unmount();
    await act(async () => {
      vi.advanceTimersByTime(200);
    });
    expect(onChange).not.toHaveBeenCalled();
  });

  // Round 2 Item B test
  it("omits aria-required on trigger button and describes required via sr-only text", () => {
    const { unmount } = render(
      <ModernUIProvider locale="vi">
        <p id="ext-desc">Ghi chú ngoài</p>
        <ModernDateTimePicker
          mode="date"
          label="Ngày hẹn"
          required
          helperText="Chọn ngày"
          aria-describedby="ext-desc"
        />
      </ModernUIProvider>,
    );
    const btnVi = screen.getByRole("button", { name: /Ngày hẹn/i });
    expect(btnVi.hasAttribute("aria-required")).toBe(false);
    const idsVi = (btnVi.getAttribute("aria-describedby") ?? "").split(/\s+/).filter(Boolean);
    const textVi = idsVi.map((id) => document.getElementById(id)?.textContent ?? "").join(" ");
    expect(textVi).toContain("Bắt buộc");
    expect(textVi).toContain("Ghi chú ngoài");
    expect(textVi).toContain("Chọn ngày");
    unmount();

    render(
      <ModernUIProvider locale="en">
        <ModernDateTimePicker mode="date" label="Due" required />
      </ModernUIProvider>,
    );
    const btnEn = screen.getByRole("button", { name: /Due/i });
    expect(btnEn.hasAttribute("aria-required")).toBe(false);
    const idsEn = (btnEn.getAttribute("aria-describedby") ?? "").split(/\s+/).filter(Boolean);
    const textEn = idsEn.map((id) => document.getElementById(id)?.textContent ?? "").join(" ");
    expect(textEn).toContain("Required");
  });

  // Round 2 Item C tests
  it("keeps one tab stop in dual-month range when only the right month has enabled days", async () => {
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    render(
      <ModernUIProvider locale="vi">
        <ModernDateTimePicker
          mode="range"
          label="Khoảng min"
          value={[new Date(2027, 1, 10), new Date(2027, 1, 15)]}
          minDateTime={new Date(2027, 2, 5)}
        />
      </ModernUIProvider>,
    );
    await user.click(screen.getByRole("button", { name: /Khoảng min/i }));
    await user.click(screen.getByRole("button", { name: "Tháng trước" })); // Feb | Mar 2027
    await waitFor(() => {
      const stops = Array.from(document.querySelectorAll('[role="gridcell"][tabindex="0"]'));
      expect(stops).toHaveLength(1);
      expect((stops[0] as HTMLButtonElement).disabled).toBe(false);
    });
  });

  it("falls back tab stop to dimmed enabled day when month has only dimmed enabled days", async () => {
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    render(
      <ModernUIProvider locale="vi">
        <ModernDateTimePicker
          mode="date"
          label="Ngày max"
          value={new Date(2010, 11, 28)}
          maxDateTime={new Date(2010, 11, 31)}
          presets={false}
        />
      </ModernUIProvider>,
    );
    await user.click(screen.getByRole("button", { name: /Ngày max/i }));
    await user.click(screen.getByRole("button", { name: "Tháng tiếp theo" })); // Jan 2011
    await waitFor(() => {
      const stops = Array.from(document.querySelectorAll('[role="gridcell"][tabindex="0"]'));
      expect(stops).toHaveLength(1);
      expect((stops[0] as HTMLButtonElement).disabled).toBe(false);
      expect(stops[0]!.getAttribute("data-day")).toBe("2010-12-28");
    });
  });

  // Round 2 Item D test
  it("ignores Invalid Date limits when stepping year in month view", async () => {
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    render(
      <ModernUIProvider locale="vi">
        <ModernDateTimePicker
          mode="date"
          label="Ngày invalid limit"
          value={new Date(2026, 5, 15)}
          minDateTime={new Date(NaN)}
          maxDateTime={new Date(NaN)}
          presets={false}
        />
      </ModernUIProvider>,
    );
    await user.click(screen.getByRole("button", { name: /Ngày invalid limit/i }));
    await user.click(await screen.findByRole("button", { name: "Tháng 6" }));
    await user.click(screen.getByRole("button", { name: "Năm sau" }));
    expect(screen.getByRole("grid", { name: "2027" })).toBeTruthy();
  });

  // Round 2 Item E test
  it("uses identical name priority (aria-labelledby > aria-label > label) for trigger and dialog", async () => {
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    const { unmount } = render(
      <ModernUIProvider locale="vi">
        <span id="ext-lbl">Ngoài</span>
        <ModernDateTimePicker
          mode="date"
          label="Nhãn"
          aria-label="Aria"
          aria-labelledby="ext-lbl"
          value={new Date(2026, 5, 15)}
          presets={false}
        />
      </ModernUIProvider>,
    );
    const trigger1 = screen.getByRole("button", { name: /Ngoài.*15\/06\/2026/i });
    await user.click(trigger1);
    const dialog1 = await screen.findByRole("dialog");
    expect(dialog1.getAttribute("aria-labelledby")).toBe("ext-lbl");
    unmount();

    render(
      <ModernUIProvider locale="vi">
        <ModernDateTimePicker
          mode="date"
          label="Nhãn"
          aria-label="Aria"
          value={new Date(2026, 5, 15)}
          presets={false}
        />
      </ModernUIProvider>,
    );
    const trigger2 = screen.getByRole("button", { name: /Aria.*15\/06\/2026/i });
    await user.click(trigger2);
    const dialog2 = await screen.findByRole("dialog");
    const dlgLabelId = dialog2.getAttribute("aria-labelledby");
    expect(dlgLabelId ? document.getElementById(dlgLabelId)?.textContent : null).toBe("Aria");
  });

  it.each([
    { mode: "date" as const, name: "no limits" },
    { mode: "range" as const, name: "no limits" },
    { mode: "date" as const, name: "min 05/03/2027", min: new Date(2027, 2, 5) },
    { mode: "range" as const, name: "min 05/03/2027", min: new Date(2027, 2, 5) },
    { mode: "date" as const, name: "max 05/01/2027", max: new Date(2027, 0, 5) },
    { mode: "range" as const, name: "max 05/01/2027", max: new Date(2027, 0, 5) },
    {
      mode: "date" as const,
      name: "min 28/12/2026 max 03/02/2027",
      min: new Date(2026, 11, 28),
      max: new Date(2027, 1, 3),
    },
    {
      mode: "range" as const,
      name: "min 28/12/2026 max 03/02/2027",
      min: new Date(2026, 11, 28),
      max: new Date(2027, 1, 3),
    },
    { mode: "date" as const, name: "max 31/12/2010", max: new Date(2010, 11, 31) },
    { mode: "range" as const, name: "max 31/12/2010", max: new Date(2010, 11, 31) },
  ])(
    "maintains tab stop invariant across 8 months back and forward ($mode, $name)",
    async ({ mode, name, min, max }) => {
      const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
      const checkInvariant = (ctx: string) => {
        const cells = Array.from(document.querySelectorAll<HTMLButtonElement>('[role="gridcell"]'));
        const enabledCount = cells.filter((c) => !c.disabled).length;
        const stops = cells.filter((c) => c.getAttribute("tabindex") === "0");
        if (enabledCount > 0) {
          expect(stops, `${ctx}: expected 1 tab stop when ${enabledCount} enabled`).toHaveLength(1);
          expect(stops[0]!.disabled, `${ctx}: tab stop must be enabled`).toBe(false);
        } else {
          expect(stops, `${ctx}: expected 0 tab stops when none enabled`).toHaveLength(0);
        }
      };

      render(
        <ModernUIProvider locale="vi">
          {mode === "range" ? (
            <ModernDateTimePicker
              mode="range"
              label={`R-${name}`}
              value={[new Date(2027, 5, 10), new Date(2027, 5, 12)]}
              minDateTime={min}
              maxDateTime={max}
            />
          ) : (
            <ModernDateTimePicker
              mode="date"
              label={`D-${name}`}
              value={new Date(2027, 5, 10)}
              minDateTime={min}
              maxDateTime={max}
              presets={false}
            />
          )}
        </ModernUIProvider>,
      );

      await user.click(screen.getByRole("button", { name: new RegExp(name, "i") }));
      await waitFor(() => expect(screen.getAllByRole("grid").length).toBeGreaterThan(0));
      const prevBtn = screen.getByRole("button", { name: "Tháng trước" });
      const nextBtn = screen.getByRole("button", { name: "Tháng tiếp theo" });
      checkInvariant(`${mode} ${name} open`);
      for (let i = 1; i <= 8; i++) {
        fireEvent.click(prevBtn);
        checkInvariant(`${mode} ${name} prev ${i}`);
      }
      for (let i = 1; i <= 16; i++) {
        fireEvent.click(nextBtn);
        checkInvariant(`${mode} ${name} next ${i}`);
      }
    },
  );

  it("drops pending wheel scroll when a preset with the same time is clicked 40ms later", async () => {
    const onChange = vi.fn();
    render(
      <ModernUIProvider locale="vi">
        <ModernDateTimePicker
          mode="datetime"
          label="Preset sau scroll"
          value={new Date(2026, 5, 15, 10, 20)}
          presets={[{ label: "10:20", get: () => new Date(2026, 5, 15, 10, 20) }]}
          onChange={onChange}
        />
      </ModernUIProvider>,
    );

    fireEvent.click(screen.getByRole("button", { name: /Preset sau scroll/i }));
    await act(async () => {
      await Promise.resolve();
    });
    onChange.mockClear();

    const minSpin = screen.getByRole("spinbutton", { name: "Phút" });
    let mTop = 34 * (120 + 23 - 2); // +3 min (23)
    Object.defineProperty(minSpin, "scrollTop", {
      configurable: true,
      get: () => mTop,
      set: (v: number) => {
        mTop = v;
      },
    });
    fireEvent.scroll(minSpin);
    await act(async () => {
      vi.advanceTimersByTime(40);
    });
    fireEvent.click(screen.getByRole("button", { name: "10:20" }));
    await act(async () => {
      vi.advanceTimersByTime(150);
    });

    const last = onChange.mock.calls.at(-1)?.[0] as Date;
    expect(last.getHours()).toBe(10);
    expect(last.getMinutes()).toBe(20);
    expect(mTop).toBe(34 * (120 + 20 - 2));
  });

  it("drops pending wheel scroll when Clear is clicked 40ms later", async () => {
    const onChange = vi.fn();
    render(
      <ModernUIProvider locale="vi">
        <ModernDateTimePicker
          mode="datetime"
          label="Clear sau scroll"
          value={new Date(2026, 5, 15, 10, 20)}
          presets={false}
          onChange={onChange}
        />
      </ModernUIProvider>,
    );

    fireEvent.click(screen.getByRole("button", { name: /Clear sau scroll/i }));
    await act(async () => {
      await Promise.resolve();
    });
    onChange.mockClear();

    const minSpin = screen.getByRole("spinbutton", { name: "Phút" });
    let mTop = 34 * (120 + 23 - 2); // 23
    Object.defineProperty(minSpin, "scrollTop", {
      configurable: true,
      get: () => mTop,
      set: (v: number) => {
        mTop = v;
      },
    });
    fireEvent.scroll(minSpin);
    await act(async () => {
      vi.advanceTimersByTime(40);
    });
    fireEvent.click(screen.getByRole("button", { name: "Xóa trắng" }));
    await act(async () => {
      vi.advanceTimersByTime(150);
    });

    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange.mock.calls[0]![0]).toBeNull();
  });

  it("steps from pending wheel scroll index on ArrowUp 40ms later", async () => {
    const onChange = vi.fn();
    render(
      <ModernUIProvider locale="vi">
        <ModernDateTimePicker
          mode="time"
          label="Arrow sau scroll"
          value={new Date(2026, 5, 15, 10, 20)}
          onChange={onChange}
        />
      </ModernUIProvider>,
    );

    fireEvent.click(screen.getByRole("button", { name: /Arrow sau scroll/i }));
    await act(async () => {
      await Promise.resolve();
    });
    onChange.mockClear();

    const minSpin = screen.getByRole("spinbutton", { name: "Phút" });
    let mTop = 44 * (120 + 23 - 2); // 23
    Object.defineProperty(minSpin, "scrollTop", {
      configurable: true,
      get: () => mTop,
      set: (v: number) => {
        mTop = v;
      },
    });
    fireEvent.scroll(minSpin);
    await act(async () => {
      vi.advanceTimersByTime(40);
    });
    fireEvent.keyDown(minSpin, { key: "ArrowUp" });
    await act(async () => {
      vi.advanceTimersByTime(150);
    });

    expect(onChange).toHaveBeenCalledTimes(1);
    const result = onChange.mock.calls[0]![0] as Date;
    expect(result.getHours()).toBe(10);
    expect(result.getMinutes()).toBe(24);
  });

  it("re-aligns wheel and commits once with clicked index when clicking item matching old index after scroll", async () => {
    const onChange = vi.fn();
    render(
      <ModernUIProvider locale="vi">
        <ModernDateTimePicker
          mode="time"
          label="Click old index"
          value={new Date(2026, 5, 15, 10, 20)}
          onChange={onChange}
        />
      </ModernUIProvider>,
    );

    fireEvent.click(screen.getByRole("button", { name: /Click old index/i }));
    await act(async () => {
      await Promise.resolve();
    });
    onChange.mockClear();

    const minSpin = screen.getByRole("spinbutton", { name: "Phút" });
    let mTop = 44 * (120 + 23 - 2); // 23
    Object.defineProperty(minSpin, "scrollTop", {
      configurable: true,
      get: () => mTop,
      set: (v: number) => {
        mTop = v;
      },
    });
    fireEvent.scroll(minSpin);
    await act(async () => {
      vi.advanceTimersByTime(40);
    });
    const item20 = Array.from(minSpin.querySelectorAll<HTMLElement>("[data-wheel-item]")).find(
      (el) => el.textContent === "20",
    )!;
    fireEvent.click(item20);
    await act(async () => {
      vi.advanceTimersByTime(150);
    });

    expect(onChange).toHaveBeenCalledTimes(1);
    const result = onChange.mock.calls[0]![0] as Date;
    expect(result.getHours()).toBe(10);
    expect(result.getMinutes()).toBe(20);
    expect(mTop).toBe(44 * (120 + 20 - 2));
  });

  it("puts tab stop on focused dimmed day when month has no enabled own days", async () => {
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    render(
      <ModernUIProvider locale="vi">
        <ModernDateTimePicker
          mode="date"
          label="Dimmed focus"
          value={new Date(2010, 11, 28)}
          maxDateTime={new Date(2010, 11, 31)}
          presets={false}
        />
      </ModernUIProvider>,
    );

    await user.click(screen.getByRole("button", { name: /Dimmed focus/i }));
    await user.click(screen.getByRole("button", { name: "Tháng tiếp theo" })); // Jan 2011
    const dim31 = document.querySelector<HTMLButtonElement>('button[data-day="2010-12-31"]')!;
    fireEvent.click(dim31);
    await waitFor(() => {
      const stops = Array.from(document.querySelectorAll('[role="gridcell"][tabindex="0"]'));
      expect(stops).toHaveLength(1);
      expect(stops[0]!.getAttribute("data-day")).toBe("2010-12-31");
    });
  });

  it("commits the shown row on item click, Home at first row, and typing shown minute when value is empty", async () => {
    const onHourClick = vi.fn();
    const { unmount: u1 } = render(
      <ModernUIProvider locale="en">
        <ModernDateTimePicker mode="time" label="Empty click" onChange={onHourClick} />
      </ModernUIProvider>,
    );
    fireEvent.click(screen.getByRole("button", { name: /Empty click/i }));
    await act(async () => {
      await Promise.resolve();
    });
    const hourSpin = screen.getByRole("spinbutton", { name: "Hour" });
    const item02 = Array.from(hourSpin.querySelectorAll<HTMLElement>("[data-wheel-item]")).find(
      (el) => el.textContent === "02",
    )!;
    fireEvent.click(item02);
    expect(onHourClick).toHaveBeenCalledTimes(1);
    const d1 = onHourClick.mock.calls[0]![0] as Date;
    expect(d1.getHours()).toBe(14);
    expect(d1.getMinutes()).toBe(30);
    u1();

    vi.setSystemTime(new Date(2026, 5, 15, 14, 0, 0, 0));
    const onHome = vi.fn();
    const { unmount: u2 } = render(
      <ModernUIProvider locale="en">
        <ModernDateTimePicker mode="time" label="Empty home" onChange={onHome} />
      </ModernUIProvider>,
    );
    fireEvent.click(screen.getByRole("button", { name: /Empty home/i }));
    await act(async () => {
      await Promise.resolve();
    });
    const minSpinHome = screen.getByRole("spinbutton", { name: "Minute" });
    fireEvent.keyDown(minSpinHome, { key: "Home" });
    expect(onHome).toHaveBeenCalledTimes(1);
    const d2 = onHome.mock.calls[0]![0] as Date;
    expect(d2.getHours()).toBe(14);
    expect(d2.getMinutes()).toBe(0);
    u2();

    vi.setSystemTime(REF);
    const onType = vi.fn();
    render(
      <ModernUIProvider locale="en">
        <ModernDateTimePicker mode="time" label="Empty type" onChange={onType} />
      </ModernUIProvider>,
    );
    fireEvent.click(screen.getByRole("button", { name: /Empty type/i }));
    await act(async () => {
      await Promise.resolve();
    });
    const minSpinType = screen.getByRole("spinbutton", { name: "Minute" });
    fireEvent.keyDown(minSpinType, { key: "3" });
    fireEvent.keyDown(minSpinType, { key: "0" });
    const last = onType.mock.calls.at(-1)?.[0] as Date;
    expect(last.getHours()).toBe(14);
    expect(last.getMinutes()).toBe(30);
  });

  it("handles YearGrid paging, arrow focus, selection, and all-disabled fallback", () => {
    const onSelectYear = vi.fn();
    const onPageChange = vi.fn();
    const onNoEnabledCell = vi.fn();
    const { rerender } = render(
      <YearGrid
        decadeStart={2020}
        viewedYear={2026}
        mode="date"
        single={new Date(2026, 5, 1)}
        range={[null, null]}
        onSelectYear={onSelectYear}
        onPageChange={onPageChange}
      />,
    );

    const y2026 = screen.getByRole("gridcell", { name: "2026" });
    fireEvent.keyDown(y2026, { key: "PageUp" });
    expect(onPageChange).toHaveBeenCalledWith(-20, 2026);
    fireEvent.keyDown(y2026, { key: "PageDown" });
    expect(onPageChange).toHaveBeenCalledWith(20, 2026);
    fireEvent.keyDown(y2026, { key: "ArrowRight" });
    expect(document.activeElement?.textContent).toBe("2027");
    fireEvent.click(y2026);
    expect(onSelectYear).toHaveBeenCalledWith(2026);

    rerender(
      <YearGrid
        decadeStart={2020}
        viewedYear={2026}
        mode="range"
        single={null}
        range={[new Date(2022, 0, 1), new Date(2028, 0, 1)]}
        minDateTime={new Date(2050, 0, 1)}
        autoFocusCell
        onSelectYear={onSelectYear}
        onNoEnabledCell={onNoEnabledCell}
      />,
    );
    expect(onNoEnabledCell).toHaveBeenCalledTimes(1);
  });

  it("shows RangeEndpoints placeholders/dates and switches active end", () => {
    const onSelectEnd = vi.fn();
    render(
      <RangeEndpoints
        range={[new Date(2026, 5, 1), null]}
        activeEnd={0}
        locale="vi"
        messages={DEFAULT_DATETIME_PICKER_MESSAGES.vi}
        onSelectEnd={onSelectEnd}
      />,
    );
    const startBtn = screen.getByRole("button", { name: /01\/06\/2026/ });
    const endBtn = screen.getByRole("button", { name: DEFAULT_DATETIME_PICKER_MESSAGES.vi.end });
    expect(startBtn.getAttribute("aria-pressed")).toBe("true");
    expect(endBtn.getAttribute("aria-pressed")).toBe("false");
    fireEvent.click(endBtn);
    expect(onSelectEnd).toHaveBeenCalledWith(1);
  });
});
