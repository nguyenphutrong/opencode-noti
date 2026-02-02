import { describe, test, expect } from "bun:test";
import { createDebounce } from "../../src/utils/debounce";

describe("createDebounce", () => {
  test("creates a debounced function", () => {
    let callCount = 0;
    const fn = createDebounce(() => callCount++, 100);

    fn();
    fn();
    fn();

    expect(callCount).toBe(1);
  });

  test("prevents rapid calls within time window", () => {
    let callCount = 0;
    const fn = createDebounce(() => callCount++, 100);

    fn();
    fn();

    expect(callCount).toBe(1);
  });
});
