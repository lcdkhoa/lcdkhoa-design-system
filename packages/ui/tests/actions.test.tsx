import { createRef, type AnchorHTMLAttributes, type Ref } from "react";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ModernButton } from "../src/components/ModernButton";
import { ModernChip } from "../src/components/ModernChip";
import { ModernIconButton } from "../src/components/ModernIconButton";
import { ModernUIProvider } from "../src/provider/ModernUIProvider";

afterEach(cleanup);

describe("ModernButton & ModernIconButton", () => {
  it("defaults to type='button' so it does not submit forms, and submits with type='submit'", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn((e: React.FormEvent) => e.preventDefault());

    render(
      <form onSubmit={onSubmit}>
        <ModernButton>Cancel</ModernButton>
        <ModernButton type="submit">Send</ModernButton>
      </form>,
    );

    await user.click(screen.getByRole("button", { name: "Cancel" }));
    expect(onSubmit).not.toHaveBeenCalled();

    await user.click(screen.getByRole("button", { name: "Send" }));
    expect(onSubmit).toHaveBeenCalledTimes(1);
  });

  it("blocks clicks and form submission when loading", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    const onSubmit = vi.fn((e: React.FormEvent) => e.preventDefault());

    render(
      <form onSubmit={onSubmit}>
        <ModernButton type="submit" loading onClick={onClick}>
          Saving
        </ModernButton>
      </form>,
    );

    const button = screen.getByRole("button", { name: "Saving" }) as HTMLButtonElement;
    expect(button.getAttribute("aria-busy")).toBe("true");
    expect(button.disabled).toBe(true);

    await user.click(button);
    await user.click(button);
    expect(onClick).not.toHaveBeenCalled();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("renders disabled link without href and ignores clicks", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    const childClick = vi.fn();
    const iconChildClick = vi.fn();

    render(
      <>
        <ModernButton href="/dashboard" disabled onClick={onClick}>
          Dashboard
        </ModernButton>
        <ModernIconButton label="Locked icon link" href="/locked" disabled onClick={onClick}>
          <span>L</span>
        </ModernIconButton>
        <ModernButton asChild disabled onClick={onClick}>
          <a href="/x" onClick={childClick}>
            Slotted disabled
          </a>
        </ModernButton>
        <ModernIconButton label="Slotted locked icon" asChild disabled onClick={onClick}>
          <a href="/y" onClick={iconChildClick}>
            <span>Y</span>
          </a>
        </ModernIconButton>
      </>,
    );

    const link = screen.getByRole("link", { name: "Dashboard" });
    expect(link.tagName).toBe("A");
    expect(link.hasAttribute("href")).toBe(false);
    expect(link.getAttribute("aria-disabled")).toBe("true");
    expect(link.getAttribute("tabindex")).toBe("-1");
    await user.click(link);

    const iconLink = screen.getByRole("link", { name: "Locked icon link" });
    expect(iconLink.tagName).toBe("A");
    expect(iconLink.hasAttribute("href")).toBe(false);
    expect(iconLink.getAttribute("aria-disabled")).toBe("true");
    expect(iconLink.getAttribute("tabindex")).toBe("-1");
    await user.click(iconLink);

    const slottedLink = screen.getByRole("link", { name: "Slotted disabled" });
    expect(slottedLink.tagName).toBe("A");
    expect(slottedLink.hasAttribute("href")).toBe(false);
    expect(slottedLink.getAttribute("aria-disabled")).toBe("true");
    expect(slottedLink.getAttribute("tabindex")).toBe("-1");
    await user.click(slottedLink);

    const slottedIconLink = screen.getByRole("link", { name: "Slotted locked icon" });
    expect(slottedIconLink.tagName).toBe("A");
    expect(slottedIconLink.hasAttribute("href")).toBe(false);
    expect(slottedIconLink.getAttribute("aria-disabled")).toBe("true");
    expect(slottedIconLink.getAttribute("tabindex")).toBe("-1");
    await user.click(slottedIconLink);

    expect(onClick).not.toHaveBeenCalled();
    expect(childClick).not.toHaveBeenCalled();
    expect(iconChildClick).not.toHaveBeenCalled();
  });

  it("hides child icon inside ModernIconButton asChild while loading", () => {
    const { container } = render(
      <ModernIconButton label="Loading slotted" asChild loading>
        <a href="/z">
          <svg data-testid="child-svg" />
        </a>
      </ModernIconButton>,
    );

    const link = screen.getByRole("link", { name: "Loading slotted" });
    expect(link.hasAttribute("href")).toBe(false);
    expect(link.getAttribute("aria-busy")).toBe("true");
    const svg = container.querySelector('[data-testid="child-svg"]');
    expect(svg).not.toBeNull();
    expect(svg?.parentElement?.getAttribute("aria-hidden")).toBe("true");
  });

  it("uses LinkComponent from ModernUIProvider for href", () => {
    function CustomLink({
      href,
      ref,
      ...rest
    }: AnchorHTMLAttributes<HTMLAnchorElement> & { href: string; ref?: Ref<HTMLAnchorElement> }) {
      return <a ref={ref} href={href} data-custom-link="yes" {...rest} />;
    }

    render(
      <ModernUIProvider LinkComponent={CustomLink}>
        <ModernButton href="/courses">Courses</ModernButton>
        <ModernIconButton label="Open profile" href="/profile">
          <span>P</span>
        </ModernIconButton>
      </ModernUIProvider>,
    );

    expect(screen.getByRole("link", { name: "Courses" }).getAttribute("data-custom-link")).toBe(
      "yes",
    );
    expect(
      screen.getByRole("link", { name: "Open profile" }).getAttribute("data-custom-link"),
    ).toBe("yes");
  });

  it("supports asChild with <label> without nesting a button", () => {
    const { container } = render(
      <ModernButton asChild>
        <label htmlFor="file-upload">Choose file</label>
      </ModernButton>,
    );

    expect(container.querySelector("label")?.textContent).toBe("Choose file");
    expect(container.querySelector("button")).toBeNull();
  });

  it("forwards ref to the underlying DOM element", () => {
    const btnRef = createRef<HTMLButtonElement>();
    const iconBtnRef = createRef<HTMLButtonElement>();

    render(
      <>
        <ModernButton ref={btnRef}>Action</ModernButton>
        <ModernIconButton ref={iconBtnRef} label="Close">
          <span>X</span>
        </ModernIconButton>
      </>,
    );

    expect(btnRef.current).toBeInstanceOf(HTMLButtonElement);
    expect(iconBtnRef.current).toBeInstanceOf(HTMLButtonElement);
  });

  it("activates via Enter and Space keys", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();

    render(<ModernButton onClick={onClick}>Confirm</ModernButton>);

    const button = screen.getByRole("button", { name: "Confirm" });
    button.focus();
    await user.keyboard("{Enter}");
    await user.keyboard(" ");

    expect(onClick).toHaveBeenCalledTimes(2);
  });
});

