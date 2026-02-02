import { exec } from "child_process";
import { promisify } from "util";

const execAsync = promisify(exec);

/**
 * Get the name of the currently focused application (macOS only)
 * Returns null on other platforms or if detection fails
 */
export async function getFocusedApp(): Promise<string | null> {
  if (process.platform !== "darwin") {
    return null;
  }

  try {
    const { stdout } = await execAsync(
      `osascript -e 'tell application "System Events" to get name of first application process whose frontmost is true'`
    );
    return stdout.trim();
  } catch {
    return null;
  }
}

/**
 * Check if a specific terminal is currently focused
 */
export async function isTerminalFocused(terminals: string[] = ["ghostty", "kitty", "iTerm2", "Terminal"]): Promise<boolean> {
  const focusedApp = await getFocusedApp();
  if (!focusedApp) return false;
  
  return terminals.some(term => focusedApp.toLowerCase().includes(term.toLowerCase()));
}
