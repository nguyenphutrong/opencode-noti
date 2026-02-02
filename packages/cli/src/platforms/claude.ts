import { readFileSync, writeFileSync, existsSync, mkdirSync } from "fs";
import { join } from "path";
import { homedir } from "os";
import { checkbox } from "@inquirer/prompts";

const EVENT_CHOICES = [
  { name: "Permission requests", value: "permission", checked: true },
  { name: "Task completion", value: "complete", checked: true },
  { name: "Subagent completion", value: "subagent_complete", checked: false },
  { name: "Errors", value: "error", checked: true },
];

const HOOK_MAPPING: Record<string, string> = {
  permission: "PermissionRequest",
  complete: "Stop",
  subagent_complete: "SubagentStop",
  error: "PostToolUseFailure",
};

export async function setupClaude(options: {
  nonInteractive?: boolean;
  events?: string;
}): Promise<void> {
  const configDir = join(homedir(), ".claude");
  const configPath = join(configDir, "settings.json");

  if (!existsSync(configDir)) {
    mkdirSync(configDir, { recursive: true });
  }

  let config: any = { hooks: {} };
  if (existsSync(configPath)) {
    try {
      const content = readFileSync(configPath, "utf-8");
      config = JSON.parse(content);
    } catch (error) {
      console.error(`Error reading ${configPath}:`, error);
      process.exit(1);
    }
  }

  if (!config.hooks) {
    config.hooks = {};
  }

  let selectedEvents: string[];

  if (options.nonInteractive && options.events) {
    selectedEvents = options.events.split(",").map((e) => e.trim());
  } else {
    selectedEvents = await checkbox({
      message: "Select events to enable notifications for:",
      choices: EVENT_CHOICES,
    });
  }

  const aiNotiPath = "ai-noti";

  for (const event of selectedEvents) {
    const hookName = HOOK_MAPPING[event];
    if (!hookName) continue;

    const hookCommand = `${aiNotiPath} notify`;

    if (config.hooks[hookName]) {
      console.log(`✓ Hook '${hookName}' already exists, skipping`);
    } else {
      config.hooks[hookName] = hookCommand;
      console.log(`✓ Added hook: ${hookName} -> ${hookCommand}`);
    }
  }

  try {
    writeFileSync(configPath, JSON.stringify(config, null, 2));
    console.log(`\n✓ Updated ${configPath}`);
  } catch (error) {
    console.error(`Error writing ${configPath}:`, error);
    process.exit(1);
  }

  console.log("\nSetup complete! Claude Code will now trigger ai-noti notifications.");
}
