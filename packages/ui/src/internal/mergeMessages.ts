export function mergeMessages<T extends object>(base: T, overrides?: Partial<T>): T {
  if (!overrides) return base;
  const merged = { ...base };
  for (const key of Object.keys(overrides) as Array<keyof T>) {
    const val = overrides[key];
    if (val !== undefined) {
      merged[key] = val as T[keyof T];
    }
  }
  return merged;
}
