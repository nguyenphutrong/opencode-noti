/**
 * Check if stdout is a TTY (terminal)
 */
export function isTTY(): boolean {
  return process.stdout.isTTY === true;
}

/**
 * Check if running in a supported terminal for OSC 9
 */
export function isOsc9SupportedTerminal(): boolean {
  const termProgram = process.env.TERM_PROGRAM?.toLowerCase() || "";
  if (!termProgram) return false;
  
  // Ghostty, iTerm, WezTerm, and Kaku support OSC 9
  return (
    termProgram === "ghostty" ||
    termProgram.includes("iterm") ||
    termProgram === "wezterm" ||
    termProgram === "kaku"
  );
}
