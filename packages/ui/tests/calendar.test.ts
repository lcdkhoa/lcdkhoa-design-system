import { describe, expect, it } from "vitest";
import {
  clampDateTime,
  clampTimeOfDay,
  dayState,
  filterDefaultPresetsForMode,
  formatDisplayText,
  formatHiddenValue,
  isDayDisabled,
  isMonthDisabled,
  isPresetDisabled,
  isYearDisabled,
  monthDays,
  moveFocusedDay,
  moveFocusedMonth,
  moveFocusedYear,
  normalizeDate,
  normalizeRange,
} from "../src/components/ModernDateTimePicker/calendar";
import { pickActiveGrid } from "../src/components/ModernDateTimePicker/navigation";

describe("calendar pure helpers", () => {
  it("normalizes invalid dates to null without throwing", () => {
    expect(normalizeDate(new Date("invalid"))).toBeNull();
    expect(normalizeDate(undefined)).toBeNull();
    expect(normalizeDate(null)).toBeNull();
    const valid = new Date(2026, 5, 15);
    expect(normalizeDate(valid)).toBe(valid);
    expect(normalizeRange([new Date("invalid"), valid])).toEqual([null, valid]);
  });

  it("clamps datetime by timestamp and time mode by time-of-day only", () => {
    const min = new Date(2026, 0, 1, 9, 30);
    const max = new Date(2026, 0, 1, 17, 0);

    expect(clampDateTime(new Date(2025, 11, 31, 8, 0), min, max).getTime()).toBe(min.getTime());
    expect(clampDateTime(new Date(2027, 0, 1, 18, 0), min, max).getTime()).toBe(max.getTime());

    const diffDayEarly = new Date(2026, 8, 20, 8, 0);
    const clampedEarly = clampTimeOfDay(diffDayEarly, min, max);
    expect(clampedEarly.getFullYear()).toBe(2026);
    expect(clampedEarly.getMonth()).toBe(8);
    expect(clampedEarly.getDate()).toBe(20);
    expect(clampedEarly.getHours()).toBe(9);
    expect(clampedEarly.getMinutes()).toBe(30);

    const diffDayLate = new Date(2026, 8, 20, 19, 45);
    const clampedLate = clampTimeOfDay(diffDayLate, min, max);
    expect(clampedLate.getHours()).toBe(17);
    expect(clampedLate.getMinutes()).toBe(0);
  });

  it("compares day, month, year, and preset bounds accurately", () => {
    const min = new Date(2026, 5, 10, 14, 0);
    const max = new Date(2026, 5, 20, 10, 0);

    // Date mode compares by day: midnight on minDateTime's day is allowed.
    expect(isDayDisabled(new Date(2026, 5, 10, 0, 0), min, max)).toBe(false);
    expect(isDayDisabled(new Date(2026, 5, 9, 23, 59), min, max)).toBe(true);
    expect(isDayDisabled(new Date(2026, 5, 21, 0, 0), min, max)).toBe(true);

    expect(isMonthDisabled(2026, 4, min, max)).toBe(true);
    expect(isMonthDisabled(2026, 5, min, max)).toBe(false);
    expect(isYearDisabled(2025, min, max)).toBe(true);
    expect(isYearDisabled(2026, min, max)).toBe(false);

    expect(isPresetDisabled(new Date(2026, 5, 10, 8, 0), "date", min, max)).toBe(false);
    expect(isPresetDisabled(new Date(2026, 5, 10, 8, 0), "datetime", min, max)).toBe(true);
    expect(isPresetDisabled(new Date(2026, 5, 10, 15, 0), "datetime", min, max)).toBe(false);
    expect(isPresetDisabled(new Date(2027, 0, 1, 9, 0), "time", min, max)).toBe(true);
  });

  it("always returns 42 Monday-first days", () => {
    for (const m of [new Date(2026, 11, 15), new Date(2026, 10, 15), new Date(2027, 1, 15)]) {
      const days = monthDays(m);
      expect(days).toHaveLength(42);
      expect(days[0]!.getDay()).toBe(1); // Monday
    }
  });

  it("formats local hidden values and display text without UTC conversion", () => {
    const d = new Date(2026, 0, 5, 7, 9);
    expect(formatHiddenValue(d, "date")).toBe("2026-01-05");
    expect(formatHiddenValue(d, "time")).toBe("07:09");
    expect(formatHiddenValue(d, "datetime")).toBe("2026-01-05T07:09");
    expect(formatHiddenValue(null, "date")).toBe("");
    expect(formatHiddenValue(new Date("invalid"), "date")).toBe("");

    expect(formatDisplayText("range", null, [d, null], "en")).toBe("05/01/2026 ~ …");
    expect(formatDisplayText("date", d, [null, null], "vi")).toBe("05/01/2026");
  });

  it("computes range cell state and hides time-based default presets in date mode", () => {
    const rs = new Date(2026, 5, 10);
    const re = new Date(2026, 5, 15);
    const mid = new Date(2026, 5, 12);
    const s = dayState(mid, new Date(2026, 5, 1), "range", null, [rs, re]);
    expect(s.inRange).toBe(true);
    expect(s.selected).toBe(false);

    const datePresets = filterDefaultPresetsForMode("date").map((p) => p.id);
    expect(datePresets).not.toContain("now");
    expect(datePresets).not.toContain("todayEnd");
    expect(datePresets).not.toContain("tomorrow9");
    expect(datePresets).toContain("plus3");
  });

  it("moves focused day, month, and year with keyboard bounds", () => {
    const base = new Date(2026, 5, 15); // Monday
    const min = new Date(2026, 5, 12);
    const max = new Date(2026, 5, 20);

    expect(moveFocusedDay(base, "ArrowRight", false, min, max)?.getDate()).toBe(16);
    expect(moveFocusedDay(base, "ArrowLeft", false, min, max)?.getDate()).toBe(14);
    expect(moveFocusedDay(base, "ArrowUp", false, min, max)?.getDate()).toBe(12); // clamped
    expect(moveFocusedDay(base, "ArrowDown", false, min, max)?.getDate()).toBe(20); // clamped
    expect(moveFocusedDay(base, "Home", false)?.getDate()).toBe(15);
    expect(moveFocusedDay(base, "End", false)?.getDate()).toBe(21);
    expect(moveFocusedDay(base, "PageDown", false)?.getMonth()).toBe(6);
    expect(moveFocusedDay(base, "PageUp", true)?.getFullYear()).toBe(2025);

    expect(moveFocusedMonth(2026, 5, "ArrowRight")).toEqual({ year: 2026, month: 6 });
    expect(moveFocusedMonth(2026, 5, "ArrowDown")).toEqual({ year: 2026, month: 8 });
    expect(moveFocusedYear(2026, "ArrowRight")).toBe(2027);
    expect(moveFocusedYear(2026, "ArrowDown")).toBe(2030);
    expect(moveFocusedYear(2026, "Home")).toBe(2020);
    expect(moveFocusedYear(2026, "End")).toBe(2039);
    expect(moveFocusedYear(2026, "ArrowLeft")).toBe(2025);
    expect(moveFocusedYear(2026, "ArrowUp")).toBe(2022);
    expect(moveFocusedYear(2026, "Enter")).toBeNull();
    expect(moveFocusedYear(2026, "ArrowLeft", new Date(2026, 0, 1), undefined)).toBeNull();

    expect(moveFocusedMonth(2026, 5, "ArrowLeft")).toEqual({ year: 2026, month: 4 });
    expect(moveFocusedMonth(2026, 5, "ArrowUp")).toEqual({ year: 2026, month: 2 });
    expect(moveFocusedMonth(2026, 5, "Home")).toEqual({ year: 2026, month: 0 });
    expect(moveFocusedMonth(2026, 5, "End")).toEqual({ year: 2026, month: 11 });
    expect(moveFocusedMonth(2026, 5, "Enter")).toBeNull();
    expect(moveFocusedMonth(2026, 5, "ArrowLeft", new Date(2026, 5, 1), undefined)).toBeNull();

    expect(moveFocusedDay(base, "PageUp", false)?.getMonth()).toBe(4);
    expect(moveFocusedDay(base, "PageDown", true)?.getFullYear()).toBe(2027);
    expect(moveFocusedDay(base, "Escape", false)).toBeNull();

    expect(pickActiveGrid(new Date(2026, 5, 1), new Date(2026, 6, 1), new Date(2026, 5, 10))).toBe(
      "left",
    );
    expect(pickActiveGrid(new Date(2026, 5, 1), new Date(2026, 6, 1), new Date(2026, 6, 10))).toBe(
      "right",
    );
    // When left month has no enabled days of its own, fall back to right month.
    expect(
      pickActiveGrid(
        new Date(2026, 5, 1),
        new Date(2026, 6, 1),
        new Date(2026, 4, 1),
        new Date(2026, 6, 10),
        new Date(2026, 6, 20),
      ),
    ).toBe("right");
    // Right grid owns enabled days July 1-2, so rule 3 chooses right.
    expect(
      pickActiveGrid(
        new Date(2026, 5, 1),
        new Date(2026, 6, 1),
        new Date(2026, 8, 1),
        new Date(2026, 6, 1),
        new Date(2026, 6, 2),
      ),
    ).toBe("right");
    // No enabled day in either grid falls back to left.
    expect(
      pickActiveGrid(
        new Date(2026, 5, 1),
        new Date(2026, 6, 1),
        new Date(2026, 0, 1),
        new Date(2027, 0, 1),
        new Date(2027, 0, 5),
      ),
    ).toBe("left");
  });
});
