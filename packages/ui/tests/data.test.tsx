import { useState } from "react";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ModernUIProvider, useModernUI } from "../src/provider/ModernUIProvider";
import { resolvePaginationMessages } from "../src/components/ModernPagination/messages";
import { resolveFilterMessages } from "../src/provider/filterMessages";
import { ModernTabs } from "../src/components/ModernTabs";
import { ModernPagination } from "../src/components/ModernPagination";
import { ModernTable } from "../src/components/ModernTable";
import { ModernMenu } from "../src/components/ModernMenu";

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

  it("selects nothing when value matches no item", () => {
    render(
      <ModernTabs
        aria-label="Mục"
        value="missing"
        onChange={() => {}}
        items={[
          { value: "a", label: "A", disabled: true },
          { value: "b", label: "B" },
        ]}
      />,
    );

    for (const tab of screen.getAllByRole("tab")) {
      expect(tab.getAttribute("aria-selected")).toBe("false");
    }
    expect(screen.getByRole("tab", { name: "B" }).getAttribute("tabindex")).toBe("0");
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
