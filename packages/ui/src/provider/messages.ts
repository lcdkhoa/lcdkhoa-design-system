import type { ModernDateTimePickerMessages } from "../components/ModernDateTimePicker/messages";
import type { ModernFilterMessages } from "../components/ModernFilter/messages";
import type { ModernPaginationMessages } from "../components/ModernPagination/messages";

export type ModernLocale = "vi" | "en";

export interface ModernMessages {
  close: string;
  copy: string;
  copied: string;
  share: string;
  linkCopied: string;
  remove: string;
  loading: string;
  progress: string;
  unsaved: string;
  savedAt: string;
  synced: string;
  moreInfo: string;
  moreInfoAbout: string;
  togglePassword: string;
  clearSearch: string;
  locked: string;
  notifications: string;
  breadcrumb: string;
  noData: string;
  loadFailed: string;
  reloadPage: string;
  dateTimePicker?: Partial<ModernDateTimePickerMessages>;
  pagination?: Partial<ModernPaginationMessages>;
  filter?: Partial<ModernFilterMessages>;
}

export const DEFAULT_MESSAGES: Record<ModernLocale, ModernMessages> = {
  vi: {
    close: "Đóng",
    copy: "Sao chép",
    copied: "Đã chép!",
    share: "Chia sẻ",
    linkCopied: "Đã chép liên kết",
    remove: "Xoá {label}",
    loading: "Đang xử lý…",
    progress: "Tiến độ",
    unsaved: "Cảnh báo: Có thay đổi chưa lưu",
    savedAt: "Đã lưu lúc {time}",
    synced: "Dữ liệu đã đồng bộ",
    moreInfo: "Thông tin thêm",
    moreInfoAbout: "Thông tin thêm về {field}",
    togglePassword: "Hiện hoặc ẩn mật khẩu",
    clearSearch: "Xoá nội dung tìm kiếm",
    locked: "Đã khoá",
    notifications: "Thông báo",
    breadcrumb: "Đường dẫn",
    noData: "Chưa có dữ liệu",
    loadFailed: "Chưa tải được phần này. Hãy kiểm tra kết nối rồi tải lại trang.",
    reloadPage: "Tải lại trang",
  },
  en: {
    close: "Close",
    copy: "Copy",
    copied: "Copied!",
    share: "Share",
    linkCopied: "Link copied",
    remove: "Remove {label}",
    loading: "Processing…",
    progress: "Progress",
    unsaved: "Unsaved changes",
    savedAt: "Saved at {time}",
    synced: "Synced",
    moreInfo: "More information",
    moreInfoAbout: "More information about {field}",
    togglePassword: "Show or hide password",
    clearSearch: "Clear search",
    locked: "Locked",
    notifications: "Notifications",
    breadcrumb: "Breadcrumb",
    noData: "No data yet",
    loadFailed: "This part could not be loaded. Check your connection, then reload the page.",
    reloadPage: "Reload page",
  },
};

export function resolveLocale(locale: unknown): ModernLocale {
  return locale === "en" ? "en" : "vi";
}
