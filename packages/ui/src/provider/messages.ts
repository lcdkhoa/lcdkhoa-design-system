export type ModernLocale = "vi" | "en";

export interface ModernMessages {
  close: string;
  copy: string;
  copied: string;
  share: string;
  linkCopied: string;
  remove: string;
  loading: string;
  unsaved: string;
  savedAt: string;
  synced: string;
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
    unsaved: "Cảnh báo: Có thay đổi chưa lưu",
    savedAt: "Đã lưu lúc {time}",
    synced: "Dữ liệu đã đồng bộ",
  },
  en: {
    close: "Close",
    copy: "Copy",
    copied: "Copied!",
    share: "Share",
    linkCopied: "Link copied",
    remove: "Remove {label}",
    loading: "Processing…",
    unsaved: "Unsaved changes",
    savedAt: "Saved at {time}",
    synced: "Synced",
  },
};

export function resolveLocale(locale: unknown): ModernLocale {
  return locale === "en" ? "en" : "vi";
}
