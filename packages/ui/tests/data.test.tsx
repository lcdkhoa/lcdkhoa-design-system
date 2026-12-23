import { useState } from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ModernUIProvider, useModernUI } from "../src/provider/ModernUIProvider";
import { resolvePaginationMessages } from "../src/components/ModernPagination/messages";
import { resolveFilterMessages } from "../src/components/ModernFilter/messages";
import { FilterChipGroup } from "../src/components/ModernFilter/FilterChipGroup";
import { FilterDateGroup } from "../src/components/ModernFilter/FilterDateGroup";
import { ModernTabs } from "../src/components/ModernTabs";
import { ModernPagination } from "../src/components/ModernPagination";
import { ModernTable } from "../src/components/ModernTable";
import { ModernMenu } from "../src/components/ModernMenu";
import {
  ModernFilter,
  type ModernFilterGroup,
  type ModernFilterValues,
} from "../src/components/ModernFilter";

afterEach(cleanup);

function NavigateProbe() {
  const { navigate } = useModernUI();
  return (
    <button type="button" onClick={() => navigate("/target")}>
      go
    </button>
  );
}

describe("ModernUIProvider data additions", () => {
  it("inherits navigate in nested providers", () => {
    const outerNavigate = vi.fn();
    render(
      <ModernUIProvider navigate={outerNavigate}>
        <ModernUIProvider locale="en">
          <NavigateProbe />
        </ModernUIProvider>
      </ModernUIProvider>,
    );
    screen.getByRole("button", { name: "go" }).click();
    expect(outerNavigate).toHaveBeenCalledTimes(1);
    expect(outerNavigate).toHaveBeenCalledWith("/target");
  });

  it("ignores undefined message overrides", () => {
    const pagination = resolvePaginationMessages("vi", { prev: undefined, next: "Tiếp" });
    expect(pagination.prev).toBe("Trước");
    expect(pagination.next).toBe("Tiếp");

    const filter = resolveFilterMessages("en", { apply: undefined, reset: "Clear all" });
    expect(filter.apply).toBe("Apply");
    expect(filter.reset).toBe("Clear all");
  });
});

