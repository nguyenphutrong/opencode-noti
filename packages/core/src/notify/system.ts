import { exec } from "child_process";
import { promisify } from "util";
import { getPlatform } from "../utils/platform";

const execAsync = promisify(exec);
const lastNotifyTimes = new Map<string, number>();
const DEBOUNCE_MS = 1000;

let hasTerminalNotifier: boolean | null = null;

async function checkTerminalNotifier(): Promise<boolean> {
  if (hasTerminalNotifier !== null) return hasTerminalNotifier;
  try {
    await execAsync("which terminal-notifier");
    hasTerminalNotifier = true;
  } catch {
    hasTerminalNotifier = false;
  }
  return hasTerminalNotifier;
}

function escapeShell(str: string): string {
  return str.replace(/"/g, '\\"');
}

async function sendOnMac(title: string, message: string): Promise<void> {
  const escapedTitle = escapeShell(title);
  const escapedMessage = escapeShell(message);
  
  if (await checkTerminalNotifier()) {
    await execAsync(`terminal-notifier -title "${escapedTitle}" -message "${escapedMessage}" -sound default`);
  } else {
    await execAsync(
      `osascript -e 'display notification "${escapedMessage}" with title "${escapedTitle}"'`
    );
  }
}

async function sendOnLinux(title: string, message: string, timeout: number): Promise<void> {
  const timeoutMs = timeout * 1000;
  await execAsync(`notify-send "${escapeShell(title)}" "${escapeShell(message)}" --expire-time=${timeoutMs}`);
}

async function sendOnWindows(title: string, message: string): Promise<void> {
  const escapedTitle = escapeShell(title);
  const escapedMessage = escapeShell(message);
  const script = `
    [Windows.UI.Notifications.ToastNotificationManager, Windows.UI.Notifications, ContentType = WindowsRuntime] | Out-Null
    $template = [Windows.UI.Notifications.ToastNotificationManager]::GetTemplateContent([Windows.UI.Notifications.ToastTemplateType]::ToastText02)
    $template.SelectSingleNode('//text[@id="1"]').InnerText = "${escapedTitle}"
    $template.SelectSingleNode('//text[@id="2"]').InnerText = "${escapedMessage}"
    $toast = [Windows.UI.Notifications.ToastNotification]::new($template)
    [Windows.UI.Notifications.ToastNotificationManager]::CreateToastNotifier('OpenCode').Show($toast)
  `;
  await execAsync(`powershell -Command "${script}"`);
}

/**
 * Send system notification cross-platform
 * Skips gracefully if notification system unavailable
 */
export async function sendSystemNotification(
  title: string,
  message: string,
  timeout: number = 5
): Promise<void> {
  const key = `${title}:${message}`;
  const now = Date.now();
  const lastTime = lastNotifyTimes.get(key);
  
  if (lastTime && now - lastTime < DEBOUNCE_MS) {
    return;
  }

  lastNotifyTimes.set(key, now);

  const platform = getPlatform();

  try {
    if (platform === "darwin") {
      await sendOnMac(title, message);
    } else if (platform === "linux") {
      await sendOnLinux(title, message, timeout);
    } else if (platform === "win32") {
      await sendOnWindows(title, message);
    }
  } catch {
    // Silent fail
  }
}
