import { describe, expect, it } from "vitest";
import {
  customValue,
  DATE_GROUP_PRESETS,
  formatLocalDate,
  matchPresetToken,
  presetRange,
  presetValue,
  readDateGroup,
} from "../src/components/ModernFilter/dateGroupValue";
import {
  countActiveFilters,
  isGroupActive,
  pruneInactiveFilters,
  type ModernFilterGroup,
} from "../src/components/ModernFilter/filterValues";

describe("dateGroupValue", () => {
  const now = new Date(2026, 5, 15, 14, 30, 0);

  it("returns empty display for missing, empty, or unknown values", () => {
    expect(readDateGroup(undefined, now)).toEqual({ preset: null, from: null, to: null });
    expect(readDateGroup([], now)).toEqual({ preset: null, from: null, to: null });
    expect(readDateGroup(["bogus"], now)).toEqual({ preset: null, from: null, to: null });
  });

  it("resolves all four preset tokens to local day boundaries", () => {
    for (const token of ["today", "yesterday", "7days", "30days"] as const) {
      const display = readDateGroup(presetValue(token), now);
      const [expectedStart, expectedEnd] = presetRange(token, now);
      expect(display.preset).toBe(token);
      expect(formatLocalDate(display.from)).toBe(formatLocalDate(expectedStart));
      expect(formatLocalDate(display.to)).toBe(formatLocalDate(expectedEnd));
    }
    expect(formatLocalDate(readDateGroup(["today"], now).from)).toBe("2026-06-15");
    expect(formatLocalDate(readDateGroup(["yesterday"], now).from)).toBe("2026-06-14");
    expect(formatLocalDate(readDateGroup(["7days"], now).from)).toBe("2026-06-08");
    expect(formatLocalDate(readDateGroup(["30days"], now).from)).toBe("2026-05-16");
  });

  it("parses custom ranges including one-sided and malformed values", () => {
    const both = readDateGroup(["custom", "2026-06-01", "2026-06-10"], now);
    expect(both.preset).toBeNull();
    expect(formatLocalDate(both.from)).toBe("2026-06-01");
    expect(formatLocalDate(both.to)).toBe("2026-06-10");

    const oneSided = readDateGroup(["custom", "2026-06-01", ""], now);
    expect(formatLocalDate(oneSided.from)).toBe("2026-06-01");
    expect(oneSided.to).toBeNull();

    const missingBoth = readDateGroup(["custom"], now);
    expect(missingBoth).toEqual({ preset: null, from: null, to: null });

    const malformed = readDateGroup(["custom", "not-a-date", "2026/06/10"], now);
    expect(malformed).toEqual({ preset: null, from: null, to: null });

    const impossible = readDateGroup(["custom", "2026-02-31", "2026-04-31"], now);
    expect(impossible).toEqual({ preset: null, from: null, to: null });

    const reversed = readDateGroup(["custom", "2026-06-10", "2026-06-01"], now);
    expect(formatLocalDate(reversed.from)).toBe("2026-06-10");
    expect(formatLocalDate(reversed.to)).toBe("2026-06-01");
  });

  it("formats custom values and handles both endpoints empty", () => {
    expect(customValue(null, null)).toEqual([]);
    expect(customValue(new Date(2026, 5, 1), null)).toEqual(["custom", "2026-06-01", ""]);
    expect(customValue(new Date(2026, 5, 1), new Date(2026, 5, 10))).toEqual([
      "custom",
      "2026-06-01",
      "2026-06-10",
    ]);
    expect(formatLocalDate(null)).toBe("");
  });

  it("matches preset tokens through DATE_GROUP_PRESETS and rejects non-matches", () => {
    for (const preset of DATE_GROUP_PRESETS) {
      const range = preset.getRange();
      expect(matchPresetToken(range)).toBe(preset.token);
    }
    expect(matchPresetToken([new Date(2020, 0, 1), new Date(2020, 0, 2)])).toBeUndefined();
    expect(matchPresetToken([new Date(2020, 0, 1), null])).toBeUndefined();
  });
});

describe("filterValues", () => {
  const config: ModernFilterGroup[] = [
    {
      name: "subject",
      label: "Môn học",
      type: "multiselect",
      options: [{ value: "math", label: "Toán" }],
    },
    {
      name: "status",
      label: "Trạng thái",
      type: "single",
      options: [{ value: "active", label: "Đang mở" }],
    },
    { name: "updatedAt", label: "Cập nhật", type: "dateRange" },
  ];

  it("treats empty arrays and blank custom date ranges as inactive", () => {
    expect(isGroupActive(config[0], undefined)).toBe(false);
    expect(isGroupActive(config[0], [])).toBe(false);
    expect(isGroupActive(config[0], ["math"])).toBe(true);
    expect(isGroupActive(config[2], ["custom", "", "  "])).toBe(false);
    expect(isGroupActive(config[2], ["custom", "2026-06-01", ""])).toBe(true);
    expect(isGroupActive(config[2], ["7days"])).toBe(true);
    expect(isGroupActive(undefined, ["custom", "", ""])).toBe(true);
  });

  it("prunes inactive filters and counts active ones", () => {
    const raw = {
      subject: ["math"],
      status: [],
      updatedAt: ["custom", "", ""],
    };
    expect(pruneInactiveFilters(raw, config)).toEqual({ subject: ["math"] });
    expect(countActiveFilters(raw, config)).toBe(1);
    expect(countActiveFilters({ subject: ["math"], updatedAt: ["today"] }, config)).toBe(2);
  });
});
