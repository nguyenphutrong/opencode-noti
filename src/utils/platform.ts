import { platform } from "os";

export type Platform = "darwin" | "linux" | "win32";

/**
 * Get the current platform
 */
export function getPlatform(): Platform {
  const p = platform();
  if (p === "darwin") return "darwin";
  if (p === "win32") return "win32";
  return "linux"; // Default to linux for all unix-like systems
}

/**
 * Check if running on macOS
 */
export function isMac(): boolean {
  return getPlatform() === "darwin";
}

/**
 * Check if running on Linux
 */
export function isLinux(): boolean {
  return getPlatform() === "linux";
}

/**
 * Check if running on Windows
 */
export function isWindows(): boolean {
  return getPlatform() === "win32";
}