describe("ModernChip", () => {
  it("clicking delete does not trigger onClick and never nests buttons", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    const onDelete = vi.fn();

    const { container } = render(<ModernChip label="Tag" onClick={onClick} onDelete={onDelete} />);

    expect(container.querySelector("button button")).toBeNull();
    await user.click(screen.getByRole("button", { name: "Xoá Tag" }));
    expect(onDelete).toHaveBeenCalledTimes(1);
    expect(onClick).not.toHaveBeenCalled();

    await user.click(screen.getByRole("button", { name: "Tag" }));
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("sets aria-pressed accurately for undefined, true, and false", () => {
    render(
      <>
        <ModernChip label="Plain" onClick={() => undefined} />
        <ModernChip label="On" selected={true} onClick={() => undefined} />
        <ModernChip label="Off" selected={false} onClick={() => undefined} />
      </>,
    );

    expect(screen.getByRole("button", { name: "Plain" }).hasAttribute("aria-pressed")).toBe(false);
    expect(screen.getByRole("button", { name: "On" }).getAttribute("aria-pressed")).toBe("true");
    expect(screen.getByRole("button", { name: "Off" }).getAttribute("aria-pressed")).toBe("false");
  });

  it("blocks both onClick and onDelete when disabled", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    const onDelete = vi.fn();

    render(<ModernChip label="Locked" disabled onClick={onClick} onDelete={onDelete} />);

    await user.click(screen.getByRole("button", { name: "Locked" }));
    await user.click(screen.getByRole("button", { name: "Xoá Locked" }));
    expect(onClick).not.toHaveBeenCalled();
    expect(onDelete).not.toHaveBeenCalled();
  });
});
