export function isTTY(): boolean {
  if (process.env.AI_NOTI_FORCE_TTY === "1") {
    return true;
  }
  return process.stdout.isTTY === true;
}

export function isOsc9SupportedTerminal(): boolean {
  const termProgram = process.env.TERM_PROGRAM?.toLowerCase() || "";
  
  return (
    termProgram === "ghostty" ||
    termProgram.includes("iterm") ||
    termProgram === "wezterm" ||
    termProgram === "kaku"
  );
}

export function isKittyTerminal(): boolean {
  const termProgram = process.env.TERM_PROGRAM?.toLowerCase() || "";
  return termProgram === "kitty";
}
