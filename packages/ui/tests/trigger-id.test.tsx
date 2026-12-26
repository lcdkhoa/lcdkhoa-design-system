import type { ReactElement } from "react";

import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it } from "vitest";

import { ModernButton, ModernMenu, ModernPopover, ModernTooltip } from "../src";

afterEach(cleanup);

type LayerCase = {
  label: string;
  role: "menu" | "dialog";
  renderLayer: (trigger: ReactElement) => ReactElement;
};

type IdCase = {
  label: string;
  value: string | undefined;
};

type TriggerCase = {
  label: string;
  role: "button" | "link";
  build: (id: string | undefined) => ReactElement;
};

const layers: LayerCase[] = [
  {
    label: "ModernMenu",
    role: "menu",
    renderLayer: (trigger) => (
      <ModernMenu trigger={trigger} items={[{ key: "profile", label: "Hồ sơ" }]} />
    ),
  },
  {
    label: "ModernPopover",
    role: "dialog",
    renderLayer: (trigger) => (
      <ModernPopover trigger={trigger}>
        <p>Nội dung</p>
      </ModernPopover>
    ),
  },
];

const idCases: IdCase[] = [
  { label: "id={undefined}", value: undefined },
  { label: 'id=""', value: "" },
];

const triggers: TriggerCase[] = [
  {
    label: "plain button",
    role: "button",
    build: (id) => (
      <button type="button" id={id}>
        Tài khoản
      </button>
    ),
  },
  {
    label: "button in ModernTooltip",
    role: "button",
    build: (id) => (
      <ModernTooltip title="Mở tuỳ chọn">
        <button type="button" id={id}>
          Tài khoản
        </button>
      </ModernTooltip>
    ),
  },
  {
    label: "ModernButton asChild",
    role: "link",
    build: (id) => (
      <ModernButton asChild>
        <a href="#tai-khoan" id={id}>
          Tài khoản
        </a>
      </ModernButton>
    ),
  },
];

const emptyIdCases = layers.flatMap((layer) =>
  idCases.flatMap((idCase) =>
    triggers.map((trigger) => ({
      title: `${layer.label} / ${idCase.label} / ${trigger.label}`,
      layer,
      idCase,
      trigger,
    })),
  ),
);

describe.each(emptyIdCases)("$title", ({ layer, idCase, trigger }) => {
  it("still names the layer from the trigger", async () => {
    const user = userEvent.setup();
    render(layer.renderLayer(trigger.build(idCase.value)));

    // The page behind an open menu is aria-hidden, so grab the trigger first.
    const button = screen.getByRole(trigger.role, { name: "Tài khoản" });
    await user.click(button);

    const layerElement = await screen.findByRole(layer.role, { name: "Tài khoản" });
    const labelledBy = layerElement.getAttribute("aria-labelledby");
    const liveTrigger = screen.getByRole(trigger.role, { name: "Tài khoản", hidden: true });
    const triggerId = liveTrigger.getAttribute("id");

    expect(triggerId).toBeTruthy();
    expect(triggerId).toBe(labelledBy);
  });
});

const explicitIdCases = layers.flatMap((layer) =>
  triggers.map((trigger) => ({
    title: `${layer.label} / ${trigger.label} / id="my-trigger"`,
    layer,
    trigger,
  })),
);

describe.each(explicitIdCases)("$title", ({ layer, trigger }) => {
  it("keeps the id written on the trigger", async () => {
    const user = userEvent.setup();
    render(layer.renderLayer(trigger.build("my-trigger")));

    const button = screen.getByRole(trigger.role, { name: "Tài khoản" });
    await user.click(button);

    const layerElement = await screen.findByRole(layer.role, { name: "Tài khoản" });
    const liveTrigger = screen.getByRole(trigger.role, { name: "Tài khoản", hidden: true });

    expect(liveTrigger.getAttribute("id")).toBe("my-trigger");
    expect(layerElement.getAttribute("aria-labelledby")).toBe("my-trigger");
  });
});

describe.each(layers)("$label", (layer) => {
  const Rows = ({ active, omitKey }: { active: "Một" | "Hai"; omitKey: boolean }) => (
    <>
      {(["Một", "Hai"] as const).map((name) => {
        const idProps: { id?: string | undefined } =
          name === active ? { id: "active-row" } : omitKey ? {} : { id: undefined };

        return (
          <div key={name}>
            {layer.renderLayer(
              <ModernTooltip title="Mở tuỳ chọn">
                <button type="button" {...idProps}>
                  {name}
                </button>
              </ModernTooltip>,
            )}
          </div>
        );
      })}
    </>
  );

  it.each([false, true])("moves the id to the active row (omitKey: %s)", async (omitKey) => {
    const user = userEvent.setup();
    const { rerender } = render(<Rows active="Một" omitKey={omitKey} />);
    rerender(<Rows active="Hai" omitKey={omitKey} />);

    const active = screen.getByRole("button", { name: "Hai" });
    const inactive = screen.getByRole("button", { name: "Một" });

    expect(active.getAttribute("id")).toBe("active-row");

    const inactiveId = inactive.getAttribute("id");
    expect(inactiveId).toBeTruthy();
    expect(inactiveId).not.toBe("active-row");

    await user.click(active);

    const layerElement = await screen.findByRole(layer.role, { name: "Hai" });
    expect(layerElement.getAttribute("aria-labelledby")).toBe("active-row");
  });
});

it("ModernTooltip alone adds no id attribute to its trigger", () => {
  render(
    <ModernTooltip title="Mở tuỳ chọn">
      <button type="button" id={undefined}>
        Tài khoản
      </button>
    </ModernTooltip>,
  );

  const button = screen.getByRole("button", { name: "Tài khoản" });
  expect(button.hasAttribute("id")).toBe(false);
});
