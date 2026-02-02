import { loadConfig } from "@ai-noti/core";
import { homedir } from "os";

export function configCommand(): void {
  const config = loadConfig();
  const configPath = `${homedir()}/.config/ai-noti/config.json`;

  console.log(`Config path: ${configPath}`);
  console.log("\nCurrent configuration:");
  console.log(JSON.stringify(config, null, 2));
}
