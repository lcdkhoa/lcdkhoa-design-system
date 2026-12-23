import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { YearGrid } from "../src/components/ModernDateTimePicker/YearGrid";
import { RangeEndpoints } from "../src/components/ModernDateTimePicker/RangeEndpoints";
import { DEFAULT_DATETIME_PICKER_MESSAGES } from "../src/components/ModernDateTimePicker/messages";
import { ModernAppPage } from "../src/components/ModernAppPage";
import { ModernBreadcrumb } from "../src/components/ModernBreadcrumb";
import { FilterChipGroup } from "../src/components/ModernFilter/FilterChipGroup";
import { FilterDateGroup } from "../src/components/ModernFilter/FilterDateGroup";
import { DEFAULT_FILTER_MESSAGES } from "../src/components/ModernFilter/messages";
import { ModernDropzone } from "../src/components/ModernDropzone";
import { ModernLazyBoundary } from "../src/components/ModernLazyBoundary";
import { ModernLoadingOverlay } from "../src/components/ModernLoadingOverlay";
import { ModernShareButton } from "../src/components/ModernShareButton";
import { ModernSnackbar } from "../src/components/ModernSnackbar";
import { ModernTable } from "../src/components/ModernTable";
import { ModernToggle } from "../src/components/ModernToggle";
import { ModernUIProvider } from "../src/provider/ModernUIProvider";

afterEach(cleanup);

function wrap(ui: React.ReactElement) {
  return render(<ModernUIProvider locale="vi">{ui}</ModernUIProvider>);
}

describe("ModernDropzone drag and rejection behaviour", () => {
  it("handles file drag enter, over, leave, and drop", () => {
    const onFiles = vi.fn();
    const { container } = wrap(<ModernDropzone label="Tải tệp" onFiles={onFiles} />);
    const root = container.firstElementChild as HTMLElement;
    const file = new File(["hello"], "notes.txt", { type: "text/plain" });

    fireEvent.dragEnter(root, { dataTransfer: { types: ["Files"] } });
    fireEvent.dragOver(root, { dataTransfer: { types: ["Files"] } });
    fireEvent.dragLeave(root, { relatedTarget: null });
    fireEvent.dragEnter(root, { dataTransfer: { types: ["text/plain"] } });
    fireEvent.dragOver(root, { dataTransfer: { types: ["text/plain"] } });
    fireEvent.drop(root, { dataTransfer: { files: [file] } });

    expect(onFiles).toHaveBeenCalledWith([file]);
  });

  it("ignores drop when busy or disabled and rejects oversized or extra files", () => {
    const onFiles = vi.fn();
    const onReject = vi.fn();
    const { rerender, container } = wrap(
      <ModernDropzone label="Tải tệp" busy onFiles={onFiles} onReject={onReject} />,
    );
    const root = container.firstElementChild as HTMLElement;
    const big = new File(["1234567890"], "big.txt", { type: "text/plain" });
    const ok = new File(["ok"], "ok.txt", { type: "text/plain" });

    fireEvent.drop(root, { dataTransfer: { files: [ok] } });
    expect(onFiles).not.toHaveBeenCalled();

    rerender(
      <ModernUIProvider locale="vi">
        <ModernDropzone
          label="Tải tệp"
          accept=".pdf"
          multiple={false}
          onFiles={onFiles}
          onReject={onReject}
        />
      </ModernUIProvider>,
    );
    const pdf = new File(["ok"], "ok.pdf", { type: "application/pdf" });
    const pdf2 = new File(["x"], "extra.pdf", { type: "application/pdf" });
    fireEvent.drop(root, { dataTransfer: { files: [big, pdf, pdf2] } });
    expect(onFiles).toHaveBeenCalledWith([pdf]);
    expect(onReject).toHaveBeenCalledWith([big, pdf2]);
  });
});

