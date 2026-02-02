import { select } from "@inquirer/prompts";
import { setupOpenCode } from "../platforms/opencode";
import { setupClaude } from "../platforms/claude";

export async function setupCommand(
  platform?: string,
  options?: {
    nonInteractive?: boolean;
    events?: string;
  }
): Promise<void> {
  let selectedPlatform = platform;

  if (!selectedPlatform) {
    selectedPlatform = await select({
      message: "Select platform to setup:",
      choices: [
        { name: "OpenCode", value: "opencode" },
        { name: "Claude Code", value: "claude" },
      ],
    });
  }

  console.log(`\nSetting up ai-noti for ${selectedPlatform}...\n`);

  if (selectedPlatform === "opencode") {
    await setupOpenCode(options || {});
  } else if (selectedPlatform === "claude") {
    await setupClaude(options || {});
  } else {
    console.error(`Unknown platform: ${selectedPlatform}`);
    console.error("Supported platforms: opencode, claude");
    process.exit(1);
  }
}
