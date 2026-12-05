import { describe, expect, it } from "bun:test";
import { readFileSync } from "node:fs";
import { DEFAULT_THEME, resolveTheme, THEMES } from "../src/lib/theme";

describe("listener theme preferences", () => {
  it("defaults to Night for a new listener", () => {
    expect(DEFAULT_THEME).toBe("night");
    expect(resolveTheme(null)).toBe("night");
  });
  it("offers exactly the three requested choices", () => {
    expect(THEMES).toEqual(["night", "heritage", "ivory"]);
  });
  it("restores each saved choice", () => {
    expect(resolveTheme("night")).toBe("night");
    expect(resolveTheme("heritage")).toBe("heritage");
    expect(resolveTheme("ivory")).toBe("ivory");
  });
  it("falls back to Night for an invalid saved choice", () => {
    expect(resolveTheme("unknown")).toBe("night");
  });
  it("labels the first settings choice Default", () => {
    const settings = readFileSync("src/pages/Settings.tsx", "utf8");
    expect(settings.match(/id: "night", label: "([^"]+)"/)?.[1]).toBe("Default");
    expect(settings).not.toContain('label: "Night"');
  });
});