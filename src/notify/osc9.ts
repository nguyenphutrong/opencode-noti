import { sanitize } from "../utils/sanitize";
import { isTTY, isOsc9SupportedTerminal } from "../utils/tty";

const lastSendTimes = new Map<string, number>();
const DEBOUNCE_MS = 1000;

/**
 * Check if OSC 9 notifications are supported in current environment
 */
export function isOsc9Supported(): boolean {
  return isTTY() && isOsc9SupportedTerminal();
}

/**
 * Send OSC 9 desktop notification (iTerm/Ghostty)
 * Click notification focuses terminal window
 */
export function showOsc9Notification(message: string): void {
  if (!isOsc9Supported()) {
    return;
  }

  const now = Date.now();
  if (lastSendTimes.has(message)) {
    const lastTime = lastSendTimes.get(message)!;
    if (now - lastTime < DEBOUNCE_MS) {
      return;
    }
  }

  const sanitizedMessage = sanitize(message);
  const osc9 = `\x1b]9;${sanitizedMessage}\x1b\\`;

  process.stdout.write(osc9);
  lastSendTimes.set(message, now);
}
