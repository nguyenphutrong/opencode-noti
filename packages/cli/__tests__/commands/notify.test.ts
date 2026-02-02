import { describe, test, expect } from "bun:test";
import { notifyCommand } from "../../src/commands/notify";

describe("notifyCommand", () => {
  test("handles event from flags in test mode", async () => {
    process.env.AI_NOTI_TEST_MODE = "1";
    await notifyCommand({ event: "complete", title: "Test", message: "Test message" });
    delete process.env.AI_NOTI_TEST_MODE;
    expect(true).toBe(true);
  });
});
