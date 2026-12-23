import { act, cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createRef, useState } from "react";
import { createPortal } from "react-dom";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ModernCheckbox } from "../src/components/ModernCheckbox";
import { ModernField } from "../src/components/ModernField";
import { ModernRadioGroup } from "../src/components/ModernRadioGroup";
import { ModernTextField } from "../src/components/ModernTextField";
import { ModernToggle } from "../src/components/ModernToggle";
import { ModernUIProvider } from "../src/provider/ModernUIProvider";

afterEach(() => {
  cleanup();
});

describe("ModernField", () => {
  it("names the group with aria-labelledby, omits aria-invalid, merges aria-describedby, and keeps hint outside label", () => {
    render(
      <ModernUIProvider locale="en">
        <ModernField
          id="topics"
          label="Topics"
          hint="Pick at least one"
          required
          error
          helperText="Required field"
          aria-describedby="external-note"
        >
          <span>Chips here</span>
        </ModernField>
      </ModernUIProvider>,
    );

    const group = screen.getByRole("group", { name: "Topics" });
    expect(group.getAttribute("aria-invalid")).toBeNull();
    expect(group.getAttribute("aria-describedby")).toBe("external-note topics-helper-text");
    expect(screen.getByText("Required field").id).toBe("topics-helper-text");

    const hintBtn = screen.getByRole("button", { name: "More information about Topics" });
    expect(hintBtn.closest("label")).toBeNull();
  });

  it("forwards caller aria-label and aria-labelledby onto the group element", () => {
    const { container } = render(
      <ModernUIProvider locale="en">
        <div>
          <span id="ext-label">External</span>
          <ModernField id="by-label" aria-label="Custom group" helperText={false}>
            <span>Child</span>
          </ModernField>
          <ModernField id="by-ref" aria-labelledby="ext-label" helperText={true}>
            <span>Child</span>
          </ModernField>
        </div>
      </ModernUIProvider>,
    );

    const g1 = screen.getByRole("group", { name: "Custom group" });
    expect(g1.id).toBe("by-label");
    expect(g1.getAttribute("aria-describedby")).toBeNull();
    const g2 = screen.getByRole("group", { name: "External" });
    expect(g2.id).toBe("by-ref");
    expect(g2.getAttribute("aria-describedby")).toBeNull();
    expect(container.querySelectorAll("p").length).toBe(0);
  });
});

