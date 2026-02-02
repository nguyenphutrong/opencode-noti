import {
  loadConfig,
  sendSystemNotification,
  playSound,
  showOsc9Notification,
  isEventSoundEnabled,
  isEventNotificationEnabled,
  isEventOsc9Enabled,
  getMessage,
  getSoundPath,
  type EventType,
} from "@ai-noti/core";

const CLAUDE_TO_CANONICAL: Record<string, EventType> = {
  PermissionRequest: "permission",
  Stop: "complete",
  Notification: "complete",
  SubagentStop: "subagent_complete",
  PostToolUseFailure: "error",
};

export async function notifyCommand(options: {
  event?: string;
  title?: string;
  message?: string;
}): Promise<void> {
  const config = loadConfig();
  const testMode = process.env.AI_NOTI_TEST_MODE === "1";

  let eventType: EventType;
  let title: string;
  let message: string;

  // If event provided via flags
  if (options.event) {
    eventType = options.event as EventType;
    title = options.title || "ai-noti";
    message = options.message || getMessage(config, eventType);
  } else {
    // Read from stdin (Claude Code hook format)
    const stdinData = await readStdin();
    if (!stdinData) {
      console.error("Error: No input provided. Use --event or pipe JSON to stdin.");
      process.exit(1);
    }

    let hookData: any;
    try {
      hookData = JSON.parse(stdinData);
    } catch (error) {
      console.error("Error: Malformed JSON on stdin");
      process.exit(1);
    }

    const hookEventName = hookData.hook_event_name;
    if (!hookEventName) {
      console.error("Error: Missing hook_event_name field in JSON");
      process.exit(1);
    }

    const mappedEvent = CLAUDE_TO_CANONICAL[hookEventName];
    if (!mappedEvent) {
      console.error(`Warning: Unknown hook event: ${hookEventName}`);
      return;
    }
    eventType = mappedEvent;

    title = "Claude Code";
    message = getMessage(config, eventType);
  }

  if (testMode) {
    console.log(`[TEST MODE] Would notify: ${eventType} - ${title}: ${message}`);
    return;
  }

  const promises: Promise<void>[] = [];

  if (isEventOsc9Enabled(config, eventType)) {
    showOsc9Notification(message);
  }

  if (isEventSoundEnabled(config, eventType)) {
    const soundPath = getSoundPath(config, eventType);
    if (soundPath) {
      promises.push(playSound(soundPath));
    }
  }

  if (isEventNotificationEnabled(config, eventType)) {
    promises.push(sendSystemNotification(title, message, config.timeout));
  }

  await Promise.allSettled(promises);
}

async function readStdin(): Promise<string> {
  if (process.stdin.isTTY) {
    return "";
  }

  const chunks: Buffer[] = [];
  for await (const chunk of process.stdin) {
    chunks.push(chunk);
  }
  return Buffer.concat(chunks).toString("utf-8");
}