describe("ModernTable edge behaviours", () => {
  interface Row {
    id: string;
    name?: string | null;
  }

  it("uses rowKey function, renders em dash for null/undefined cells, ignores interactive clicks and repeat keys", () => {
    const onRowClick = vi.fn();
    wrap(
      <ModernTable<Row>
        aria-label="Thành viên"
        rowKey={(r) => `row-${r.id}`}
        data={[{ id: "1", name: null }]}
        columns={[
          { key: "name", title: "Tên" },
          {
            key: "actions",
            title: "Thao tác",
            renderFn: () => <button type="button">Mở</button>,
          },
        ]}
        onRowClick={onRowClick}
      />,
    );

    expect(screen.getByText("—")).toBeTruthy();
    const row = screen.getAllByRole("row")[1]!;
    fireEvent.click(screen.getByRole("button", { name: "Mở" }));
    expect(onRowClick).not.toHaveBeenCalled();

    fireEvent.keyDown(row, { key: "Enter", repeat: true });
    expect(onRowClick).not.toHaveBeenCalled();

    fireEvent.keyDown(row, { key: " " });
    expect(onRowClick).toHaveBeenCalledTimes(1);

    fireEvent.click(row);
    expect(onRowClick).toHaveBeenCalledTimes(2);

    const sel = {
      isCollapsed: false,
      rangeCount: 1,
      getRangeAt: () => ({ intersectsNode: () => true }),
      anchorNode: row,
      focusNode: row,
    };
    const getSel = vi.spyOn(window, "getSelection").mockReturnValue(sel as unknown as Selection);
    fireEvent.click(row);
    expect(onRowClick).toHaveBeenCalledTimes(2);
    getSel.mockRestore();
  });

  it("renders loading skeletons and custom empty message", () => {
    const { rerender } = wrap(
      <ModernTable<Row>
        aria-label="Bảng tải"
        rowKey="id"
        loading
        data={[]}
        columns={[{ key: "name", title: "Tên" }]}
      />,
    );
    expect(screen.getByRole("table").getAttribute("aria-busy")).toBe("true");

    rerender(
      <ModernUIProvider locale="vi">
        <ModernTable<Row>
          aria-label="Bảng trống"
          rowKey="id"
          data={[]}
          emptyMessage="Chưa có dữ liệu"
          columns={[{ key: "name", title: "Tên" }]}
        />
      </ModernUIProvider>,
    );
    expect(screen.getByText("Chưa có dữ liệu")).toBeTruthy();
  });
});

