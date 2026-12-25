import { createRef, type AnchorHTMLAttributes, type Ref } from "react";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ModernButton } from "../src/components/ModernButton";
import { ModernChip } from "../src/components/ModernChip";
import { ModernCopyButton } from "../src/components/ModernCopyButton";
import { ModernIconButton } from "../src/components/ModernIconButton";
import { ModernShareButton } from "../src/components/ModernShareButton";
import actionStyles from "../src/internal/ActionElement.module.css";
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
    const strictClick = vi.fn();

    function StrictHrefLink({
      href,
      ref,
      ...rest
    }: AnchorHTMLAttributes<HTMLAnchorElement> & { href?: string; ref?: Ref<HTMLAnchorElement> }) {
      if (href === undefined) {
        throw new Error("href is required");
      }
      return <a ref={ref} href={href} {...rest} />;
    }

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
        <ModernButton asChild disabled onClick={onClick}>
          <StrictHrefLink href="/strict" onClick={strictClick}>
            Strict disabled link
          </StrictHrefLink>
        </ModernButton>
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

    const strictLink = screen.getByRole("link", { name: "Strict disabled link" });
    expect(strictLink.tagName).toBe("A");
    expect(strictLink.getAttribute("href")).toBe("/strict");
    expect(strictLink.getAttribute("aria-disabled")).toBe("true");
    expect(strictLink.getAttribute("tabindex")).toBe("-1");
    expect(strictLink.className).toContain(actionStyles.inert);
    fireEvent.click(strictLink);

    expect(onClick).not.toHaveBeenCalled();
    expect(childClick).not.toHaveBeenCalled();
    expect(iconChildClick).not.toHaveBeenCalled();
    expect(strictClick).not.toHaveBeenCalled();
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

  it("preserves caller aria-label across button, link, and asChild paths", () => {
    render(
      <>
        <ModernButton aria-label="Next button">→</ModernButton>
        <ModernButton href="/next" aria-label="Next link">
          →
        </ModernButton>
        <ModernButton asChild aria-label="Next slotted">
          <a href="/next">→</a>
        </ModernButton>
      </>,
    );

    expect(screen.getByRole("button", { name: "Next button" })).toBeTruthy();
    expect(screen.getByRole("link", { name: "Next link" })).toBeTruthy();
    expect(screen.getByRole("link", { name: "Next slotted" })).toBeTruthy();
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

  it("keeps '$&' and '$$' literal in delete aria-label", () => {
    render(<ModernChip label="$& $$" onDelete={() => undefined} />);
    expect(screen.getByRole("button", { name: "Xoá $& $$" })).toBeTruthy();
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

  it("renders a link with its attributes, tone, class and ref", () => {
    const ref = createRef<HTMLElement>();
    const { container } = render(
      <ModernChip
        label="Email"
        href="mailto:a@example.com"
        tone="info"
        className="mine"
        id="chip"
        ref={ref}
      />,
    );

    const link = screen.getByRole("link", { name: "Email" });
    expect(link.tagName).toBe("A");
    expect(link.getAttribute("href")).toBe("mailto:a@example.com");
    expect(link.getAttribute("data-tone")).toBe("info");
    expect(link.classList.contains("mine")).toBe(true);
    expect(link.id).toBe("chip");
    expect(ref.current).toBe(link);
    expect(container.querySelector("button")).toBeNull();
  });

  it("calls onClick on a link", async () => {
    const onClick = vi.fn((event: React.MouseEvent<HTMLAnchorElement>) => event.preventDefault());
    render(<ModernChip label="Email" href="mailto:a@example.com" onClick={onClick} />);

    await userEvent.click(screen.getByRole("link", { name: "Email" }));
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("adds a safe rel for _blank and keeps a given rel", () => {
    render(
      <>
        <ModernChip label="Blank" href="https://example.com" target="_blank" />
        <ModernChip label="Author" href="https://example.com" target="_blank" rel="author" />
        <ModernChip label="Plain" href="https://example.com" />
      </>,
    );

    expect(screen.getByRole("link", { name: "Blank" }).getAttribute("rel")).toBe(
      "noopener noreferrer",
    );
    expect(screen.getByRole("link", { name: "Author" }).getAttribute("rel")).toBe("author");
    expect(screen.getByRole("link", { name: "Plain" }).hasAttribute("rel")).toBe(false);
  });

  it("uses the LinkComponent of the provider", () => {
    function RouterLink({
      ref,
      ...props
    }: AnchorHTMLAttributes<HTMLAnchorElement> & {
      href: string;
      ref?: Ref<HTMLAnchorElement>;
    }) {
      return <a data-router="" ref={ref} {...props} />;
    }

    render(
      <ModernUIProvider LinkComponent={RouterLink}>
        <ModernChip label="Email" href="mailto:a@example.com" />
      </ModernUIProvider>,
    );

    expect(screen.getByRole("link", { name: "Email" }).hasAttribute("data-router")).toBe(true);
  });

  it("does not announce a selected link as a toggle", () => {
    render(<ModernChip label="Here" href="#here" selected />);

    const link = screen.getByRole("link", { name: "Here" });
    expect(link.hasAttribute("aria-pressed")).toBe(false);
  });

  it("makes a disabled link inert", () => {
    const onClick = vi.fn();
    render(<ModernChip label="Locked" href="#locked" disabled onClick={onClick} />);

    const link = screen.getByRole("link", { name: "Locked" });
    expect(link.hasAttribute("href")).toBe(false);
    expect(link.getAttribute("aria-disabled")).toBe("true");
    expect(link.getAttribute("tabindex")).toBe("-1");

    fireEvent.click(link);
    expect(onClick).not.toHaveBeenCalled();
  });

  it("keeps role and tabIndex on a link", () => {
    render(<ModernChip label="Item" href="#item" role="menuitem" tabIndex={-1} />);

    const link = screen.getByRole("menuitem", { name: "Item" });
    expect(link.tagName).toBe("A");
    expect(link.getAttribute("tabindex")).toBe("-1");
    expect(link.getAttribute("href")).toBe("#item");
  });

  it("rejects href together with onDelete", () => {
    const element = (
      <>
        {/* @ts-expect-error a link cannot contain a delete button */}
        <ModernChip label="Both" href="#both" onDelete={() => undefined} />
      </>
    );
    expect(element).toBeTruthy();
  });
});

describe("ModernCopyButton & ModernShareButton", () => {
  const originalClipboard = navigator.clipboard;
  const originalShare = navigator.share;

  afterEach(() => {
    vi.useRealTimers();
    Object.defineProperty(navigator, "clipboard", {
      value: originalClipboard,
      configurable: true,
    });
    Object.defineProperty(navigator, "share", {
      value: originalShare,
      configurable: true,
    });
  });

  it("copies value, announces status, and calls onCopied", async () => {
    const user = userEvent.setup();
    const writeText = vi.fn().mockResolvedValue(undefined);
    const onCopied = vi.fn();
    Object.defineProperty(navigator, "clipboard", {
      value: { writeText },
      configurable: true,
    });

    render(<ModernCopyButton value="hello" onCopied={onCopied} />);
    await user.click(screen.getByRole("button", { name: "Sao chép" }));

    expect(writeText).toHaveBeenCalledWith("hello");
    expect(onCopied).toHaveBeenCalledWith("hello");
    expect(screen.getByRole("status").textContent).toBe("Đã chép!");
  });

  it("calls onCopyError without throwing when clipboard API is missing", async () => {
    const user = userEvent.setup();
    const onCopyError = vi.fn();
    Object.defineProperty(navigator, "clipboard", {
      value: undefined,
      configurable: true,
    });

    render(<ModernCopyButton value="hello" onCopyError={onCopyError} />);
    await user.click(screen.getByRole("button", { name: "Sao chép" }));

    expect(onCopyError).toHaveBeenCalledTimes(1);
  });

  it("clears the copied timer on unmount without warnings", async () => {
    vi.useFakeTimers();
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", {
      value: { writeText },
      configurable: true,
    });

    const { unmount } = render(<ModernCopyButton value="timer" />);
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Sao chép" }));
      await Promise.resolve();
    });
    expect(screen.getByRole("status").textContent).toBe("Đã chép!");
    expect(vi.getTimerCount()).toBeGreaterThanOrEqual(1);

    unmount();
    expect(vi.getTimerCount()).toBe(0);
    vi.advanceTimersByTime(3000);
    expect(vi.getTimerCount()).toBe(0);
  });

  it("calls onCopied even when unmounted before the clipboard promise resolves", async () => {
    let resolveCopy!: () => void;
    const writeText = vi.fn(
      () =>
        new Promise<void>((resolve) => {
          resolveCopy = resolve;
        }),
    );
    const onCopied = vi.fn();
    Object.defineProperty(navigator, "clipboard", {
      value: { writeText },
      configurable: true,
    });

    const { unmount } = render(<ModernCopyButton value="deferred" onCopied={onCopied} />);
    fireEvent.click(screen.getByRole("button", { name: "Sao chép" }));
    unmount();

    await act(async () => {
      resolveCopy();
      await Promise.resolve();
    });

    expect(onCopied).toHaveBeenCalledWith("deferred");
  });

  it("ignores repeated clicks while navigator.share is pending and allows later clicks", async () => {
    let resolveShare!: () => void;
    let rejectShare!: (err: unknown) => void;
    const share = vi
      .fn()
      .mockImplementationOnce(
        () =>
          new Promise<void>((resolve) => {
            resolveShare = resolve;
          }),
      )
      .mockImplementationOnce(
        () =>
          new Promise<void>((_resolve, reject) => {
            rejectShare = reject;
          }),
      )
      .mockResolvedValueOnce(undefined);
    const onShared = vi.fn();
    const onShareError = vi.fn();
    Object.defineProperty(navigator, "share", {
      value: share,
      configurable: true,
    });

    render(
      <ModernShareButton
        url="https://example.com"
        onShared={onShared}
        onShareError={onShareError}
      />,
    );

    const btn = screen.getByRole("button", { name: "Chia sẻ" });
    fireEvent.click(btn);
    fireEvent.click(btn);
    expect(share).toHaveBeenCalledTimes(1);
    expect(onShareError).not.toHaveBeenCalled();

    await act(async () => {
      resolveShare();
      await Promise.resolve();
    });
    expect(onShared).toHaveBeenCalledTimes(1);

    // Next click triggers share again; cancel with AbortError
    fireEvent.click(btn);
    expect(share).toHaveBeenCalledTimes(2);
    await act(async () => {
      rejectShare(new DOMException("Aborted", "AbortError"));
      await Promise.resolve();
    });
    expect(onShareError).not.toHaveBeenCalled();

    // After cancel, a later click works again
    fireEvent.click(btn);
    expect(share).toHaveBeenCalledTimes(3);
    await act(async () => {
      await Promise.resolve();
    });
    expect(onShared).toHaveBeenCalledTimes(2);
  });

  it("reports nothing when native share sheet is dismissed with AbortError", async () => {
    const user = userEvent.setup();
    const onShared = vi.fn();
    const onShareError = vi.fn();
    const abortErr = new DOMException("Aborted", "AbortError");
    Object.defineProperty(navigator, "share", {
      value: vi.fn().mockRejectedValue(abortErr),
      configurable: true,
    });

    render(
      <ModernShareButton
        url="https://example.com"
        onShared={onShared}
        onShareError={onShareError}
      />,
    );
    await user.click(screen.getByRole("button", { name: "Chia sẻ" }));

    expect(onShared).not.toHaveBeenCalled();
    expect(onShareError).not.toHaveBeenCalled();
  });

  it("falls back to clipboard copy when navigator.share is unavailable", async () => {
    const user = userEvent.setup();
    const onShared = vi.fn();
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "share", {
      value: undefined,
      configurable: true,
    });
    Object.defineProperty(navigator, "clipboard", {
      value: { writeText },
      configurable: true,
    });

    render(<ModernShareButton url="https://example.com/share" onShared={onShared} />);
    await user.click(screen.getByRole("button", { name: "Chia sẻ" }));

    expect(writeText).toHaveBeenCalledWith("https://example.com/share");
    expect(onShared).toHaveBeenCalledWith("copy");
    expect(screen.getByRole("status").textContent).toBe("Đã chép liên kết");
  });

  it("ignores AbortError, forwards non-abort share errors, and reports clipboard fallback errors", async () => {
    const user = userEvent.setup();
    const onShared = vi.fn();
    const onShareError = vi.fn();
    const abortErr = Object.assign(new Error("cancelled"), { name: "AbortError" });
    const boom = new Error("failed");
    const share = vi.fn().mockRejectedValueOnce(abortErr).mockRejectedValueOnce(boom);
    Object.defineProperty(navigator, "share", { value: share, configurable: true });

    const { rerender } = render(
      <ModernShareButton
        url="https://example.com/share"
        size="medium"
        onShared={onShared}
        onShareError={onShareError}
      />,
    );
    const btn = screen.getByRole("button", { name: "Chia sẻ" });
    await user.click(btn);
    expect(onShareError).not.toHaveBeenCalled();

    await user.click(btn);
    expect(onShareError).toHaveBeenCalledWith(boom);

    onShareError.mockClear();
    Object.defineProperty(navigator, "share", { value: undefined, configurable: true });
    Object.defineProperty(navigator, "clipboard", {
      value: { writeText: vi.fn().mockRejectedValueOnce(new Error("denied")) },
      configurable: true,
    });
    rerender(<ModernShareButton url="https://example.com/share" onShareError={onShareError} />);
    await user.click(screen.getByRole("button", { name: "Chia sẻ" }));
    expect(onShareError).toHaveBeenCalledTimes(1);
  });
});

describe("ModernUIProvider", () => {
  it("skips undefined values when merging messages", () => {
    render(
      <ModernUIProvider locale="vi" messages={{ copy: undefined }}>
        <ModernCopyButton value="keep-default" />
      </ModernUIProvider>,
    );

    expect(screen.getByRole("button", { name: "Sao chép" })).toBeTruthy();
  });
});
