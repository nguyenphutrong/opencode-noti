/**
 * Create a debounced version of a function
 * Prevents spam by only allowing execution once per time window
 */
export function createDebounce<T extends (...args: any[]) => any>(
  fn: T,
  delayMs: number
): T {
  const lastCallTimes = new Map<string, number>();

  return ((...args: Parameters<T>): ReturnType<T> | void => {
    const key = JSON.stringify(args);
    const now = Date.now();
    const lastCall = lastCallTimes.get(key);

    if (lastCall && now - lastCall < delayMs) {
      return; // Skip if within debounce window
    }

    lastCallTimes.set(key, now);
    return fn(...args);
  }) as T;
}
