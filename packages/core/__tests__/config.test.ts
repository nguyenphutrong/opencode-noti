import { describe, test, expect } from "bun:test";
import { loadConfig, DEFAULT_CONFIG } from "../src/config";

describe("loadConfig", () => {
  test("returns config object with expected properties", () => {
    const config = loadConfig();
    expect(config).toHaveProperty("sound");
    expect(config).toHaveProperty("notification");
    expect(config).toHaveProperty("osc9");
    expect(config).toHaveProperty("timeout");
    expect(config).toHaveProperty("events");
    expect(config).toHaveProperty("messages");
    expect(config).toHaveProperty("sounds");
  });

  test("has all required event types in config", () => {
    const config = loadConfig();
    expect(config.events).toHaveProperty("permission");
    expect(config.events).toHaveProperty("complete");
    expect(config.events).toHaveProperty("subagent_complete");
    expect(config.events).toHaveProperty("error");
    expect(config.events).toHaveProperty("question");
  });

  test("default config has expected values", () => {
    expect(DEFAULT_CONFIG.sound).toBe(true);
    expect(DEFAULT_CONFIG.notification).toBe(true);
    expect(DEFAULT_CONFIG.osc9).toBe(true);
    expect(DEFAULT_CONFIG.timeout).toBe(5);
  });
});
