import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createRef } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ModernField } from "../src/components/ModernField";
import { ModernTextField } from "../src/components/ModernTextField";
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
});
