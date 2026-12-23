import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { ModernUIProvider, useModernUI } from "../src/provider/ModernUIProvider";
import { resolvePaginationMessages } from "../src/provider/paginationMessages";
import { resolveFilterMessages } from "../src/provider/filterMessages";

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