describe("ModernTabs", () => {
  it("moves focus with arrow keys without calling onChange, activates on Enter with numeric value, and skips disabled tabs", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(
      <ModernTabs
        aria-label="Mục"
        value={1}
        onChange={onChange}
        items={[
          { value: 1, label: "Một" },
          { value: 2, label: "Khoá", disabled: true },
          { value: 3, label: "Ba" },
        ]}
      />,
    );

    const first = screen.getByRole("tab", { name: "Một" });
    const third = screen.getByRole("tab", { name: "Ba" });
    await user.click(first);
    expect(onChange).not.toHaveBeenCalled();

    await user.keyboard("{ArrowRight}");
    expect(document.activeElement).toBe(third);
    expect(onChange).not.toHaveBeenCalled();

    await user.keyboard("{Enter}");
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange).toHaveBeenCalledWith(3);

    await user.keyboard(" ");
    expect(onChange).toHaveBeenCalledTimes(2);
    expect(onChange).toHaveBeenLastCalledWith(3);
  });

  it("calls onChange once when element.click() is called on an inactive tab", () => {
    const onChange = vi.fn();
    render(
      <ModernTabs
        aria-label="Mục"
        value="a"
        onChange={onChange}
        items={[
          { value: "a", label: "A" },
          { value: "b", label: "B" },
        ]}
      />,
    );

    screen.getByRole("tab", { name: "B" }).click();
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange).toHaveBeenCalledWith("b");
  });

  it("omits aria-controls without children and links only the selected tab with children", () => {
    const { rerender } = render(
      <ModernTabs<string | number>
        aria-label="Mục"
        value={1}
        onChange={() => {}}
        items={[
          { value: 1, label: "Số" },
          { value: "1", label: "Chuỗi" },
        ]}
      />,
    );

    expect(screen.queryByRole("tabpanel")).toBeNull();
    for (const tab of screen.getAllByRole("tab")) {
      expect(tab.hasAttribute("aria-controls")).toBe(false);
    }

    rerender(
      <ModernTabs<string | number>
        aria-label="Mục"
        value={1}
        onChange={() => {}}
        items={[
          { value: 1, label: "Số" },
          { value: "1", label: "Chuỗi" },
        ]}
      >
        <div>Nội dung</div>
      </ModernTabs>,
    );

    const panel = screen.getByRole("tabpanel");
    const numTab = screen.getByRole("tab", { name: "Số" });
    const strTab = screen.getByRole("tab", { name: "Chuỗi" });
    expect(numTab.getAttribute("aria-selected")).toBe("true");
    expect(strTab.getAttribute("aria-selected")).toBe("false");
    expect(numTab.getAttribute("aria-controls")).toBe(panel.id);
    expect(strTab.hasAttribute("aria-controls")).toBe(false);
  });

  it("names the tabpanel even when the tab value contains spaces", () => {
    render(
      <ModernTabs
        aria-label="Lọc"
        value="Tất cả"
        onChange={() => {}}
        items={[
          { value: "Tất cả", label: "Tất cả" },
          { value: "Đang học", label: "Đang học" },
        ]}
      >
        <div>Nội dung tất cả</div>
      </ModernTabs>,
    );

    expect(screen.getByRole("tabpanel", { name: "Tất cả" })).toBeTruthy();
  });

  it("selects nothing when value matches no item, enters first enabled tab and leaves on next Tab", async () => {
    const user = userEvent.setup();
    render(
      <div>
        <ModernTabs
          aria-label="Mục"
          value="missing"
          onChange={() => {}}
          items={[
            { value: "a", label: "A", disabled: true },
            { value: "b", label: "B" },
            { value: "c", label: "C" },
          ]}
        />
        <button type="button">Sau</button>
      </div>,
    );

    const tabs = screen.getAllByRole("tab");
    for (const tab of tabs) {
      expect(tab.getAttribute("aria-selected")).toBe("false");
    }

    await user.tab();
    expect(document.activeElement).toBe(screen.getByRole("tab", { name: "B" }));

    await user.keyboard("{ArrowRight}");
    expect(document.activeElement).toBe(screen.getByRole("tab", { name: "C" }));

    await user.tab();
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Sau" }));
  });
});

describe("ModernPagination", () => {
  it("preserves params, keeps page 1 clean, and keeps pageSize when defaultPageSize is omitted", () => {
    render(
      <ModernPagination
        page={2}
        pageSize={20}
        total={100}
        basePath="/students"
        params={{ q: "an" }}
        pageSizeOptions={[10, 20, 50]}
      />,
    );

    const page1 = screen.getByRole("link", { name: "Tới trang 1" });
    expect(page1.getAttribute("href")).toBe("/students?q=an&pageSize=20");

    const page3 = screen.getByRole("link", { name: "Tới trang 3" });
    expect(page3.getAttribute("href")).toBe("/students?q=an&page=3&pageSize=20");
  });

  it("uses href='?' for page 1 when basePath and params are empty", () => {
    render(<ModernPagination page={2} pageSize={10} total={30} />);

    const page1 = screen.getByRole("link", { name: "Tới trang 1" });
    expect(page1.getAttribute("href")).toBe("?");
  });

  it("omits pageSize when it equals defaultPageSize and shows unknown pageSize", () => {
    render(
      <ModernPagination
        page={1}
        pageSize={15}
        total={60}
        basePath="/students"
        pageSizeOptions={[10, 20, 50]}
        defaultPageSize={10}
      />,
    );

    expect(screen.getByRole("combobox", { name: "Dòng / trang" }).textContent).toContain("15 dòng");
    expect(screen.getByRole("link", { name: "Tới trang 2" }).getAttribute("href")).toBe(
      "/students?page=2&pageSize=15",
    );
  });

  it("calls navigate on page size change in link mode", async () => {
    const user = userEvent.setup();
    const navigate = vi.fn();
    render(
      <ModernUIProvider navigate={navigate}>
        <ModernPagination
          page={3}
          pageSize={10}
          total={100}
          basePath="/students"
          params={{ q: "binh" }}
          pageSizeOptions={[10, 20, 50]}
          defaultPageSize={10}
        />
      </ModernUIProvider>,
    );

    await user.click(screen.getByRole("combobox", { name: "Dòng / trang" }));
    await user.click(screen.getByRole("option", { name: "20 dòng" }));
    expect(navigate).toHaveBeenCalledTimes(1);
    expect(navigate).toHaveBeenCalledWith("/students?q=binh&pageSize=20");
  });

  it("keeps focus inside nav when pressing Next up to the last page in client mode", async () => {
    const user = userEvent.setup();
    function Harness() {
      const [page, setPage] = useState(1);
      return <ModernPagination page={page} pageSize={10} total={20} onPageChange={setPage} />;
    }
    render(<Harness />);

    const nav = screen.getByRole("navigation", { name: "Phân trang" });
    const nextBtn = screen.getByRole("button", { name: "Sau" });
    await user.click(nextBtn);
    expect(nextBtn.getAttribute("aria-disabled")).toBe("true");
    expect(nav.contains(document.activeElement)).toBe(true);
    expect(screen.getByRole("button", { name: "Trang 2, đang xem" })).toBeTruthy();
  });
});

