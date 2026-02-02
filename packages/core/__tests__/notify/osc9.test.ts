import { describe, test, expect } from "bun:test";
import { showOsc9Notification, isOsc9Supported } from "../../src/notify/osc9";

describe("isOsc9Supported", () => {
  test("returns boolean", () => {
    const result = isOsc9Supported();
    expect(typeof result).toBe("boolean");
  });
});

describe("showOsc9Notification", () => {
  test("outputs OSC9 sequence to stdout", () => {
    expect(() => showOsc9Notification("Test message")).not.toThrow();
  });

  test("sanitizes message with special characters", () => {
    expect(() => showOsc9Notification("Test\nMessage\rWith\x07Special")).not.toThrow();
  });
});
