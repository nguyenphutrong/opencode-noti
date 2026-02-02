import { readFileSync, existsSync } from "fs";
import { join } from "path";
import { homedir } from "os";

export type EventType =
  | "permission"
  | "complete"
  | "subagent_complete"
  | "error"
  | "question";

export interface EventConfig {
  sound: boolean;
  notification: boolean;
  osc9: boolean;
}

export interface NotifierConfig {
  sound: boolean;
  notification: boolean;
  osc9: boolean;
  timeout: number;
  showProjectName: boolean;
  focusDetection: boolean;
  events: {
    permission: EventConfig;
    complete: EventConfig;
    subagent_complete: EventConfig;
    error: EventConfig;
    question: EventConfig;
  };
  messages: {
    permission: string;
    complete: string;
    subagent_complete: string;
    error: string;
    question: string;
  };
  sounds: {
    permission: string | null;
    complete: string | null;
    subagent_complete: string | null;
    error: string | null;
    question: string | null;
  };
}

const DEFAULT_EVENT_CONFIG: EventConfig = {
  sound: true,
  notification: true,
  osc9: true,
};

export const DEFAULT_CONFIG: NotifierConfig = {
  sound: true,
  notification: true,
  osc9: true,
  timeout: 5,
  showProjectName: true,
  focusDetection: false,
  events: {
    permission: { ...DEFAULT_EVENT_CONFIG },
    complete: { ...DEFAULT_EVENT_CONFIG },
    subagent_complete: { sound: false, notification: false, osc9: false },
    error: { ...DEFAULT_EVENT_CONFIG },
    question: { ...DEFAULT_EVENT_CONFIG },
  },
  messages: {
    permission: "Permission needed",
    complete: "Task completed",
    subagent_complete: "Subagent completed",
    error: "Error occurred",
    question: "Question asked",
  },
  sounds: {
    permission: null,
    complete: null,
    subagent_complete: null,
    error: null,
    question: null,
  },
};

function getConfigPath(): string {
  return join(homedir(), ".config", "opencode", "opencode-noti.json");
}

function parseEventConfig(
  userEvent: boolean | { sound?: boolean; notification?: boolean; osc9?: boolean } | undefined,
  defaultConfig: EventConfig
): EventConfig {
  if (userEvent === undefined) {
    return defaultConfig;
  }

  if (typeof userEvent === "boolean") {
    return {
      sound: userEvent,
      notification: userEvent,
      osc9: userEvent,
    };
  }

  return {
    sound: userEvent.sound ?? defaultConfig.sound,
    notification: userEvent.notification ?? defaultConfig.notification,
    osc9: userEvent.osc9 ?? defaultConfig.osc9,
  };
}

export function loadConfig(): NotifierConfig {
  const configPath = getConfigPath();

  if (!existsSync(configPath)) {
    return DEFAULT_CONFIG;
  }

  try {
    const fileContent = readFileSync(configPath, "utf-8");
    const userConfig = JSON.parse(fileContent);

    const globalSound = userConfig.sound ?? DEFAULT_CONFIG.sound;
    const globalNotification = userConfig.notification ?? DEFAULT_CONFIG.notification;
    const globalOsc9 = userConfig.osc9 ?? DEFAULT_CONFIG.osc9;

    const defaultWithGlobal: EventConfig = {
      sound: globalSound,
      notification: globalNotification,
      osc9: globalOsc9,
    };

    return {
      sound: globalSound,
      notification: globalNotification,
      osc9: globalOsc9,
      timeout:
        typeof userConfig.timeout === "number" && userConfig.timeout > 0
          ? userConfig.timeout
          : DEFAULT_CONFIG.timeout,
      showProjectName: userConfig.showProjectName ?? DEFAULT_CONFIG.showProjectName,
      focusDetection: userConfig.focusDetection ?? DEFAULT_CONFIG.focusDetection,
      events: {
        permission: parseEventConfig(
          userConfig.events?.permission ?? userConfig.permission,
          defaultWithGlobal
        ),
        complete: parseEventConfig(
          userConfig.events?.complete ?? userConfig.complete,
          defaultWithGlobal
        ),
        subagent_complete: parseEventConfig(
          userConfig.events?.subagent_complete ?? userConfig.subagent_complete,
          { sound: false, notification: false, osc9: false }
        ),
        error: parseEventConfig(
          userConfig.events?.error ?? userConfig.error,
          defaultWithGlobal
        ),
        question: parseEventConfig(
          userConfig.events?.question ?? userConfig.question,
          defaultWithGlobal
        ),
      },
      messages: {
        permission: userConfig.messages?.permission ?? DEFAULT_CONFIG.messages.permission,
        complete: userConfig.messages?.complete ?? DEFAULT_CONFIG.messages.complete,
        subagent_complete:
          userConfig.messages?.subagent_complete ?? DEFAULT_CONFIG.messages.subagent_complete,
        error: userConfig.messages?.error ?? DEFAULT_CONFIG.messages.error,
        question: userConfig.messages?.question ?? DEFAULT_CONFIG.messages.question,
      },
      sounds: {
        permission: userConfig.sounds?.permission ?? DEFAULT_CONFIG.sounds.permission,
        complete: userConfig.sounds?.complete ?? DEFAULT_CONFIG.sounds.complete,
        subagent_complete:
          userConfig.sounds?.subagent_complete ?? DEFAULT_CONFIG.sounds.subagent_complete,
        error: userConfig.sounds?.error ?? DEFAULT_CONFIG.sounds.error,
        question: userConfig.sounds?.question ?? DEFAULT_CONFIG.sounds.question,
      },
    };
  } catch {
    return DEFAULT_CONFIG;
  }
}

export function isEventSoundEnabled(config: NotifierConfig, event: EventType): boolean {
  return config.events[event].sound;
}

export function isEventNotificationEnabled(config: NotifierConfig, event: EventType): boolean {
  return config.events[event].notification;
}

export function isEventOsc9Enabled(config: NotifierConfig, event: EventType): boolean {
  return config.events[event].osc9;
}

export function getMessage(config: NotifierConfig, event: EventType): string {
  return config.messages[event];
}

export function getSoundPath(config: NotifierConfig, event: EventType): string | null {
  return config.sounds[event];
}
