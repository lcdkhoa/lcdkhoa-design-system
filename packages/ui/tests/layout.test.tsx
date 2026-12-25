import { Component, type ReactNode } from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import PlusIcon from "../src/icons/PlusIcon";
import { ModernAppPage } from "../src/components/ModernAppPage";
import { ModernBreadcrumb } from "../src/components/ModernBreadcrumb";
import { ModernButton } from "../src/components/ModernButton";
import { ModernLazyBoundary } from "../src/components/ModernLazyBoundary";
import { ModernMarginRow } from "../src/components/ModernMarginRow";
import { ModernPageHeader } from "../src/components/ModernPageHeader";
import { ModernPanel } from "../src/components/ModernPanel";
import { ModernText } from "../src/components/ModernText";

afterEach(cleanup);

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
        <ModernText variant="overline">Overline</ModernText>
        <ModernText variant="button">ButtonLabel</ModernText>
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
    expect(screen.getByText("Overline").tagName).toBe("SPAN");
    expect(screen.getByText("ButtonLabel").tagName).toBe("SPAN");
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

  it("omits empty false slots while keeping count 0", () => {
    const { container } = render(
      <div>
        <ModernPanel title={false} action={false} toolbar={false} data-testid="empty-panel">
          Nội dung trống
        </ModernPanel>
        <ModernPanel title="Đếm không" count={0}>
          Nội dung 0
        </ModernPanel>
        <ModernMarginRow margin="12/12" action={false} data-testid="row-no-action">
          Hàng
        </ModernMarginRow>
      </div>,
    );

    const emptyPanel = screen.getByTestId("empty-panel");
    expect(emptyPanel.children).toHaveLength(1);
    expect(screen.getByText("0")).toBeTruthy();
    const row = screen.getByTestId("row-no-action");
    expect(row.children).toHaveLength(2);
    expect(container).toBeTruthy();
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

class OuterBoundary extends Component<{ children: ReactNode }, { caught: string | null }> {
  state = { caught: null };
  static getDerivedStateFromError(error: Error) {
    return { caught: error.message };
  }
  render() {
    if (this.state.caught) return <div data-testid="outer">{this.state.caught}</div>;
    return this.props.children;
  }
}

function ThrowChunk(): never {
  throw new Error("Loading chunk 99 failed.");
}

function ThrowGeneric(): never {
  throw new Error("Boom");
}

describe("ModernLazyBoundary", () => {
  it("catches chunk load errors and invokes onReload", async () => {
    const spy = vi.spyOn(console, "error").mockImplementation(() => undefined);
    const onReload = vi.fn();
    const user = userEvent.setup();

    render(
      <ModernLazyBoundary onReload={onReload}>
        <ThrowChunk />
      </ModernLazyBoundary>,
    );

    const btn = screen.getByRole("button", { name: "Tải lại trang" });
    expect(screen.getByRole("alert")).toBeTruthy();
    await user.click(btn);
    expect(onReload).toHaveBeenCalledTimes(1);
    spy.mockRestore();
  });

  it("rethrows non-chunk errors to an outer boundary", () => {
    const spy = vi.spyOn(console, "error").mockImplementation(() => undefined);

    render(
      <OuterBoundary>
        <ModernLazyBoundary>
          <ThrowGeneric />
        </ModernLazyBoundary>
      </OuterBoundary>,
    );

    expect(screen.getByTestId("outer").textContent).toBe("Boom");
    spy.mockRestore();
  });
});

describe("ModernPageHeader", () => {
  it("keeps a space between the title and count in the heading accessible name", () => {
    render(<ModernPageHeader title="Học sinh" count={3} />);
    expect(screen.getByRole("heading", { name: "Học sinh 3" })).toBeTruthy();
  });
});

describe("ModernAppPage", () => {
  it("renders workbench, form with/without title, and list with title and actions", () => {
    const { rerender } = render(
      <ModernAppPage variant="workbench" className="custom" toolbar={<div>Tools</div>}>
        <div>Canvas</div>
      </ModernAppPage>,
    );
    expect(screen.getByText("Tools")).toBeTruthy();
    expect(screen.getByRole("main").getAttribute("data-app-page")).toBe("workbench");

    rerender(
      <ModernAppPage variant="form" title="Biểu mẫu" toolbar={<div>Bar</div>}>
        <div>Body</div>
      </ModernAppPage>,
    );
    expect(screen.getByText("Bar")).toBeTruthy();
    expect(screen.getByRole("heading", { name: "Biểu mẫu" })).toBeTruthy();

    rerender(
      <ModernAppPage variant="list" title="Danh sách" actions={<button>Tạo</button>}>
        <div>Rows</div>
      </ModernAppPage>,
    );
    expect(screen.getByRole("heading", { name: "Danh sách" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Tạo" })).toBeTruthy();

    rerender(
      <ModernAppPage variant="form">
        <div>Minimal</div>
      </ModernAppPage>,
    );
    expect(screen.getByText("Minimal")).toBeTruthy();
  });
});

describe("ModernBreadcrumb empty and button crumbs", () => {
  it("renders nothing when empty and supports button, link, text, and current crumbs", () => {
    const { container, rerender } = render(<ModernBreadcrumb items={[]} />);
    expect(container.firstChild).toBeNull();

    const onBack = vi.fn();
    rerender(
      <ModernBreadcrumb
        items={[
          { label: "Trang chủ", onClick: onBack },
          { label: "Khoá học", href: "/courses" },
          { label: "Nhóm" },
          { label: "Hiện tại" },
        ]}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Trang chủ" }));
    expect(onBack).toHaveBeenCalledTimes(1);
    expect(screen.getByRole("link", { name: "Khoá học" })).toBeTruthy();
    expect(screen.getByText("Nhóm")).toBeTruthy();
    expect(screen.getByText("Hiện tại").getAttribute("aria-current")).toBe("page");
  });
});

describe("ModernLazyBoundary null & ChunkLoadError name", () => {
  it("shows fallback on ChunkLoadError by name and rethrows non-object errors", () => {
    const spy = vi.spyOn(console, "error").mockImplementation(() => undefined);
    const onReload = vi.fn();

    function ThrowValue({ error }: { error: unknown }): ReactNode {
      throw error;
    }

    const chunkError = Object.assign(new Error("chunk gone"), { name: "ChunkLoadError" });
    render(
      <ModernLazyBoundary onReload={onReload}>
        <ThrowValue error={chunkError} />
      </ModernLazyBoundary>,
    );
    fireEvent.click(screen.getByRole("button", { name: "Tải lại trang" }));
    expect(onReload).toHaveBeenCalledTimes(1);

    expect(() =>
      render(
        <ModernLazyBoundary>
          <ThrowValue error={null} />
        </ModernLazyBoundary>,
      ),
    ).toThrow();
    spy.mockRestore();
  });
});
