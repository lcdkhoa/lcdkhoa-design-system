import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { createRef, useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ModernToggleGroup } from "../src";

afterEach(cleanup);

const OPTIONS = [
  { value: "a", label: "Một" },
  { value: "b", label: "Hai" },
  { value: "c", label: "Ba" },
];

describe("ModernToggleGroup — single select", () => {
  it("renders a named radiogroup with radio options and respects option aria-label", () => {
    render(
      <ModernToggleGroup
        aria-label="Chế độ xem"
        options={[
          { value: "list", label: "L", "aria-label": "Danh sách" },
          { value: "grid", label: "G", "aria-label": "Lưới" },
        ]}
        defaultValue="list"
      />,
    );
    const group = screen.getByRole("radiogroup", { name: "Chế độ xem" });
    expect(group).toBeTruthy();
    const listRadio = screen.getByRole("radio", { name: "Danh sách" }) as HTMLInputElement;
    const gridRadio = screen.getByRole("radio", { name: "Lưới" }) as HTMLInputElement;
    expect(listRadio.checked).toBe(true);
    expect(gridRadio.checked).toBe(false);
  });

  it("calls onChange once when selecting another option and ignores clicking the active one", () => {
    const onChange = vi.fn();
    function Demo() {
      const [val, setVal] = useState("a");
      return (
        <ModernToggleGroup
          aria-label="Chọn"
          options={OPTIONS}
          value={val}
          onChange={(next) => {
            onChange(next);
            setVal(next);
          }}
        />
      );
    }
    render(<Demo />);
    fireEvent.click(screen.getByRole("radio", { name: "Hai" }));
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange).toHaveBeenCalledWith("b");

    fireEvent.click(screen.getByRole("radio", { name: "Hai" }));
    expect(onChange).toHaveBeenCalledTimes(1);
  });

  it("keeps controlled value when parent does not update it", () => {
    const onChange = vi.fn();
    render(<ModernToggleGroup aria-label="Chọn" options={OPTIONS} value="a" onChange={onChange} />);
    const a = screen.getByRole("radio", { name: "Một" }) as HTMLInputElement;
    const b = screen.getByRole("radio", { name: "Hai" }) as HTMLInputElement;
    fireEvent.click(b);
    expect(onChange).toHaveBeenCalledWith("b");
    expect(a.checked).toBe(true);
    expect(b.checked).toBe(false);
  });

  it("selects nothing when value is empty string", () => {
    render(<ModernToggleGroup aria-label="Chọn" options={OPTIONS} value="" />);
    for (const radio of screen.getAllByRole("radio") as HTMLInputElement[]) {
      expect(radio.checked).toBe(false);
    }
  });

  it("isolates two unnamed groups on the same page", () => {
    render(
      <div>
        <ModernToggleGroup aria-label="Nhóm 1" options={OPTIONS} defaultValue="a" />
        <ModernToggleGroup aria-label="Nhóm 2" options={OPTIONS} defaultValue="b" />
      </div>,
    );
    const group1 = screen.getByRole("radiogroup", { name: "Nhóm 1" });
    const group2 = screen.getByRole("radiogroup", { name: "Nhóm 2" });
    const r1a = group1.querySelector('input[value="a"]') as HTMLInputElement;
    const r2b = group2.querySelector('input[value="b"]') as HTMLInputElement;
    const r2c = group2.querySelector('input[value="c"]') as HTMLInputElement;
    expect(r1a.name).not.toBe(r2b.name);
    fireEvent.click(r2c);
    expect(r1a.checked).toBe(true);
    expect(r2c.checked).toBe(true);
  });

  it("supports FormData and required validation with aria-required", () => {
    const { container } = render(
      <form>
        <ModernToggleGroup aria-label="Chọn" name="choice" options={OPTIONS} required />
      </form>,
    );
    const form = container.querySelector("form")!;
    const group = screen.getByRole("radiogroup", { name: "Chọn" });
    expect(group.getAttribute("aria-required")).toBe("true");
    expect(form.checkValidity()).toBe(false);

    fireEvent.click(screen.getByRole("radio", { name: "Hai" }));
    expect(form.checkValidity()).toBe(true);
    const data = new FormData(form);
    expect(data.get("choice")).toBe("b");
  });

  it("points ref to the checked option or the first enabled option when none is checked", () => {
    const refChecked = createRef<HTMLInputElement>();
    const { unmount } = render(
      <ModernToggleGroup ref={refChecked} aria-label="Chọn" options={OPTIONS} defaultValue="b" />,
    );
    expect(refChecked.current).toBe(screen.getByRole("radio", { name: "Hai" }));
    unmount();

    const refFirst = createRef<HTMLInputElement>();
    render(
      <ModernToggleGroup
        ref={refFirst}
        aria-label="Chọn"
        options={[
          { value: "a", label: "Một", disabled: true },
          { value: "b", label: "Hai" },
          { value: "c", label: "Ba" },
        ]}
        defaultValue=""
      />,
    );
    expect(refFirst.current).toBe(screen.getByRole("radio", { name: "Hai" }));
  });
});

