import { describe, expect, it } from "vitest";
import { checkRelease } from "../check-release.mjs";

const versions = {
  "@lcdkhoa/design-tokens": "0.1.0",
  "@lcdkhoa/ui": "0.1.0",
};

describe("checkRelease", () => {
  it("passes when tag matches both package versions on release/publish", () => {
    expect(checkRelease({ tag: "v0.1.0", versions, isOnReleaseBranch: true })).toEqual([]);
  });

  it("fails with one error when commit is not on release/publish", () => {
    const errors = checkRelease({ tag: "v0.1.0", versions, isOnReleaseBranch: false });
    expect(errors).toHaveLength(1);
    expect(errors[0]).toMatch(/origin\/release\/publish/);
  });

  it("fails with one error per mismatched package version", () => {
    const errors = checkRelease({ tag: "v0.2.0", versions, isOnReleaseBranch: true });
    expect(errors).toHaveLength(2);
    expect(errors[0]).toContain("@lcdkhoa/design-tokens");
    expect(errors[0]).toContain("0.1.0");
    expect(errors[0]).toContain("0.2.0");
    expect(errors[1]).toContain("@lcdkhoa/ui");
  });

  it("fails with one error and skips version checks for a tag without v prefix", () => {
    const errors = checkRelease({ tag: "0.1.0", versions, isOnReleaseBranch: true });
    expect(errors).toHaveLength(1);
    expect(errors[0]).toMatch(/0\.1\.0/);
  });

  it("fails with one error and skips version checks for a prerelease suffix", () => {
    const errors = checkRelease({ tag: "v0.1.0-beta.1", versions, isOnReleaseBranch: true });
    expect(errors).toHaveLength(1);
    expect(errors[0]).toMatch(/v0\.1\.0-beta\.1/);
    expect(errors[0]).toMatch(/latest/);
  });

  it("reports both bad tag format and non-release commit", () => {
    const errors = checkRelease({ tag: "v0.1.0-rc.1", versions, isOnReleaseBranch: false });
    expect(errors).toHaveLength(2);
  });
});
