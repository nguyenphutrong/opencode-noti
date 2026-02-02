import type { Plugin, PluginInput } from "@opencode-ai/plugin";
import { basename } from "path";
import {
  loadConfig,
  isEventOsc9Enabled,
  isEventSoundEnabled,
  isEventNotificationEnabled,
  getMessage,
  getSoundPath,
  type EventType,
} from "@ai-noti/core";
import { showOsc9Notification } from "@ai-noti/core";
import { playSound } from "@ai-noti/core";
import { sendSystemNotification } from "@ai-noti/core";
import { isTerminalFocused } from "@ai-noti/core";

function getProjectName(directory: string | null): string {
  if (!directory) return "OpenCode";
  return basename(directory);
}

async function handleEvent(
  _client: PluginInput["client"],
  config: ReturnType<typeof loadConfig>,
  eventType: EventType,
  projectName: string
): Promise<void> {
  if (config.focusDetection) {
    const isFocused = await isTerminalFocused();
    if (isFocused) {
      return;
    }
  }

  const message = getMessage(config, eventType);
  const title = config.showProjectName ? `${projectName}` : "OpenCode";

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

async function isChildSession(
  client: PluginInput["client"],
  sessionID: string
): Promise<boolean> {
  try {
    const response = await client.session.get({ path: { id: sessionID } });
    return !!response.data?.parentID;
  } catch {
    return false;
  }
}

function getSessionIDFromEvent(event: unknown): string | null {
  const sessionID = (event as any)?.properties?.sessionID;
  if (typeof sessionID === "string" && sessionID.length > 0) {
    return sessionID;
  }
  return null;
}

export const NotificationPlugin: Plugin = async ({ client, directory }) => {
  const config = loadConfig();
  const projectName = getProjectName(directory);

  return {
    event: async ({ event }) => {
      if (event.type === "permission.updated" || (event as any).type === "permission.asked") {
        await handleEvent(client, config, "permission", projectName);
      }

      if (event.type === "session.idle") {
        const sessionID = getSessionIDFromEvent(event);
        if (sessionID) {
          const isChild = await isChildSession(client, sessionID);
          const eventType = isChild ? "subagent_complete" : "complete";
          await handleEvent(client, config, eventType, projectName);
        } else {
          await handleEvent(client, config, "complete", projectName);
        }
      }

      if (event.type === "session.error") {
        await handleEvent(client, config, "error", projectName);
      }
    },
    "tool.execute.before": async (input) => {
      if (input.tool === "question") {
        await handleEvent(client, config, "question", projectName);
      }
    },
  };
};

export default NotificationPlugin;
