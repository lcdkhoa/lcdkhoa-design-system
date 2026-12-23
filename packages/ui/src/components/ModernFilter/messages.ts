import { mergeMessages } from "../../internal/mergeMessages";
import type { ModernLocale } from "../../provider/messages";

export interface ModernFilterMessages {
  button: string;
  apply: string;
  reset: string;
  dateFrom: string;
  dateTo: string;
  datePlaceholder: string;
  searchInGroup: string;
  noOption: string;
  today: string;
  yesterday: string;
  last7Days: string;
  last30Days: string;
}

export const DEFAULT_FILTER_MESSAGES: Record<ModernLocale, ModernFilterMessages> = {
  vi: {
    button: "Bộ lọc",
    apply: "Áp dụng",
    reset: "Đặt lại",
    dateFrom: "Từ ngày",
    dateTo: "Đến ngày",
    datePlaceholder: "dd/mm/yyyy",
    searchInGroup: "Tìm trong nhóm…",
    noOption: "Không có lựa chọn nào khớp",
    today: "Hôm nay",
    yesterday: "Hôm qua",
    last7Days: "7 ngày qua",
    last30Days: "30 ngày qua",
  },
  en: {
    button: "Filters",
    apply: "Apply",
    reset: "Reset",
    dateFrom: "From",
    dateTo: "To",
    datePlaceholder: "dd/mm/yyyy",
    searchInGroup: "Search in group…",
    noOption: "No matching option",
    today: "Today",
    yesterday: "Yesterday",
    last7Days: "Last 7 days",
    last30Days: "Last 30 days",
  },
};

export function resolveFilterMessages(
  locale: ModernLocale,
  overrides?: Partial<ModernFilterMessages>,
): ModernFilterMessages {
  return mergeMessages(DEFAULT_FILTER_MESSAGES[locale], overrides);
}
