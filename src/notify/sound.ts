import { spawn } from "child_process";
import { getPlatform } from "../utils/platform";

const lastPlayTimes = new Map<string, number>();
const DEBOUNCE_MS = 1000;

async function runCommand(command: string, args: string[]): Promise<boolean> {
  return new Promise((resolve) => {
    const proc = spawn(command, args, {
      stdio: "ignore",
      detached: false,
    });

    proc.on("error", () => resolve(false));
    proc.on("close", (code) => resolve(code === 0));
  });
}

async function playOnMac(soundPath: string): Promise<boolean> {
  return runCommand("afplay", ["-v", "0.3", soundPath]);
}

async function playOnLinux(soundPath: string): Promise<boolean> {
  const players = [
    { cmd: "paplay", args: [soundPath] },
    { cmd: "aplay", args: [soundPath] },
    { cmd: "mpv", args: ["--no-video", "--no-terminal", soundPath] },
    { cmd: "ffplay", args: ["-nodisp", "-autoexit", "-loglevel", "quiet", soundPath] },
  ];

  for (const player of players) {
    const success = await runCommand(player.cmd, player.args);
    if (success) return true;
  }

  return false;
}

async function playOnWindows(soundPath: string): Promise<boolean> {
  const script = `& { (New-Object Media.SoundPlayer $args[0]).PlaySync() }`;
  return runCommand("powershell", ["-c", script, soundPath]);
}

/**
 * Play sound file cross-platform
 * Skips gracefully if no sound player available
 */
export async function playSound(soundPath: string): Promise<void> {
  if (!soundPath) return;

  const now = Date.now();
  const lastTime = lastPlayTimes.get(soundPath);
  if (lastTime && now - lastTime < DEBOUNCE_MS) {
    return;
  }

  lastPlayTimes.set(soundPath, now);

  const platform = getPlatform();

  try {
    if (platform === "darwin") {
      await playOnMac(soundPath);
    } else if (platform === "linux") {
      await playOnLinux(soundPath);
    } else if (platform === "win32") {
      await playOnWindows(soundPath);
    }
  } catch {
    // Silent fail - notification will still work
  }
}