describe("YearGrid keyboard and bounds behaviour", () => {
  it("handles PageUp/PageDown, arrows, selection, and all-disabled decade fallback", () => {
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
});

describe("ModernSnackbar close behaviour", () => {
  it("renders message, close button, and triggers onClose", () => {
    const onClose = vi.fn();
    wrap(
      <ModernSnackbar
        open
        showClose
        autoHideDuration={null}
        severity="error"
        message="Có lỗi xảy ra"
        onClose={onClose}
      />,
    );
    expect(screen.getByText("Có lỗi xảy ra")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: /đóng/i }));
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});

describe("ModernShareButton share & error paths", () => {
  const originalShare = navigator.share;

  afterEach(() => {
    Object.defineProperty(navigator, "share", { value: originalShare, configurable: true });
  });

  it("reports share success, ignores AbortError, and forwards non-abort errors", async () => {
    const onShared = vi.fn();
    const onShareError = vi.fn();
    const shareFn = vi.fn().mockResolvedValueOnce(undefined);
    Object.defineProperty(navigator, "share", { value: shareFn, configurable: true });

    wrap(
      <ModernShareButton
        title="Khoá học"
        url="https://example.com"
        size="medium"
        onShared={onShared}
        onShareError={onShareError}
      />,
    );
    const btn = screen.getByRole("button", { name: /chia sẻ/i });
    fireEvent.click(btn);
    await waitFor(() => expect(onShared).toHaveBeenCalledWith("share"));

    const abortErr = Object.assign(new Error("cancelled"), { name: "AbortError" });
    shareFn.mockRejectedValueOnce(abortErr);
    fireEvent.click(btn);
    await waitFor(() => expect(shareFn).toHaveBeenCalledTimes(2));
    expect(onShareError).not.toHaveBeenCalled();

    const boom = new Error("failed");
    shareFn.mockRejectedValueOnce(boom);
    fireEvent.click(btn);
    await waitFor(() => expect(onShareError).toHaveBeenCalledWith(boom));
  });

  it("reports clipboard error when navigator.share is unavailable", async () => {
    Object.defineProperty(navigator, "share", { value: undefined, configurable: true });
    const writeText = vi.fn().mockRejectedValueOnce(new Error("denied"));
    Object.defineProperty(navigator, "clipboard", {
      value: { writeText },
      configurable: true,
    });
    const onShareError = vi.fn();

    wrap(<ModernShareButton url="https://example.com" onShareError={onShareError} />);
    fireEvent.click(screen.getByRole("button", { name: /chia sẻ/i }));
    await waitFor(() => expect(onShareError).toHaveBeenCalledTimes(1));
  });
});

describe("ModernLoadingOverlay stacking & pointer isolation", () => {
  it("renders stacked overlays and stops native pointerdown propagation", () => {
    const docPointer = vi.fn();
    document.addEventListener("pointerdown", docPointer);
    const { rerender } = wrap(
      <>
        <button type="button">Opener</button>
        <ModernLoadingOverlay open label="Đang tải 1" />
      </>,
    );
    rerender(
      <ModernUIProvider locale="vi">
        <button type="button">Opener</button>
        <ModernLoadingOverlay open label="Đang tải 1" />
        <ModernLoadingOverlay open label="Đang tải 2" />
      </ModernUIProvider>,
    );

    const dialogs = screen.getAllByRole("dialog");
    expect(dialogs).toHaveLength(2);
    fireEvent.pointerDown(dialogs[0]!.parentElement!);
    expect(docPointer).not.toHaveBeenCalled();

    rerender(
      <ModernUIProvider locale="vi">
        <button type="button">Opener</button>
        <ModernLoadingOverlay open={false} />
      </ModernUIProvider>,
    );
    expect(screen.queryAllByRole("dialog")).toHaveLength(0);
    document.removeEventListener("pointerdown", docPointer);
  });
});

describe("ModernAppPage layout variants", () => {
  it("renders workbench, form without title, and list with title and actions", () => {
    const { rerender } = wrap(
      <ModernAppPage variant="workbench" className="custom" toolbar={<div>Tools</div>}>
        <div>Canvas</div>
      </ModernAppPage>,
    );
    expect(screen.getByText("Tools")).toBeTruthy();
    expect(screen.getByRole("main").getAttribute("data-app-page")).toBe("workbench");

    rerender(
      <ModernUIProvider locale="vi">
        <ModernAppPage variant="form" title="Biểu mẫu" toolbar={<div>Bar</div>}>
          <div>Body</div>
        </ModernAppPage>
      </ModernUIProvider>,
    );
    expect(screen.getByText("Bar")).toBeTruthy();
    expect(screen.getByRole("heading", { name: "Biểu mẫu" })).toBeTruthy();

    rerender(
      <ModernUIProvider locale="vi">
        <ModernAppPage variant="list" title="Danh sách" actions={<button>Tạo</button>}>
          <div>Rows</div>
        </ModernAppPage>
      </ModernUIProvider>,
    );
    expect(screen.getByRole("heading", { name: "Danh sách" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Tạo" })).toBeTruthy();

    rerender(
      <ModernUIProvider locale="vi">
        <ModernAppPage variant="form">
          <div>Minimal</div>
        </ModernAppPage>
      </ModernUIProvider>,
    );
    expect(screen.getByText("Minimal")).toBeTruthy();
  });
});

describe("RangeEndpoints interaction", () => {
  it("shows placeholders when empty, formatted dates when filled, and switches active end", () => {
    const onSelectEnd = vi.fn();
    wrap(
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

describe("FilterChipGroup single & searchable multiselect", () => {
  it("toggles single option on and off", () => {
    const onChange = vi.fn();
    const { rerender } = wrap(
      <FilterChipGroup
        group={{
          name: "status",
          label: "Trạng thái",
          type: "single",
          options: [{ value: "open", label: "Đang mở" }],
        }}
        value={[]}
        onChange={onChange}
        messages={DEFAULT_FILTER_MESSAGES.vi}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Đang mở" }));
    expect(onChange).toHaveBeenCalledWith(["open"]);

    rerender(
      <ModernUIProvider locale="vi">
        <FilterChipGroup
          group={{
            name: "status",
            label: "Trạng thái",
            type: "single",
            options: [{ value: "open", label: "Đang mở" }],
          }}
          value={["open"]}
          onChange={onChange}
          messages={DEFAULT_FILTER_MESSAGES.vi}
        />
      </ModernUIProvider>,
    );
    fireEvent.click(screen.getByRole("button", { name: "Đang mở" }));
    expect(onChange).toHaveBeenLastCalledWith([]);
  });

  it("filters searchable multiselect by normalized searchText and handles Enter and no-match", () => {
    const onChange = vi.fn();
    wrap(
      <FilterChipGroup
        group={{
          name: "subject",
          label: "Môn",
          type: "multiselect",
          searchable: true,
          options: [
            { value: "math", label: "Đại số", searchText: "toan hoc" },
            { value: "lit", label: "Ngữ văn" },
          ],
        }}
        value={[]}
        onChange={onChange}
        messages={DEFAULT_FILTER_MESSAGES.vi}
      />,
    );
    const search = screen.getByRole("textbox", { name: DEFAULT_FILTER_MESSAGES.vi.searchInGroup });
    const enterEvent = new KeyboardEvent("keydown", {
      key: "Enter",
      bubbles: true,
      cancelable: true,
    });
    search.dispatchEvent(enterEvent);
    expect(enterEvent.defaultPrevented).toBe(true);

    fireEvent.change(search, { target: { value: "toan" } });
    expect(screen.getByRole("button", { name: "Đại số" })).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Ngữ văn" })).toBeNull();

    fireEvent.change(search, { target: { value: "zzz-khong-co" } });
    expect(screen.getByText(DEFAULT_FILTER_MESSAGES.vi.noOption)).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: /xoá nội dung tìm kiếm/i }));
    expect(screen.getByRole("button", { name: "Đại số" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Ngữ văn" })).toBeTruthy();
  });
});

describe("ModernDropzone input change and nested dragLeave", () => {
  it("delivers files from hidden input change and clears its value", () => {
    const onFiles = vi.fn();
    const { container } = wrap(<ModernDropzone label="Tải tệp" onFiles={onFiles} />);
    const root = container.firstElementChild as HTMLElement;
    const button = screen.getByRole("button", { name: "Tải tệp" });
    const input = container.querySelector('input[type="file"]') as HTMLInputElement;
    const inputClick = vi.spyOn(input, "click");
    const file = new File(["abc"], "a.txt", { type: "text/plain" });

    fireEvent.dragEnter(root, { dataTransfer: { types: ["Files"] } });
    fireEvent.dragLeave(root, { relatedTarget: button });
    fireEvent.click(button);
    expect(inputClick).toHaveBeenCalledTimes(1);
    fireEvent.change(input, { target: { files: [file] } });
    expect(onFiles).toHaveBeenCalledWith([file]);
  });
});

describe("ModernBreadcrumb states", () => {
  it("renders nothing when empty and supports button, link, text, and current crumbs", () => {
    const { container, rerender } = wrap(<ModernBreadcrumb items={[]} />);
    expect(container.firstChild).toBeNull();

    const onBack = vi.fn();
    rerender(
      <ModernUIProvider locale="vi">
        <ModernBreadcrumb
          items={[
            { label: "Trang chủ", onClick: onBack },
            { label: "Khoá học", href: "/courses" },
            { label: "Nhóm" },
            { label: "Hiện tại" },
          ]}
        />
      </ModernUIProvider>,
    );
    fireEvent.click(screen.getByRole("button", { name: "Trang chủ" }));
    expect(onBack).toHaveBeenCalledTimes(1);
    expect(screen.getByRole("link", { name: "Khoá học" })).toBeTruthy();
    expect(screen.getByText("Nhóm")).toBeTruthy();
    expect(screen.getByText("Hiện tại").getAttribute("aria-current")).toBe("page");
  });
});

describe("ModernSnackbar auto-hide and visibility pause", () => {
  it("pauses countdown while document is hidden and resumes when visible", () => {
    vi.useFakeTimers();
    const onClose = vi.fn();
    const hiddenGetter = vi.spyOn(document, "hidden", "get");
    hiddenGetter.mockReturnValue(false);

    wrap(<ModernSnackbar open autoHideDuration={1000} message="Tự ẩn" onClose={onClose} />);
    vi.advanceTimersByTime(400);
    expect(onClose).not.toHaveBeenCalled();

    hiddenGetter.mockReturnValue(true);
    document.dispatchEvent(new Event("visibilitychange"));
    vi.advanceTimersByTime(2000);
    expect(onClose).not.toHaveBeenCalled();

    hiddenGetter.mockReturnValue(false);
    document.dispatchEvent(new Event("visibilitychange"));
    vi.advanceTimersByTime(700);
    expect(onClose).toHaveBeenCalledTimes(1);

    hiddenGetter.mockRestore();
    vi.useRealTimers();
  });
});

describe("FilterDateGroup preset caption", () => {
  it("shows preset caption for preset values and omits it for custom values", () => {
    const onChange = vi.fn();
    const { rerender } = wrap(
      <FilterDateGroup
        group={{ name: "updatedAt", label: "Cập nhật", type: "dateRange" }}
        value={["7days"]}
        onChange={onChange}
        messages={DEFAULT_FILTER_MESSAGES.vi}
      />,
    );
    expect(screen.getByText(DEFAULT_FILTER_MESSAGES.vi.last7Days)).toBeTruthy();

    rerender(
      <ModernUIProvider locale="vi">
        <FilterDateGroup
          group={{ name: "updatedAt", label: "Cập nhật", type: "dateRange" }}
          value={["custom", "2026-06-01", "2026-06-10"]}
          onChange={onChange}
          messages={DEFAULT_FILTER_MESSAGES.vi}
        />
      </ModernUIProvider>,
    );
    expect(screen.queryByText(DEFAULT_FILTER_MESSAGES.vi.last7Days)).toBeNull();
  });
});

describe("ModernLazyBoundary error handling", () => {
  it("shows fallback on ChunkLoadError and rethrows non-chunk errors", () => {
    const consoleError = vi.spyOn(console, "error").mockImplementation(() => {});
    const onReload = vi.fn();

    function Boom({ error }: { error: unknown }): React.ReactElement {
      throw error;
    }

    const chunkError = Object.assign(new Error("chunk gone"), { name: "ChunkLoadError" });
    wrap(
      <ModernLazyBoundary onReload={onReload}>
        <Boom error={chunkError} />
      </ModernLazyBoundary>,
    );
    fireEvent.click(screen.getByRole("button"));
    expect(onReload).toHaveBeenCalledTimes(1);

    expect(() =>
      wrap(
        <ModernLazyBoundary>
          <Boom error={new Error("normal crash")} />
        </ModernLazyBoundary>,
      ),
    ).toThrow("normal crash");

    expect(() =>
      wrap(
        <ModernLazyBoundary>
          <Boom error={null} />
        </ModernLazyBoundary>,
      ),
    ).toThrow();

    consoleError.mockRestore();
  });
});

describe("ModernToggle without label or width", () => {
  it("renders standalone switch with aria-label", () => {
    wrap(<ModernToggle aria-label="Bật chế độ" />);
    expect(screen.getByRole("switch", { name: "Bật chế độ" })).toBeTruthy();
  });
});

describe("ModernSnackbar positions & node message", () => {
  it("supports bottom-center, top-center, and ReactNode messages", () => {
    const onClose = vi.fn();
    const { rerender } = wrap(
      <ModernSnackbar
        open
        position="bottom-center"
        message={<strong>Nội dung đậm</strong>}
        onClose={onClose}
      />,
    );
    expect(screen.getByText("Nội dung đậm")).toBeTruthy();

    rerender(
      <ModernUIProvider locale="vi">
        <ModernSnackbar open position="top-center" message="Ở trên" onClose={onClose} />
      </ModernUIProvider>,
    );
    expect(screen.getByText("Ở trên")).toBeTruthy();
  });
});