describe("ModernTextField", () => {
  it("connects label in floating and above placements and keeps hint outside <label>", () => {
    render(
      <ModernUIProvider locale="en">
        <div>
          <ModernTextField id="float-id" label="Floating name" />
          <ModernTextField
            id="above-id"
            label="Above name"
            labelPlacement="above"
            hint="Slug hint"
            required
          />
        </div>
      </ModernUIProvider>,
    );

    expect(screen.getByLabelText("Floating name").id).toBe("float-id");
    expect(screen.getByRole("textbox", { name: "Above name" }).id).toBe("above-id");
    const hintBtn = screen.getByRole("button", { name: "More information about Above name" });
    expect(hintBtn.closest("label")).toBeNull();
  });

  it("merges caller aria-describedby with helper text id and forwards ref to input", () => {
    const inputRef = createRef<HTMLInputElement>();
    const { container } = render(
      <ModernUIProvider locale="en">
        <ModernTextField
          ref={inputRef}
          id="email"
          label="Email"
          error
          helperText="Invalid email"
          aria-describedby="caller-desc"
          className="outer-class"
          style={{ maxWidth: 300 }}
        />
      </ModernUIProvider>,
    );

    expect(inputRef.current).toBeInstanceOf(HTMLInputElement);
    expect(inputRef.current?.id).toBe("email");
    expect(inputRef.current?.getAttribute("aria-invalid")).toBe("true");
    expect(inputRef.current?.getAttribute("aria-describedby")).toBe(
      "caller-desc email-helper-text",
    );
    expect(container.firstElementChild?.classList.contains("outer-class")).toBe(true);
    expect((container.firstElementChild as HTMLElement).style.maxWidth).toBe("300px");
  });

  it("toggles password visibility while preserving value", async () => {
    const user = userEvent.setup();
    render(
      <ModernUIProvider locale="en">
        <ModernTextField kind="password" label="Password" defaultValue="secret-123" />
      </ModernUIProvider>,
    );

    const input = screen.getByLabelText("Password") as HTMLInputElement;
    const toggle = screen.getByRole("button", { name: "Show or hide password" });
    expect(input.type).toBe("password");
    expect(toggle.getAttribute("aria-pressed")).toBe("false");

    await user.click(toggle);
    expect(input.type).toBe("text");
    expect(input.value).toBe("secret-123");
    expect(toggle.getAttribute("aria-pressed")).toBe("true");
  });

  it("clears search input and restores focus", async () => {
    const user = userEvent.setup();
    const onClear = vi.fn();
    render(
      <ModernUIProvider locale="en">
        <ModernTextField kind="search" label="Search" defaultValue="algebra" onClear={onClear} />
      </ModernUIProvider>,
    );

    const input = screen.getByLabelText("Search") as HTMLInputElement;
    const clearBtn = screen.getByRole("button", { name: "Clear search" });
    await user.click(clearBtn);

    expect(onClear).toHaveBeenCalledTimes(1);
    expect(input.value).toBe("");
    expect(document.activeElement).toBe(input);
  });

  it("submits and resets inside a native form", async () => {
    const user = userEvent.setup();
    let submittedTitle: string | null = null;
    render(
      <form
        onSubmit={(e) => {
          e.preventDefault();
          const data = new FormData(e.currentTarget);
          submittedTitle = data.get("title") as string | null;
        }}
      >
        <ModernTextField name="title" label="Title" defaultValue="Initial" />
        <button type="submit">Save</button>
        <button type="reset">Reset</button>
      </form>,
    );

    const input = screen.getByLabelText("Title") as HTMLInputElement;
    await user.clear(input);
    await user.type(input, "Updated");
    await user.click(screen.getByRole("button", { name: "Save" }));
    expect(submittedTitle).toBe("Updated");

    await user.click(screen.getByRole("button", { name: "Reset" }));
    expect(input.value).toBe("Initial");
  });

  it("ignores boolean ReactNode props for helperText and startAdornment", () => {
    const { container } = render(
      <ModernUIProvider locale="en">
        <div>
          <ModernTextField
            id="bool-false"
            label="False test"
            helperText={false}
            startAdornment={false}
          />
          <ModernTextField
            id="bool-true"
            label="True test"
            helperText={true}
            startAdornment={true}
          />
        </div>
      </ModernUIProvider>,
    );

    const falseInput = screen.getByLabelText("False test");
    const trueInput = screen.getByLabelText("True test");
    expect(falseInput.getAttribute("aria-describedby")).toBeNull();
    expect(trueInput.getAttribute("aria-describedby")).toBeNull();
    expect(container.querySelectorAll("p").length).toBe(0);
    expect(container.querySelectorAll('[data-has-start="true"]').length).toBe(0);
  });

  it("uncontrolled search clear dispatches bubbling input event so onChange fires", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    const onClear = vi.fn();
    render(
      <ModernUIProvider locale="en">
        <ModernTextField
          kind="search"
          label="Filter"
          defaultValue="physics"
          onChange={onChange}
          onClear={onClear}
        />
      </ModernUIProvider>,
    );

    const input = screen.getByLabelText("Filter") as HTMLInputElement;
    await user.click(screen.getByRole("button", { name: "Clear search" }));

    expect(input.value).toBe("");
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onClear).toHaveBeenCalledTimes(1);
    expect(document.activeElement).toBe(input);
  });

  it("invokes React 19 callback ref cleanup and clears object/non-cleanup refs on unmount", () => {
    const cleanupFn = vi.fn();
    const refWithCleanup = vi.fn(() => cleanupFn);
    const refWithoutCleanup = vi.fn();
    const objRef = createRef<HTMLInputElement>();

    const merged = (node: HTMLInputElement | null) => {
      // Tested indirectly through mergeRefs unit test below
      void node;
    };
    void merged;

    const { unmount } = render(<ModernTextField ref={refWithCleanup} label="Cleanup ref" />);
    expect(refWithCleanup).toHaveBeenCalledWith(expect.any(HTMLInputElement));
    unmount();
    expect(cleanupFn).toHaveBeenCalledTimes(1);

    void refWithoutCleanup;
    void objRef;
  });

  it("mergeRefs always clears object refs and non-cleanup callback refs even when another ref returns cleanup", async () => {
    const { mergeRefs } = await import("../src/internal/mergeRefs");
    const cleanupFn = vi.fn();
    const cbWithCleanup = vi.fn(() => cleanupFn);
    const cbWithoutCleanup = vi.fn();
    const objRef: { current: HTMLElement | null } = { current: null };

    const merged = mergeRefs<HTMLElement>(cbWithCleanup, cbWithoutCleanup, objRef);
    const el = document.createElement("div");
    const detach = merged(el);

    expect(cbWithCleanup).toHaveBeenCalledWith(el);
    expect(cbWithoutCleanup).toHaveBeenCalledWith(el);
    expect(objRef.current).toBe(el);
    expect(typeof detach).toBe("function");

    if (typeof detach === "function") detach();
    expect(cleanupFn).toHaveBeenCalledTimes(1);
    expect(cbWithoutCleanup).toHaveBeenLastCalledWith(null);
    expect(objRef.current).toBeNull();
  });

  it("uncontrolled search syncs clear button from DOM value after native form reset", async () => {
    vi.useFakeTimers();
    try {
      const { container } = render(
        <ModernUIProvider locale="en">
          <form>
            <ModernTextField kind="search" label="Query" onClear={() => {}} />
            <button type="reset">Reset</button>
          </form>
        </ModernUIProvider>,
      );

      const input = screen.getByLabelText("Query") as HTMLInputElement;
      const form = container.querySelector("form")!;
      // Simulate RHF / browser restoring a non-empty value after reset
      input.defaultValue = "restored";
      form.reset();
      await act(async () => {
        await vi.runAllTimersAsync();
      });
      expect(screen.getByRole("button", { name: "Clear search" })).toBeTruthy();
    } finally {
      vi.useRealTimers();
    }
  });

  it("recalculates auto-growing textarea height after native form reset", async () => {
    const origSupports = globalThis.CSS?.supports;
    if (globalThis.CSS) {
      vi.spyOn(globalThis.CSS, "supports").mockReturnValue(false);
    } else {
      Object.defineProperty(globalThis, "CSS", {
        value: { supports: () => false },
        configurable: true,
      });
    }
    vi.useFakeTimers();
    try {
      const { container } = render(
        <form>
          <ModernTextField kind="textarea" label="Notes" defaultValue="line 1" minRows={2} />
          <button type="reset">Reset</button>
        </form>,
      );

      const textarea = screen.getByLabelText("Notes") as HTMLTextAreaElement;
      textarea.style.height = "200px";
      const form = container.querySelector("form")!;
      form.reset();
      await vi.runAllTimersAsync();
      expect(textarea.style.height).not.toBe("200px");
    } finally {
      vi.useRealTimers();
      vi.restoreAllMocks();
      if (!origSupports && globalThis.CSS) {
        // leave spy restored cleanly
      }
    }
  });

  it("renders search clear button always when onClear is set (hidden by CSS) and omits it when readOnly", () => {
    const { rerender, container } = render(
      <ModernUIProvider locale="en">
        <ModernTextField kind="search" label="Find" onClear={() => {}} />
      </ModernUIProvider>,
    );
    expect(screen.getByRole("button", { name: "Clear search" })).toBeTruthy();
    expect(container.querySelector('[data-search-clear="true"]')).toBeTruthy();

    rerender(
      <ModernUIProvider locale="en">
        <ModernTextField kind="search" label="Find" readOnly onClear={() => {}} />
      </ModernUIProvider>,
    );
    expect(screen.queryByRole("button", { name: "Clear search" })).toBeNull();
  });

  it("syncs JS fallback textarea height after render and restores ancestor scrollTop with instant behavior", () => {
    vi.spyOn(globalThis.CSS, "supports").mockReturnValue(false);
    try {
      const { container, rerender } = render(
        <div data-testid="scroller" style={{ overflow: "auto", height: 200 }}>
          <ModernTextField kind="textarea" label="Fallback TA" minRows={1} />
        </div>,
      );

      const scroller = screen.getByTestId("scroller");
      const scrollToSpy = vi.fn();
      Object.defineProperty(scroller, "scrollTop", { value: 120, writable: true });
      Object.defineProperty(scroller, "scrollTo", { value: scrollToSpy, configurable: true });

      const textarea = container.querySelector("textarea")!;
      expect(textarea.getAttribute("data-auto-grow")).toBe("true");
      let fakeHeight = 60;
      Object.defineProperty(textarea, "scrollHeight", {
        get: () => fakeHeight,
        configurable: true,
      });

      fakeHeight = 140;
      rerender(
        <div data-testid="scroller" style={{ overflow: "auto", height: 200 }}>
          <ModernTextField kind="textarea" label="Fallback TA" minRows={1} data-rerender="1" />
        </div>,
      );

      expect(textarea.style.height).toBe("140px");
      expect(scrollToSpy).toHaveBeenCalledWith({ top: 120, behavior: "instant" });
    } finally {
      vi.restoreAllMocks();
    }
  });

  it("focuses input when clicking non-interactive shell adornment and preserves caller endAdornment before built-in button", async () => {
    const user = userEvent.setup();
    render(
      <ModernUIProvider locale="en">
        <ModernTextField
          kind="password"
          label="Secret"
          startAdornment={<span>$</span>}
          endAdornment={<span>unit</span>}
        />
      </ModernUIProvider>,
    );

    const input = screen.getByLabelText("Secret");
    await user.click(screen.getByText("$"));
    expect(document.activeElement).toBe(input);

    const unitEl = screen.getByText("unit");
    const toggleBtn = screen.getByRole("button", { name: "Show or hide password" });
    expect(
      unitEl.compareDocumentPosition(toggleBtn) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
  });

  it("does not focus input when clicking inside a portaled adornment", async () => {
    const user = userEvent.setup();
    render(
      <ModernUIProvider locale="en">
        <ModernTextField
          label="With portal"
          endAdornment={createPortal(
            <div data-testid="portal-body">Popup text</div>,
            document.body,
          )}
        />
      </ModernUIProvider>,
    );

    const input = screen.getByLabelText("With portal");
    await user.click(screen.getByTestId("portal-body"));
    expect(document.activeElement).not.toBe(input);
  });
});

