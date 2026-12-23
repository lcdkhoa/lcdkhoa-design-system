import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useRef, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { afterEach, describe, expect, it } from "vitest";
import { ModernButton } from "../src/components/ModernButton";
import { ModernCheckbox } from "../src/components/ModernCheckbox";
import { ModernRadioGroup } from "../src/components/ModernRadioGroup";
import { ModernTextField } from "../src/components/ModernTextField";
import { ModernToggle } from "../src/components/ModernToggle";
import { ModernUIProvider } from "../src/provider/ModernUIProvider";

afterEach(() => {
  cleanup();
});

interface FormValues {
  title: string;
  keyword: string;
  visibility: string;
  notify: boolean;
  agree: boolean;
}

function PlainStateForm({ onDone }: { onDone: (values: FormValues) => void }) {
  const [title, setTitle] = useState("");
  const [keyword, setKeyword] = useState("math");
  const [visibility, setVisibility] = useState("public");
  const [notify, setNotify] = useState(false);
  const [agree, setAgree] = useState(false);
  const [titleError, setTitleError] = useState(false);
  const titleRef = useRef<HTMLInputElement | null>(null);

  return (
    <form
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        if (!title.trim()) {
          setTitleError(true);
          titleRef.current?.focus();
          return;
        }
        setTitleError(false);
        onDone({ title, keyword, visibility, notify, agree });
      }}
    >
      <ModernTextField
        ref={titleRef}
        name="title"
        label="Title"
        value={title}
        onChange={(e) => {
          setTitle(e.target.value);
          if (titleError) setTitleError(false);
        }}
        error={titleError}
        helperText={titleError && "Title is required"}
      />
      <ModernTextField
        kind="search"
        name="keyword"
        label="Keyword"
        value={keyword}
        onChange={(e) => setKeyword(e.target.value)}
        onClear={() => setKeyword("")}
      />
      <ModernRadioGroup
        name="visibility"
        label="Visibility"
        value={visibility}
        onChange={setVisibility}
        options={[
          { value: "public", label: "Public" },
          { value: "private", label: "Private" },
        ]}
      />
      <ModernToggle
        name="notify"
        label="Notify"
        checked={notify}
        onChange={(e) => setNotify(e.target.checked)}
      />
      <ModernCheckbox
        name="agree"
        label="Agree"
        checked={agree}
        onChange={(e) => setAgree(e.target.checked)}
      />
      <ModernButton type="submit">Submit</ModernButton>
    </form>
  );
}

function HookForm({ onDone }: { onDone: (values: FormValues) => void }) {
  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<FormValues>({
    defaultValues: {
      title: "",
      keyword: "math",
      visibility: "public",
      notify: false,
      agree: false,
    },
  });

  return (
    <form noValidate onSubmit={(e) => void handleSubmit(onDone)(e)}>
      <ModernTextField
        label="Title"
        error={Boolean(errors.title)}
        helperText={errors.title?.message}
        {...register("title", { required: "Title is required" })}
      />
      <ModernTextField kind="search" label="Keyword" onClear={() => {}} {...register("keyword")} />
      <Controller
        name="visibility"
        control={control}
        render={({ field }) => (
          <ModernRadioGroup
            ref={field.ref}
            name={field.name}
            label="Visibility"
            value={field.value}
            onChange={field.onChange}
            onBlur={field.onBlur}
            options={[
              { value: "public", label: "Public" },
              { value: "private", label: "Private" },
            ]}
          />
        )}
      />
      <ModernToggle label="Notify" {...register("notify")} />
      <ModernCheckbox label="Agree" {...register("agree")} />
      <ModernButton type="submit">Submit</ModernButton>
    </form>
  );
}

