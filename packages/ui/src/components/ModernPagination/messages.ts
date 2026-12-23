import { mergeMessages } from "../../internal/mergeMessages";
import type { ModernLocale } from "../../provider/messages";

export interface ModernPaginationMessages {
  label: string;
  showing: string;
  rows: string;
  rowsPerPage: string;
  prev: string;
  next: string;
  pageOf: string;
  goTo: string;
  current: string;
}

export const DEFAULT_PAGINATION_MESSAGES: Record<ModernLocale, ModernPaginationMessages> = {
  vi: {
    label: "Phân trang",
    showing: "Hiển thị {range} trên {total}",
    rows: "{n} dòng",
    rowsPerPage: "Dòng / trang",
    prev: "Trước",
    next: "Sau",
    pageOf: "Trang {page} / {pageCount}",
    goTo: "Tới trang {page}",
    current: "Trang {page}, đang xem",
  },
  en: {
    label: "Pagination",
    showing: "Showing {range} of {total}",
    rows: "{n} rows",
    rowsPerPage: "Rows / page",
    prev: "Previous",
    next: "Next",
    pageOf: "Page {page} of {pageCount}",
    goTo: "Go to page {page}",
    current: "Page {page}, current",
  },
};

export function resolvePaginationMessages(
  locale: ModernLocale,
  overrides?: Partial<ModernPaginationMessages>,
): ModernPaginationMessages {
  return mergeMessages(DEFAULT_PAGINATION_MESSAGES[locale], overrides);
}
