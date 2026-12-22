export async function writeClipboardText(value: string): Promise<void> {
  const clipboard = typeof navigator !== "undefined" ? navigator.clipboard : undefined;
  if (!clipboard || typeof clipboard.writeText !== "function") {
    throw new Error("Clipboard API unavailable");
  }
  await clipboard.writeText(value);
}