describe("Form patterns: plain state vs react-hook-form", () => {
  it("focuses the first invalid field and produces identical submitted values (including search clear)", async () => {
    const user = userEvent.setup();
    const results: FormValues[] = [];

    for (const Variant of [PlainStateForm, HookForm]) {
      cleanup();
      render(
        <ModernUIProvider locale="en">
          <Variant onDone={(values) => results.push(values)} />
        </ModernUIProvider>,
      );

      // Submit empty title -> focuses Title input
      await user.click(screen.getByRole("button", { name: "Submit" }));
      const titleInput = screen.getByLabelText("Title");
      expect(document.activeElement).toBe(titleInput);
      expect(screen.getByText("Title is required")).toBeTruthy();

      // Fill title, clear search keyword via clear button, toggle options, submit
      await user.type(titleInput, "Algebra 101");
      await user.click(screen.getByRole("button", { name: "Clear search" }));
      await user.click(screen.getByRole("radio", { name: "Private" }));
      await user.click(screen.getByRole("switch", { name: "Notify" }));
      await user.click(screen.getByRole("checkbox", { name: "Agree" }));
      await user.click(screen.getByRole("button", { name: "Submit" }));
    }

    expect(results).toHaveLength(2);
    expect(results[0]).toEqual({
      title: "Algebra 101",
      keyword: "",
      visibility: "private",
      notify: true,
      agree: true,
    });
    expect(results[1]).toEqual(results[0]);
  });

  it("focuses ModernRadioGroup via Controller ref when it is the first invalid field", async () => {
    const user = userEvent.setup();
    function RadioFirstForm() {
      const {
        control,
        handleSubmit,
        formState: { errors },
      } = useForm<{ mode: string }>({ defaultValues: { mode: "" } });
      return (
        <form onSubmit={(e) => void handleSubmit(() => {})(e)}>
          <Controller
            name="mode"
            control={control}
            rules={{ required: "Pick a mode" }}
            render={({ field }) => (
              <ModernRadioGroup
                ref={field.ref}
                name={field.name}
                label="Mode"
                value={field.value}
                onChange={field.onChange}
                onBlur={field.onBlur}
                error={Boolean(errors.mode)}
                helperText={errors.mode?.message}
                options={[
                  { value: "a b", label: "Alpha Beta", description: "Safe id check" },
                  { value: "c", label: "Gamma" },
                ]}
              />
            )}
          />
          <ModernButton type="submit">Go</ModernButton>
        </form>
      );
    }

    render(<RadioFirstForm />);
    await user.click(screen.getByRole("button", { name: "Go" }));
    const firstRadio = screen.getByRole("radio", { name: "Alpha Beta" });
    expect(document.activeElement).toBe(firstRadio);
    expect(firstRadio.getAttribute("aria-describedby")).not.toContain(" ");
  });

  it("updates search value and textarea DOM value under RHF setValue and reset(data)", async () => {
    const user = userEvent.setup();
    let submitted: { note: string; q: string } | null = null;
    function RhfMethodsForm() {
      const { register, setValue, reset, handleSubmit } = useForm<{ note: string; q: string }>({
        defaultValues: { note: "short", q: "initial" },
      });
      return (
        <form onSubmit={(e) => void handleSubmit((v) => (submitted = v))(e)}>
          <ModernTextField kind="textarea" label="Note" {...register("note")} />
          <ModernTextField kind="search" label="Query" onClear={() => {}} {...register("q")} />
          <button type="button" onClick={() => setValue("q", "changed")}>
            SetQuery
          </button>
          <button
            type="button"
            onClick={() => reset({ note: "line1\nline2\nline3\nline4", q: "from-reset" })}
          >
            ResetData
          </button>
          <button type="submit">Send</button>
        </form>
      );
    }

    render(
      <ModernUIProvider locale="en">
        <RhfMethodsForm />
      </ModernUIProvider>,
    );

    const qInput = screen.getByLabelText("Query") as HTMLInputElement;
    const noteInput = screen.getByLabelText("Note") as HTMLTextAreaElement;
    expect(qInput.value).toBe("initial");

    await user.click(screen.getByRole("button", { name: "SetQuery" }));
    expect(qInput.value).toBe("changed");

    await user.click(screen.getByRole("button", { name: "ResetData" }));
    expect(qInput.value).toBe("from-reset");
    expect(noteInput.value).toBe("line1\nline2\nline3\nline4");

    await user.click(screen.getByRole("button", { name: "Send" }));
    expect(submitted).toEqual({ note: "line1\nline2\nline3\nline4", q: "from-reset" });
  });
});
