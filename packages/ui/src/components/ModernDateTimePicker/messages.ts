import type { ModernLocale } from "../../provider/messages";

export interface ModernDateTimePickerMessages {
  selectTime: string;
  quickPick: string;
  hour: string;
  minute: string;
  ampm: string;
  start: string;
  end: string;
  clear: string;
  today: string;
  done: string;
  cancel: string;
  save: string;
  selected: string;
  none: string;
  prevMonth: string;
  nextMonth: string;
  prevYear: string;
  nextYear: string;
  monthLabel: string;
  yearInput: string;
  prevYears: string;
  nextYears: string;
  placeholderDate: string;
  placeholderTime: string;
  placeholderDateTime: string;
  placeholderRange: string;
  now: string;
  todayEnd: string;
  tomorrow9: string;
  plus3: string;
  plus7: string;
  endOfMonth: string;
  increase: string;
  decrease: string;
  todayState: string;
  selectedState: string;
  rangeStart: string;
  rangeEnd: string;
  inRange: string;
  required: string;
}

export const DEFAULT_DATETIME_PICKER_MESSAGES: Record<ModernLocale, ModernDateTimePickerMessages> =
  {
    vi: {
      selectTime: "Thiết lập Thời gian",
      quickPick: "Chọn nhanh",
      hour: "Giờ",
      minute: "Phút",
      ampm: "AM/PM",
      start: "Khởi đầu",
      end: "Kết thúc",
      clear: "Xóa trắng",
      today: "Hôm nay",
      done: "Hoàn tất",
      cancel: "Hủy bỏ",
      save: "Lưu lại",
      selected: "Đã chọn",
      none: "Chưa thiết lập",
      prevMonth: "Tháng trước",
      nextMonth: "Tháng tiếp theo",
      prevYear: "Năm trước",
      nextYear: "Năm sau",
      monthLabel: "Tháng {n}",
      yearInput: "Gõ năm",
      prevYears: "20 năm trước",
      nextYears: "20 năm sau",
      placeholderDate: "Vui lòng chọn ngày",
      placeholderTime: "Vui lòng chọn giờ",
      placeholderDateTime: "Vui lòng chọn ngày và giờ",
      placeholderRange: "Lựa chọn khoảng thời gian",
      now: "Ngay bây giờ",
      todayEnd: "Cuối ngày hôm nay (23:59)",
      tomorrow9: "9:00 sáng mai",
      plus3: "3 ngày nữa",
      plus7: "1 tuần nữa (7 ngày)",
      endOfMonth: "Ngày cuối cùng của tháng",
      increase: "Tăng {field}",
      decrease: "Giảm {field}",
      todayState: "hôm nay",
      selectedState: "đã chọn",
      rangeStart: "bắt đầu khoảng",
      rangeEnd: "kết thúc khoảng",
      inRange: "trong khoảng",
      required: "Bắt buộc",
    },
    en: {
      selectTime: "Select time",
      quickPick: "Quick pick",
      hour: "Hour",
      minute: "Minute",
      ampm: "AM/PM",
      start: "Start",
      end: "End",
      clear: "Clear",
      today: "Today",
      done: "Done",
      cancel: "Cancel",
      save: "Save",
      selected: "Selected",
      none: "Not set",
      prevMonth: "Previous month",
      nextMonth: "Next month",
      prevYear: "Previous year",
      nextYear: "Next year",
      monthLabel: "{name}",
      yearInput: "Type a year",
      prevYears: "Previous 20 years",
      nextYears: "Next 20 years",
      placeholderDate: "Pick a date",
      placeholderTime: "Pick a time",
      placeholderDateTime: "Pick date & time",
      placeholderRange: "Pick a date range",
      now: "Now",
      todayEnd: "Today 23:59",
      tomorrow9: "Tomorrow 9:00",
      plus3: "+3 days",
      plus7: "+7 days",
      endOfMonth: "End of month",
      increase: "Increase {field}",
      decrease: "Decrease {field}",
      todayState: "today",
      selectedState: "selected",
      rangeStart: "range start",
      rangeEnd: "range end",
      inRange: "in range",
      required: "Required",
    },
  };

export function resolveDateTimePickerMessages(
  locale: ModernLocale,
  overrides?: Partial<ModernDateTimePickerMessages>,
): ModernDateTimePickerMessages {
  const base = DEFAULT_DATETIME_PICKER_MESSAGES[locale];
  if (!overrides) return base;
  const merged = { ...base };
  for (const key of Object.keys(overrides) as Array<keyof ModernDateTimePickerMessages>) {
    const val = overrides[key];
    if (val !== undefined) merged[key] = val;
  }
  return merged;
}
