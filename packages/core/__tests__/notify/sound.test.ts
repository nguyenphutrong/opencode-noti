import { describe, test, expect } from "bun:test";
import { playSound } from "../../src/notify/sound";

describe("playSound", () => {
  test("resolves without error for valid sound path", async () => {
    await expect(playSound("/System/Library/Sounds/Glass.aiff")).resolves.toBeUndefined();
  });

  test("handles missing sound file gracefully", async () => {
    await expect(playSound("/nonexistent/sound.wav")).resolves.toBeUndefined();
  });
});
