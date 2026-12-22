import type { Scheme, Skin, SkinId } from "../types";
import { bangXanh } from "./bang-xanh";
import { hocVui } from "./hoc-vui";
import { hopMau } from "./hop-mau";
import { inkMist } from "./ink-mist";
import { mucTim } from "./muc-tim";
import { nhaNho } from "./nha-nho";
import { tiaSang } from "./tia-sang";

export const DEFAULT_SKIN_ID: SkinId = "nha-nho";

export const SKINS: Record<SkinId, Skin> = {
  "nha-nho": nhaNho,
  "hoc-vui": hocVui,
  "hop-mau": hopMau,
  "muc-tim": mucTim,
  "bang-xanh": bangXanh,
  "tia-sang": tiaSang,
  "ink-mist": inkMist,
};

export const SKIN_IDS: readonly SkinId[] = [
  "nha-nho",
  "hoc-vui",
  "hop-mau",
  "muc-tim",
  "bang-xanh",
  "tia-sang",
  "ink-mist",
];

export function isSkinId(value: unknown): value is SkinId {
  return typeof value === "string" && Object.hasOwn(SKINS, value);
}

export function getSkin(id?: string | null): Skin {
  if (id && isSkinId(id)) {
    return SKINS[id];
  }
  return nhaNho;
}

export function resolveScheme(skin: Skin, wanted?: Scheme | null): Scheme {
  if (wanted === "dark" && skin.dark) return "dark";
  return "light";
}
