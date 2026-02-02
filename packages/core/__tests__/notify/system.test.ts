import { describe, test, expect, mock, beforeEach } from "bun:test";
import { sendSystemNotification } from "../../src/notify/system";

describe("sendSystemNotification", () => {
  test("resolves without error on macOS", async () => {
    await expect(sendSystemNotification("Test", "Message", 5)).resolves.toBeUndefined();
  });

  test("handles empty title and message", async () => {
    await expect(sendSystemNotification("", "", 5)).resolves.toBeUndefined();
  });
});
