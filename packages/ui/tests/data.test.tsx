import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ModernUIProvider, useModernUI } from "../src/provider/ModernUIProvider";
import { resolvePaginationMessages } from "../src/provider/paginationMessages";
import { resolveFilterMessages } from "../src/provider/filterMessages";
import { ModernTabs } from "../src/components/ModernTabs";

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
