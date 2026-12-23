import type { ModernFilterMessages } from "./messages";

export type DateGroupPresetToken = "today" | "yesterday" | "7days" | "30days";

export interface DateGroupDisplay {
  preset: DateGroupPresetToken | null;
  from: Date | null;
  to: Date | null;
}

const startOfDay = (d: Date): Date => {
  const result = new Date(d);
  result.setHours(0, 0, 0, 0);
  return result;
};

const addDays = (now: Date, days: number): Date => {
  const result = new Date(now);
  result.setDate(now.getDate() + days);
  return result;
};

export function presetRange(token: DateGroupPresetToken, now: Date): [Date, Date] {
  switch (token) {
    case "today": {
      const day = startOfDay(now);
      return [day, day];
    }
    case "yesterday": {
      const day = startOfDay(addDays(now, -1));
      return [day, day];
    }
    case "7days":
      return [startOfDay(addDays(now, -7)), startOfDay(now)];
    case "30days":
      return [startOfDay(addDays(now, -30)), startOfDay(now)];
  }
}

function parseLocalDate(value: string): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(year, month - 1, day);
  if (
    Number.isNaN(date.getTime()) ||
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day
  ) {
    return null;
  }
  return date;
}

export function formatLocalDate(d: Date | null): string {
  if (!d) return "";
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function readDateGroup(value: string[] | undefined, now: Date): DateGroupDisplay {
  if (!value || value.length === 0) return { preset: null, from: null, to: null };

  const [preset, from = "", to = ""] = value;
  if (preset === "today" || preset === "yesterday" || preset === "7days" || preset === "30days") {
    const [start, end] = presetRange(preset, now);
    return { preset, from: start, to: end };
  }

  if (preset === "custom") {
    return { preset: null, from: parseLocalDate(from), to: parseLocalDate(to) };
  }

  return { preset: null, from: null, to: null };
}

export function presetValue(token: DateGroupPresetToken): string[] {
  return [token];
}

export function customValue(from: Date | null, to: Date | null): string[] {
  if (!from && !to) return [];
  return ["custom", formatLocalDate(from), formatLocalDate(to)];
}

export const DATE_GROUP_PRESETS: Array<{
  token: DateGroupPresetToken;
  messageKey: keyof Pick<ModernFilterMessages, "today" | "yesterday" | "last7Days" | "last30Days">;
  getRange: () => [Date, Date];
}> = [
  {
    token: "today",
    messageKey: "today",
    getRange: () => presetRange("today", new Date()),
  },
  {
    token: "yesterday",
    messageKey: "yesterday",
    getRange: () => presetRange("yesterday", new Date()),
  },
  {
    token: "7days",
    messageKey: "last7Days",
    getRange: () => presetRange("7days", new Date()),
  },
  {
    token: "30days",
    messageKey: "last30Days",
    getRange: () => presetRange("30days", new Date()),
  },
];

export function matchPresetToken(range: [Date, Date | null]): DateGroupPresetToken | undefined {
  const [start, end] = range;
  const startKey = formatLocalDate(start);
  const endKey = formatLocalDate(end);
  const now = new Date();
  for (const preset of DATE_GROUP_PRESETS) {
    const [pStart, pEnd] = presetRange(preset.token, now);
    if (formatLocalDate(pStart) === startKey && formatLocalDate(pEnd) === endKey) {
      return preset.token;
    }
  }
  return undefined;
}
