import { createRef, type AnchorHTMLAttributes, type Ref } from "react";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ModernButton } from "../src/components/ModernButton";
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

    render(
      <ModernButton href="/dashboard" disabled onClick={onClick}>
        Dashboard
      </ModernButton>,
    );

    const link = screen.getByText("Dashboard");
    expect(link.tagName).toBe("A");
    expect(link.hasAttribute("href")).toBe(false);
    expect(link.getAttribute("aria-disabled")).toBe("true");
    expect(link.getAttribute("tabindex")).toBe("-1");

    await user.click(link);
    expect(onClick).not.toHaveBeenCalled();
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
