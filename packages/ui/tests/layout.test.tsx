import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import PlusIcon from "../src/icons/PlusIcon";
import { ModernBreadcrumb } from "../src/components/ModernBreadcrumb";
import { ModernButton } from "../src/components/ModernButton";
import { ModernPanel } from "../src/components/ModernPanel";
import { ModernText } from "../src/components/ModernText";

describe("ModernText", () => {
  it("maps headings to h1-h6, captions to span, and everything else to p", () => {
    const { container } = render(
      <div>
        <ModernText variant="h1">H1</ModernText>
        <ModernText variant="h2">H2</ModernText>
        <ModernText variant="h3">H3</ModernText>
        <ModernText variant="h4">H4</ModernText>
        <ModernText variant="h5">H5</ModernText>
        <ModernText variant="h6">H6</ModernText>
        <ModernText variant="caption">Caption</ModernText>
        <ModernText variant="caption1">Caption1</ModernText>
        <ModernText variant="caption2">Caption2</ModernText>
        <ModernText variant="caption3">Caption3</ModernText>
        <ModernText variant="subtitle1">Sub1</ModernText>
        <ModernText variant="body1">Body1</ModernText>
        <ModernText variant="body2" as="div">
          Override
        </ModernText>
      </div>,
    );

    expect(screen.getByText("H1").tagName).toBe("H1");
    expect(screen.getByText("H2").tagName).toBe("H2");
    expect(screen.getByText("H3").tagName).toBe("H3");
    expect(screen.getByText("H4").tagName).toBe("H4");
    expect(screen.getByText("H5").tagName).toBe("H5");
    expect(screen.getByText("H6").tagName).toBe("H6");
    expect(screen.getByText("Caption").tagName).toBe("SPAN");
    expect(screen.getByText("Caption1").tagName).toBe("SPAN");
    expect(screen.getByText("Caption2").tagName).toBe("SPAN");
    expect(screen.getByText("Caption3").tagName).toBe("SPAN");
    expect(screen.getByText("Sub1").tagName).toBe("P");
    expect(screen.getByText("Body1").tagName).toBe("P");
    expect(screen.getByText("Override").tagName).toBe("DIV");
    expect(container).toBeTruthy();
  });
});

describe("ModernPanel", () => {
  it("names the section by its title unless the app supplies a label or changes the element", () => {
    render(
      <div>
        <ModernPanel title="Gói học">Nội dung</ModernPanel>
        <ModernPanel title="Khác" aria-label="Nhãn riêng">
          Nội dung
        </ModernPanel>
        <ModernPanel title="Div" as="div">
          Nội dung
        </ModernPanel>
      </div>,
    );

    expect(screen.getByRole("region", { name: "Gói học" })).toBeTruthy();
    expect(screen.getByRole("region", { name: "Nhãn riêng" })).toBeTruthy();
    expect(screen.getByText("Div").closest("div[aria-labelledby]")).toBeNull();
  });
});

describe("ModernBreadcrumb", () => {
  it("marks the last item as aria-current and prefers onClick over href", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();

    render(
      <ModernBreadcrumb
        items={[
          { label: "Trang chủ", href: "/" },
          { label: "Khoá học", href: "/courses", onClick },
          { label: "Đại số" },
        ]}
      />,
    );

    expect(screen.getByRole("navigation", { name: "Đường dẫn" })).toBeTruthy();
    expect(screen.getByRole("link", { name: "Trang chủ" }).getAttribute("href")).toBe("/");
    const guarded = screen.getByRole("button", { name: "Khoá học" });
    await user.click(guarded);
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(screen.getByText("Đại số").getAttribute("aria-current")).toBe("page");
  });
});

describe("ModernButton collapseLabel", () => {
  it("keeps the label in the DOM and preserves the accessible name", () => {
    render(
      <div>
        <ModernButton startIcon={<PlusIcon />} collapseLabel>
          Tạo mới
        </ModernButton>
        <ModernButton href="#create" startIcon={<PlusIcon />} collapseLabel>
          Tạo liên kết
        </ModernButton>
        <ModernButton asChild startIcon={<PlusIcon />} collapseLabel>
          <a href="#slot">Tạo slot</a>
        </ModernButton>
      </div>,
    );

    expect(screen.getByRole("button", { name: "Tạo mới" })).toBeTruthy();
    expect(screen.getByRole("link", { name: "Tạo liên kết" })).toBeTruthy();
    expect(screen.getByRole("link", { name: "Tạo slot" })).toBeTruthy();
  });
});