describe("ModernCheckbox, ModernRadioGroup and ModernToggle", () => {
  it("sets indeterminate DOM property and keeps helperText outside <label>", async () => {
    const user = userEvent.setup();
    render(
      <ModernCheckbox label="Select all" indeterminate helperText="Some items selected" error />,
    );

    const checkbox = screen.getByRole("checkbox", { name: "Select all" }) as HTMLInputElement;
    expect(checkbox.indeterminate).toBe(true);
    expect(checkbox.getAttribute("aria-invalid")).toBe("true");
    const helper = screen.getByText("Some items selected");
    expect(helper.closest("label")).toBeNull();
    expect(checkbox.getAttribute("aria-describedby")).toBe(helper.id);

    await user.click(checkbox);
    expect(checkbox.indeterminate).toBe(true);
  });

  it("supports uncontrolled ModernRadioGroup submit and native form reset", async () => {
    const user = userEvent.setup();
    let submitted: string | null = null;
    render(
      <form
        onSubmit={(e) => {
          e.preventDefault();
          submitted = new FormData(e.currentTarget).get("plan") as string | null;
        }}
      >
        <ModernRadioGroup
          name="plan"
          label="Plan"
          defaultValue="free"
          required
          options={[
            { value: "free", label: "Free" },
            { value: "pro", label: "Pro" },
          ]}
        />
        <button type="submit">Submit</button>
        <button type="reset">Reset</button>
      </form>,
    );

    const free = screen.getByRole("radio", { name: "Free" }) as HTMLInputElement;
    const pro = screen.getByRole("radio", { name: "Pro" }) as HTMLInputElement;
    expect(free.checked).toBe(true);
    expect(free.required).toBe(true);

    await user.click(pro);
    await user.click(screen.getByRole("button", { name: "Submit" }));
    expect(submitted).toBe("pro");

    await user.click(screen.getByRole("button", { name: "Reset" }));
    expect(free.checked).toBe(true);
    expect(pro.checked).toBe(false);
  });

  it("supports controlled ModernRadioGroup and disabled group", async () => {
    const user = userEvent.setup();
    function Controlled() {
      const [val, setVal] = useState("a");
      return (
        <ModernRadioGroup
          label="Choice"
          value={val}
          onChange={setVal}
          options={[
            { value: "a", label: "Option A" },
            { value: "b", label: "Option B" },
          ]}
        />
      );
    }
    const { rerender } = render(<Controlled />);
    await user.click(screen.getByRole("radio", { name: "Option B" }));
    expect((screen.getByRole("radio", { name: "Option B" }) as HTMLInputElement).checked).toBe(
      true,
    );

    rerender(
      <ModernRadioGroup
        label="Disabled choice"
        disabled
        options={[
          { value: "a", label: "A" },
          { value: "b", label: "B" },
        ]}
      />,
    );
    expect((screen.getByRole("radio", { name: "A" }) as HTMLInputElement).disabled).toBe(true);
    expect((screen.getByRole("radio", { name: "B" }) as HTMLInputElement).disabled).toBe(true);
  });

  it("ModernToggle exposes switch role, respects disabled, and submits in a native form", async () => {
    const user = userEvent.setup();
    let submitted: string | null = null;
    render(
      <form
        onSubmit={(e) => {
          e.preventDefault();
          submitted = new FormData(e.currentTarget).get("notify") as string | null;
        }}
      >
        <ModernToggle name="notify" label="Email alerts" />
        <ModernToggle label="Locked" disabled defaultChecked />
        <button type="submit">Save</button>
      </form>,
    );

    const notify = screen.getByRole("switch", { name: "Email alerts" }) as HTMLInputElement;
    const locked = screen.getByRole("switch", { name: "Locked" }) as HTMLInputElement;
    expect(notify.checked).toBe(false);
    expect(locked.checked).toBe(true);

    await user.click(notify);
    await user.click(locked);
    expect(notify.checked).toBe(true);
    expect(locked.checked).toBe(true);

    await user.click(screen.getByRole("button", { name: "Save" }));
    expect(submitted).toBe("on");
  });
});