describe("ModernTable", () => {
  it("ignores clicks and Enter on buttons and menu items inside a clickable row, activates on row Enter once", async () => {
    const user = userEvent.setup();
    const onRowClick = vi.fn();
    const onView = vi.fn();
    const onEdit = vi.fn();

    render(
      <ModernTable
        aria-label="Thành viên"
        rowKey="id"
        data={[{ id: "1", name: "An" }]}
        onRowClick={onRowClick}
        columns={[
          { key: "name", title: "Tên" },
          {
            key: "actions",
            title: "Thao tác",
            renderFn: (row) => (
              <>
                <button type="button" onClick={onView}>
                  Xem {row.name}
                </button>
                <ModernMenu
                  trigger={<button type="button">Menu</button>}
                  items={[{ label: "Sửa", onSelect: onEdit }]}
                />
              </>
            ),
          },
        ]}
      />,
    );

    const viewBtn = screen.getByRole("button", { name: "Xem An" });
    await user.click(viewBtn);
    expect(onView).toHaveBeenCalledTimes(1);
    expect(onRowClick).not.toHaveBeenCalled();

    viewBtn.focus();
    await user.keyboard("{Enter}");
    expect(onRowClick).not.toHaveBeenCalled();

    await user.click(screen.getByRole("button", { name: "Menu" }));
    await user.click(screen.getByRole("menuitem", { name: "Sửa" }));
    expect(onEdit).toHaveBeenCalledTimes(1);
    expect(onRowClick).not.toHaveBeenCalled();

    const row = screen.getByRole("row", { name: /An/ });
    row.focus();
    await user.keyboard("{Enter}");
    expect(onRowClick).toHaveBeenCalledTimes(1);
    expect(onRowClick).toHaveBeenCalledWith({ id: "1", name: "An" });
  });

  it("keeps its header and shows noData when empty", () => {
    render(
      <ModernTable
        aria-label="Bảng rỗng"
        rowKey="id"
        data={[]}
        columns={[{ key: "name", title: "Tên" }]}
      />,
    );

    expect(screen.getByRole("columnheader", { name: "Tên" })).toBeTruthy();
    expect(screen.getByText("Chưa có dữ liệu")).toBeTruthy();
  });
});