describe("ModernToggleGroup — multiple select", () => {
  it("renders a group of checkboxes and returns values in option order", () => {
    const onChange = vi.fn();
    render(
      <ModernToggleGroup
        multiple
        aria-label="Bộ lọc"
        options={OPTIONS}
        value={["c"]}
        onChange={onChange}
      />,
    );
    const group = screen.getByRole("group", { name: "Bộ lọc" });
    expect(group).toBeTruthy();
    const cbA = screen.getByRole("checkbox", { name: "Một" });
    fireEvent.click(cbA);
    expect(onChange).toHaveBeenCalledWith(["a", "c"]);
  });

  it("returns empty array when unchecking the last selected option", () => {
    const onChange = vi.fn();
    render(
      <ModernToggleGroup
        multiple
        aria-label="Bộ lọc"
        options={OPTIONS}
        value={["b"]}
        onChange={onChange}
      />,
    );
    fireEvent.click(screen.getByRole("checkbox", { name: "Hai" }));
    expect(onChange).toHaveBeenCalledWith([]);
  });

  it("preserves a disabled checked option when toggling another option", () => {
    const onChange = vi.fn();
    render(
      <ModernToggleGroup
        multiple
        aria-label="Bộ lọc"
        options={[
          { value: "a", label: "Một", disabled: true },
          { value: "b", label: "Hai" },
          { value: "c", label: "Ba" },
        ]}
        value={["a"]}
        onChange={onChange}
      />,
    );
    fireEvent.click(screen.getByRole("checkbox", { name: "Ba" }));
    expect(onChange).toHaveBeenCalledWith(["a", "c"]);
  });

  it("drops unknown values not present in options on the next toggle", () => {
    const onChange = vi.fn();
    render(
      <ModernToggleGroup
        multiple
        aria-label="Bộ lọc"
        options={OPTIONS}
        value={["x", "a"]}
        onChange={onChange}
      />,
    );
    fireEvent.click(screen.getByRole("checkbox", { name: "Hai" }));
    expect(onChange).toHaveBeenCalledWith(["a", "b"]);
  });

  it("recomputes from DOM after form.reset() in uncontrolled mode", () => {
    const onChange = vi.fn();
    const { container } = render(
      <form>
        <ModernToggleGroup
          multiple
          aria-label="Bộ lọc"
          name="tags"
          options={OPTIONS}
          defaultValue={["a"]}
          onChange={onChange}
        />
      </form>,
    );
    const form = container.querySelector("form")!;
    fireEvent.click(screen.getByRole("checkbox", { name: "Hai" }));
    expect(onChange).toHaveBeenLastCalledWith(["a", "b"]);

    form.reset();
    fireEvent.click(screen.getByRole("checkbox", { name: "Ba" }));
    expect(onChange).toHaveBeenLastCalledWith(["a", "c"]);
  });

  it("does not put required attribute on checkboxes", () => {
    render(<ModernToggleGroup multiple aria-label="Bộ lọc" options={OPTIONS} required />);
    for (const cb of screen.getAllByRole("checkbox") as HTMLInputElement[]) {
      expect(cb.required).toBe(false);
    }
  });
});

describe("ModernToggleGroup — shared behavior", () => {
  it("calls onBlur only when focus leaves the entire group", () => {
    const onBlur = vi.fn();
    render(
      <div>
        <ModernToggleGroup aria-label="Chọn" options={OPTIONS} defaultValue="a" onBlur={onBlur} />
        <button type="button">Ngoài</button>
      </div>,
    );
    const rA = screen.getByRole("radio", { name: "Một" });
    const rB = screen.getByRole("radio", { name: "Hai" });
    const outside = screen.getByRole("button", { name: "Ngoài" });

    fireEvent.focus(rA);
    fireEvent.blur(rA, { relatedTarget: rB });
    expect(onBlur).not.toHaveBeenCalled();

    fireEvent.blur(rB, { relatedTarget: outside });
    expect(onBlur).toHaveBeenCalledTimes(1);
  });

  it("disables every option when group disabled is true", () => {
    render(<ModernToggleGroup aria-label="Chọn" options={OPTIONS} disabled />);
    for (const radio of screen.getAllByRole("radio") as HTMLInputElement[]) {
      expect(radio.disabled).toBe(true);
    }
  });
});
