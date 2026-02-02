import { openSync, writeSync, closeSync } from "fs";
import { sanitize } from "../utils/sanitize";
import { isOsc9SupportedTerminal, isKittyTerminal } from "../utils/tty";

const lastSendTimes = new Map<string, number>();
const DEBOUNCE_MS = 1000;

function canWriteToTty(): boolean {
  try {
    const fd = openSync("/dev/tty", "w");
    closeSync(fd);
    return true;
  } catch {
    return false;
  }
}

function writeToTty(data: string): void {
  try {
    const fd = openSync("/dev/tty", "w");
    writeSync(fd, data);
    closeSync(fd);
  } catch {
    process.stdout.write(data);
  }
}

export function isOsc9Supported(): boolean {
  return (isOsc9SupportedTerminal() || isKittyTerminal()) && canWriteToTty();
}

export function showOsc9Notification(message: string): void {
  const isOsc9 = isOsc9SupportedTerminal();
  const isKitty = isKittyTerminal();
  
  if (!isOsc9 && !isKitty) {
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
  
  if (isKitty) {
    const osc99 = `\x1b]99;i=1:d=0;${sanitizedMessage}\x1b\\`;
    writeToTty(osc99);
  } else {
    const osc9 = `\x1b]9;${sanitizedMessage}\x1b\\`;
    writeToTty(osc9);
  }
  
  lastSendTimes.set(message, now);
}