describe("ModernFilter", () => {
  const config: ModernFilterGroup[] = [
    {
      name: "subject",
      label: "Môn học",
      type: "multiselect",
      searchable: true,
      options: [
        { value: "algebra", label: "Đại số" },
        { value: "physics", label: "Vật lý" },
      ],
    },
    {
      name: "updatedAt",
      label: "Cập nhật",
      type: "dateRange",
    },
  ];

  it("drops the draft on close and removes the key when everything is deselected", async () => {
    const user = userEvent.setup();
    const onApply = vi.fn();
    render(<ModernFilter config={config} value={{ subject: ["algebra"] }} onApply={onApply} />);

    // Open, change draft, close with Escape -> draft dropped
    await user.click(screen.getByRole("button", { name: "Bộ lọc 1" }));
    await user.click(screen.getByRole("button", { name: "Vật lý" }));
    expect(screen.getByRole("button", { name: "Vật lý" }).getAttribute("aria-pressed")).toBe(
      "true",
    );
    await user.keyboard("{Escape}");

    // Reopen -> Vật lý is not selected, Đại số is still selected
    await user.click(screen.getByRole("button", { name: "Bộ lọc 1" }));
    expect(screen.getByRole("button", { name: "Vật lý" }).getAttribute("aria-pressed")).toBe(
      "false",
    );
    await user.click(screen.getByRole("button", { name: "Đại số" }));
    await user.click(screen.getByRole("button", { name: "Áp dụng" }));

    expect(onApply).toHaveBeenCalledTimes(1);
    const next = onApply.mock.calls[0]![0] as ModernFilterValues;
    expect("subject" in next).toBe(false);
    expect(next).toEqual({});
  });

  it("applies ['7days'] from the range preset and reset calls onApply({})", async () => {
    const user = userEvent.setup();
    const onApply = vi.fn();
    const { rerender } = render(<ModernFilter config={config} value={{}} onApply={onApply} />);

    await user.click(screen.getByRole("button", { name: "Bộ lọc" }));
    await user.click(screen.getByRole("button", { name: /Từ ngày/ }));
    await user.click(screen.getByRole("button", { name: "7 ngày qua" }));
    await user.click(screen.getByRole("button", { name: "Áp dụng" }));

    expect(onApply).toHaveBeenCalledWith({ updatedAt: ["7days"] });

    rerender(<ModernFilter config={config} value={{ updatedAt: ["7days"] }} onApply={onApply} />);
    await user.click(screen.getByRole("button", { name: "Bộ lọc 1" }));
    await user.click(screen.getByRole("button", { name: "Đặt lại" }));
    expect(onApply).toHaveBeenLastCalledWith({});
  });

  it("matches Vietnamese labels without accents", async () => {
    const user = userEvent.setup();
    render(<ModernFilter config={config} value={{}} onApply={() => {}} />);

    await user.click(screen.getByRole("button", { name: "Bộ lọc" }));
    await user.type(screen.getByPlaceholderText("Tìm trong nhóm…"), "dai so");
    expect(screen.getByRole("button", { name: "Đại số" })).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Vật lý" })).toBeNull();
  });

  it("keeps focus on a selected non-matching chip after deselecting it while searching", async () => {
    const user = userEvent.setup();
    render(<ModernFilter config={config} value={{ subject: ["algebra"] }} onApply={() => {}} />);

    await user.click(screen.getByRole("button", { name: "Bộ lọc 1" }));
    await user.type(screen.getByPlaceholderText("Tìm trong nhóm…"), "vat ly");
    const algebraChip = screen.getByRole("button", { name: "Đại số" });
    await user.click(algebraChip);

    expect(algebraChip.getAttribute("aria-pressed")).toBe("false");
    expect(document.activeElement).toBe(algebraChip);
  });

  it("focuses the popup dialog itself on open", async () => {
    const user = userEvent.setup();
    render(<ModernFilter config={config} value={{}} onApply={() => {}} />);

    await user.click(screen.getByRole("button", { name: "Bộ lọc" }));
    const dialog = screen.getByRole("dialog", { name: "Bộ lọc" });
    expect(document.activeElement).toBe(dialog);
  });

  it("lets '7 ngày qua' be chosen from the first field when value is ['yesterday']", async () => {
    const user = userEvent.setup();
    const onApply = vi.fn();
    render(<ModernFilter config={config} value={{ updatedAt: ["yesterday"] }} onApply={onApply} />);

    await user.click(screen.getByRole("button", { name: "Bộ lọc 1" }));
    await user.click(screen.getByRole("button", { name: /Từ ngày/ }));
    const preset7 = screen.getByRole("button", { name: "7 ngày qua" });
    expect(preset7.hasAttribute("disabled")).toBe(false);
    await user.click(preset7);
    await user.click(screen.getByRole("button", { name: "Áp dụng" }));

    expect(onApply).toHaveBeenCalledWith({ updatedAt: ["7days"] });
  });

  it("toggles single option, filters searchable multiselect by searchText, clears search, and shows preset caption", () => {
    const onChange = vi.fn();
    const messages = resolveFilterMessages("vi");
    const { rerender } = render(
      <FilterChipGroup
        group={{
          name: "status",
          label: "Trạng thái",
          type: "single",
          options: [{ value: "open", label: "Đang mở" }],
        }}
        value={[]}
        onChange={onChange}
        messages={messages}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Đang mở" }));
    expect(onChange).toHaveBeenCalledWith(["open"]);

    rerender(
      <FilterChipGroup
        group={{
          name: "status",
          label: "Trạng thái",
          type: "single",
          options: [{ value: "open", label: "Đang mở" }],
        }}
        value={["open"]}
        onChange={onChange}
        messages={messages}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Đang mở" }));
    expect(onChange).toHaveBeenLastCalledWith([]);

    rerender(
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
        messages={messages}
      />,
    );
    const search = screen.getByRole("textbox", { name: messages.searchInGroup });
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
    expect(screen.getByText(messages.noOption)).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: /xoá nội dung tìm kiếm/i }));
    expect(screen.getByRole("button", { name: "Đại số" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Ngữ văn" })).toBeTruthy();

    rerender(
      <FilterDateGroup
        group={{ name: "updatedAt", label: "Cập nhật", type: "dateRange" }}
        value={["7days"]}
        onChange={onChange}
        messages={messages}
      />,
    );
    expect(screen.getByText(messages.last7Days)).toBeTruthy();

    rerender(
      <FilterDateGroup
        group={{ name: "updatedAt", label: "Cập nhật", type: "dateRange" }}
        value={["custom", "2026-06-01", "2026-06-10"]}
        onChange={onChange}
        messages={messages}
      />,
    );
    expect(screen.queryByText(messages.last7Days)).toBeNull();
  });
});

describe("ModernTable edge cases", () => {
  it("supports rowKey function, renders em dash for null cells, ignores repeat keys and active selections, supports Space, loading and custom empty", () => {
    const onRowClick = vi.fn();
    const { rerender } = render(
      <ModernTable<{ id: string; name?: string | null }>
        aria-label="Thành viên"
        rowKey={(r) => `row-${r.id}`}
        data={[{ id: "1", name: null }]}
        columns={[
          { key: "name", title: "Tên" },
          { key: "actions", title: "Thao tác", renderFn: () => <button type="button">Mở</button> },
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

    const sel = {
      isCollapsed: false,
      rangeCount: 1,
      getRangeAt: () => ({ intersectsNode: () => true }),
      anchorNode: row,
      focusNode: row,
    };
    const getSel = vi.spyOn(window, "getSelection").mockReturnValue(sel as unknown as Selection);
    fireEvent.click(row);
    expect(onRowClick).toHaveBeenCalledTimes(1);
    getSel.mockRestore();

    fireEvent.click(row);
    expect(onRowClick).toHaveBeenCalledTimes(2);

    rerender(
      <ModernTable<{ id: string; name?: string | null }>
        aria-label="Bảng tải"
        rowKey="id"
        loading
        data={[]}
        columns={[{ key: "name", title: "Tên" }]}
      />,
    );
    expect(screen.getByRole("table").getAttribute("aria-busy")).toBe("true");

    rerender(
      <ModernTable<{ id: string; name?: string | null }>
        aria-label="Bảng trống"
        rowKey="id"
        data={[]}
        emptyMessage="Chưa có dữ liệu"
        columns={[{ key: "name", title: "Tên" }]}
      />,
    );
    expect(screen.getByText("Chưa có dữ liệu")).toBeTruthy();
  });
});
