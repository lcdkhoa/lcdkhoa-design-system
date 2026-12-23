import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createRef, useState } from "react";
import { renderToString } from "react-dom/server";
import { Controller, useForm } from "react-hook-form";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ModernSelect } from "../src/components/ModernSelect";
import { ModernUIProvider } from "../src/provider/ModernUIProvider";

afterEach(() => {
  cleanup();
});

const BASIC_OPTIONS = [
  { value: "", label: "Tất cả" },
  { value: "math", label: "Toán học" },
  { value: "lit", label: "Ngữ văn" },
  { value: "eng", label: "Tiếng Anh", disabled: true },
];

describe("ModernSelect", () => {
  it("selects an option by keyboard, skips disabled items, and forwards data-* and ref to the combobox button", async () => {
    const user = userEvent.setup();
    const ref = createRef<HTMLButtonElement>();
    const onChange = vi.fn();

    render(
      <ModernUIProvider locale="en">
        <ModernSelect
          ref={ref}
          label="Subject"
          options={BASIC_OPTIONS}
          placeholder="Choose a subject"
          onChange={onChange}
          data-testid="subject-select"
          className="outer-class"
          helperText="Pick one subject"
          required
          error
        />
      </ModernUIProvider>,
    );

    const trigger = screen.getByRole("combobox", { name: "Subject" });
    expect(ref.current).toBe(trigger);
    expect(trigger.getAttribute("data-testid")).toBe("subject-select");
    expect(trigger.closest(".outer-class")).not.toBeNull();
    expect(trigger.classList.contains("outer-class")).toBe(false);
    expect(trigger.getAttribute("aria-invalid")).toBe("true");
    expect(trigger.getAttribute("aria-required")).toBe("true");
    const helper = screen.getByText("Pick one subject");
    expect(trigger.getAttribute("aria-describedby")).toBe(helper.id);

    trigger.focus();
    await user.keyboard("{ArrowDown}");
    expect(await screen.findByRole("listbox")).toBeTruthy();

    await user.keyboard("{ArrowDown}{Enter}");
    expect(onChange).toHaveBeenCalledWith("math");
    expect(trigger.textContent).toContain("Toán học");
  });

  it("supports an empty string option value in onChange and native form submission", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    let submitted: FormDataEntryValue | null = "unset";

    render(
      <form
        onSubmit={(e) => {
          e.preventDefault();
          submitted = new FormData(e.currentTarget).get("filter");
        }}
      >
        <ModernSelect
          name="filter"
          label="Filter"
          options={BASIC_OPTIONS}
          defaultValue="math"
          onChange={onChange}
        />
        <button type="submit">Send</button>
      </form>,
    );

    const trigger = screen.getByRole("combobox", { name: "Filter" });
    await user.click(trigger);
    const allOption = await screen.findByRole("option", { name: "Tất cả" });
    await user.click(allOption);

    expect(onChange).toHaveBeenCalledWith("");
    expect(trigger.textContent).toContain("Tất cả");

    await user.click(screen.getByRole("button", { name: "Send" }));
    expect(submitted).toBe("");
  });

  it("renders groups with group labels and supports typeahead via textValue", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();

    render(
      <ModernSelect
        aria-label="Course"
        placeholder="Select course"
        onChange={onChange}
        options={[
          {
            label: "Science",
            options: [
              { value: "phy", label: <span>Physics</span>, textValue: "Physics" },
              { value: "che", label: <span>Chemistry</span>, textValue: "Chemistry" },
            ],
          },
          {
            label: "Arts",
            options: [{ value: "mus", label: "Music" }],
          },
        ]}
      />,
    );

    const trigger = screen.getByRole("combobox", { name: "Course" });
    await user.click(trigger);
    expect(await screen.findByText("Science")).toBeTruthy();
    expect(screen.getByText("Arts")).toBeTruthy();

    await user.keyboard("Chem{Enter}");
    expect(onChange).toHaveBeenCalledWith("che");
  });

  it("shows placeholder and submits empty string when value is not in options", () => {
    const { container } = render(
      <form>
        <ModernSelect
          name="missing"
          label="Missing"
          value="not-found"
          placeholder="Select one"
          options={BASIC_OPTIONS}
        />
      </form>,
    );

    const trigger = screen.getByRole("combobox", { name: "Missing" });
    expect(trigger.textContent).toContain("Select one");
    const hidden = container.querySelector(
      'input[type="hidden"][name="missing"]',
    ) as HTMLInputElement;
    expect(hidden.value).toBe("");
  });

  it("disables hidden input when disabled so nothing is submitted", () => {
    let entries: Array<[string, FormDataEntryValue]> = [];
    render(
      <form
        onSubmit={(e) => {
          e.preventDefault();
          entries = Array.from(new FormData(e.currentTarget).entries());
        }}
      >
        <ModernSelect
          name="locked"
          label="Locked"
          defaultValue="math"
          disabled
          options={BASIC_OPTIONS}
        />
        <button type="submit">Submit</button>
      </form>,
    );

    fireEvent.submit(screen.getByRole("button", { name: "Submit" }).closest("form")!);
    expect(entries).toEqual([]);
  });

  it("resets uncontrolled value back to defaultValue on native form reset", async () => {
    const user = userEvent.setup();
    const { container } = render(
      <form>
        <ModernSelect name="subject" label="Subject" defaultValue="math" options={BASIC_OPTIONS} />
      </form>,
    );

    const trigger = screen.getByRole("combobox", { name: "Subject" });
    await user.click(trigger);
    await user.click(await screen.findByRole("option", { name: "Ngữ văn" }));
    expect(trigger.textContent).toContain("Ngữ văn");

    act(() => {
      container.querySelector("form")!.reset();
    });
    expect(trigger.textContent).toContain("Toán học");
  });

  it("renders selected label and floated label state in server-rendered HTML", () => {
    const htmlWithValue = renderToString(
      <ModernUIProvider locale="vi">
        <ModernSelect label="Bộ lọc" value="" options={BASIC_OPTIONS} />
      </ModernUIProvider>,
    );
    expect(htmlWithValue).toContain("Tất cả");
    expect(htmlWithValue).toContain('data-floated="true"');

    const htmlEmpty = renderToString(
      <ModernUIProvider locale="vi">
        <ModernSelect label="Bộ lọc" placeholder="Chọn..." options={BASIC_OPTIONS} />
      </ModernUIProvider>,
    );
    expect(htmlEmpty).not.toContain('data-floated="true"');
  });

  it("does not fire onBlur when opening the list and fires once when focus leaves after closing", async () => {
    const user = userEvent.setup();
    const onBlur = vi.fn();

    render(
      <div>
        <ModernSelect label="Status" options={BASIC_OPTIONS} onBlur={onBlur} />
        <button type="button">Outside</button>
      </div>,
    );

    const trigger = screen.getByRole("combobox", { name: "Status" });
    await user.click(trigger);
    expect(await screen.findByRole("listbox")).toBeTruthy();
    expect(onBlur).not.toHaveBeenCalled();

    await user.keyboard("{Escape}");
    await waitFor(() => {
      expect(screen.queryByRole("listbox")).toBeNull();
    });
    expect(document.activeElement).toBe(trigger);
    expect(onBlur).not.toHaveBeenCalled();

    await user.tab();
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Outside" }));
    expect(onBlur).toHaveBeenCalledTimes(1);
  });

  it("keeps hint tooltip outside the <label> when labelPlacement is above", () => {
    const { container } = render(
      <ModernUIProvider locale="en">
        <ModernSelect
          label="Category"
          labelPlacement="above"
          hint="More details about category"
          options={BASIC_OPTIONS}
        />
      </ModernUIProvider>,
    );

    const labelEl = container.querySelector("label")!;
    const hintBtn = screen.getByRole("button", { name: "More information about Category" });
    expect(labelEl.contains(hintBtn)).toBe(false);
  });

  it("focuses the combobox on validation error with react-hook-form Controller in onBlur mode", async () => {
    const user = userEvent.setup();

    function FormExample() {
      const { control, handleSubmit } = useForm<{ subject: string }>({
        mode: "onBlur",
        defaultValues: { subject: "" },
      });

      return (
        <form onSubmit={handleSubmit(() => {})}>
          <Controller
            name="subject"
            control={control}
            rules={{ required: "Required field" }}
            render={({ field, fieldState }) => (
              <ModernSelect
                ref={field.ref}
                name={field.name}
                label="Subject"
                value={field.value}
                onChange={field.onChange}
                onBlur={field.onBlur}
                error={Boolean(fieldState.error)}
                helperText={fieldState.error?.message}
                options={[{ value: "math", label: "Math" }]}
              />
            )}
          />
          <button type="submit">Save</button>
        </form>
      );
    }

    render(<FormExample />);
    const trigger = screen.getByRole("combobox", { name: "Subject" });
    // Opening the list must not trigger an onBlur error.
    await user.click(trigger);
    expect(await screen.findByRole("listbox")).toBeTruthy();
    expect(screen.queryByText("Required field")).toBeNull();

    await user.keyboard("{Escape}");
    await waitFor(() => {
      expect(screen.queryByRole("listbox")).toBeNull();
    });
    expect(screen.queryByText("Required field")).toBeNull();

    await user.click(screen.getByRole("button", { name: "Save" }));
    expect(await screen.findByText("Required field")).toBeTruthy();
    expect(document.activeElement).toBe(trigger);
  });

  it("keeps controlled value synced and ignores invalid internal changes", async () => {
    function Controlled() {
      const [val, setVal] = useState("math");
      return (
        <div>
          <ModernSelect label="Pick" value={val} onChange={setVal} options={BASIC_OPTIONS} />
          <button type="button" onClick={() => setVal("lit")}>
            Switch
          </button>
        </div>
      );
    }

    const user = userEvent.setup();
    render(<Controlled />);
    const trigger = screen.getByRole("combobox", { name: "Pick" });
    expect(trigger.textContent).toContain("Toán học");

    await user.click(screen.getByRole("button", { name: "Switch" }));
    expect(trigger.textContent).toContain("Ngữ văn");
  });

  it("blocks submit when required and empty, focuses the combobox button, and counts value '' as filled", () => {
    const onSubmit = vi.fn((e: React.FormEvent) => e.preventDefault());
    const { container, rerender } = render(
      <form onSubmit={onSubmit}>
        <ModernSelect name="subject" label="Subject" required options={BASIC_OPTIONS} />
        <button type="submit">Submit</button>
      </form>,
    );

    const form = container.querySelector("form")!;
    const trigger = screen.getByRole("combobox", { name: "Subject" });
    const proxy = container.querySelector(
      'input[data-validation-proxy="true"]',
    ) as HTMLInputElement;
    expect(proxy).not.toBeNull();
    expect(proxy.required).toBe(true);
    expect(proxy.hasAttribute("name")).toBe(false);
    expect(proxy.getAttribute("aria-hidden")).toBe("true");
    expect(proxy.tabIndex).toBe(-1);
    expect(proxy.readOnly).toBe(false);
    expect(proxy.checkValidity()).toBe(false);
    expect(form.checkValidity()).toBe(false);

    // Focusing the validation proxy forwards focus to the combobox button.
    proxy.focus();
    expect(document.activeElement).toBe(trigger);

    // Selecting the empty-string option "" satisfies required validation.
    rerender(
      <form onSubmit={onSubmit}>
        <ModernSelect name="subject" label="Subject" required value="" options={BASIC_OPTIONS} />
        <button type="submit">Submit</button>
      </form>,
    );
    expect(proxy.checkValidity()).toBe(true);
    expect(form.checkValidity()).toBe(true);

    // Disabled select skips validation.
    rerender(
      <form onSubmit={onSubmit}>
        <ModernSelect name="subject" label="Subject" required disabled options={BASIC_OPTIONS} />
        <button type="submit">Submit</button>
      </form>,
    );
    expect(proxy.disabled).toBe(true);
    expect(form.checkValidity()).toBe(true);
  });

  it("does not put required on Radix internal select when required is set", () => {
    const { container } = render(
      <form>
        <ModernSelect name="subject" label="Subject" required options={BASIC_OPTIONS} />
      </form>,
    );
    const nativeSelect = container.querySelector("select");
    expect(nativeSelect?.hasAttribute("required") ?? false).toBe(false);
  });

  it("disables the combobox button when wrapped in <fieldset disabled>", () => {
    render(
      <fieldset disabled>
        <ModernSelect label="Subject" defaultValue="math" options={BASIC_OPTIONS} />
      </fieldset>,
    );
    const trigger = screen.getByRole("combobox", { name: "Subject" });
    expect(trigger.matches(":disabled")).toBe(true);
  });

  it("closes listbox without calling onChange when disabled becomes true while open", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    const { rerender } = render(
      <ModernSelect label="Lockable" options={BASIC_OPTIONS} onChange={onChange} />,
    );

    await user.click(screen.getByRole("combobox", { name: "Lockable" }));
    expect(await screen.findByRole("listbox")).toBeTruthy();
    rerender(
      <ModernSelect label="Lockable" options={BASIC_OPTIONS} disabled onChange={onChange} />,
    );
    await waitFor(() => expect(screen.queryByRole("listbox")).toBeNull());
    expect(onChange).not.toHaveBeenCalled();
  });
});
