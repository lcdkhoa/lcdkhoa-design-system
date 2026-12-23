import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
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
