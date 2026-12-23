export interface ModernFilterOption {
  value: string;
  label: string;
  searchText?: string;
}

export type ModernFilterGroup =
  | {
      name: string;
      label: string;
      type: "multiselect";
      options: ModernFilterOption[];
      searchable?: boolean;
    }
  | { name: string; label: string; type: "single"; options: ModernFilterOption[] }
  | { name: string; label: string; type: "dateRange" };

export type ModernFilterValues = Record<string, string[] | undefined>;

export function isGroupActive(
  group: Pick<ModernFilterGroup, "type"> | undefined,
  value: string[] | undefined,
): boolean {
  if (!value || value.length === 0) return false;
  if (group?.type === "dateRange" && value[0] === "custom") {
    return value.slice(1).some((entry) => entry.trim().length > 0);
  }
  return true;
}

export function pruneInactiveFilters(
  values: ModernFilterValues,
  config: ModernFilterGroup[],
): ModernFilterValues {
  const byName = new Map<string, ModernFilterGroup>();
  for (const group of config) {
    byName.set(group.name, group);
  }
  const result: ModernFilterValues = {};
  for (const [key, value] of Object.entries(values)) {
    if (isGroupActive(byName.get(key), value)) {
      result[key] = value;
    }
  }
  return result;
}

export function countActiveFilters(
  values: ModernFilterValues,
  config: ModernFilterGroup[],
): number {
  const byName = new Map<string, ModernFilterGroup>();
  for (const group of config) {
    byName.set(group.name, group);
  }
  let count = 0;
  for (const [key, value] of Object.entries(values)) {
    if (isGroupActive(byName.get(key), value)) {
      count += 1;
    }
  }
  return count;
}
