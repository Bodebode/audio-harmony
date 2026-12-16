import { describe, expect, test } from "bun:test";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { songs } from "../src/data/songs";

// The phone apps play from files packed inside the app, so every song and
// cover in the catalogue must be a real file under public/.
describe("catalogue files are bundled with the app", () => {
  for (const song of songs) {
    test(`${song.title} has bundled audio and artwork`, () => {
      for (const url of [song.audioUrl, song.artwork]) {
        const path = url.split("?")[0];
        expect(path.startsWith("/")).toBe(true);
        expect(path.startsWith("/__l5e/")).toBe(false);
        expect(existsSync(join(import.meta.dir, "..", "public", path))).toBe(true);
      }
    });
  }
});
