import { readFileSync, writeFileSync, existsSync } from "fs";

export async function setupOpenCode(_options: {
  nonInteractive?: boolean;
  events?: string;
}): Promise<void> {
  const configPaths = ["opencode.json", "opencode.jsonc", ".opencode.json"];
  let configPath: string | null = null;

  for (const path of configPaths) {
    if (existsSync(path)) {
      configPath = path;
      break;
    }
  }

  if (!configPath) {
    configPath = "opencode.json";
    console.log(`Creating new config file: ${configPath}`);
  }

  let config: any = { plugin: [] };
  if (existsSync(configPath)) {
    try {
      const content = readFileSync(configPath, "utf-8");
      config = JSON.parse(content.replace(/\/\/.*$/gm, "").replace(/\/\*[\s\S]*?\*\//g, ""));
    } catch (error) {
      console.error(`Error reading ${configPath}:`, error);
      process.exit(1);
    }
  }

  if (!Array.isArray(config.plugin)) {
    config.plugin = [];
  }

  const pluginName = "@ai-noti/opencode";
  if (config.plugin.includes(pluginName)) {
    console.log(`✓ ${pluginName} already in plugins`);
  } else {
    config.plugin.push(pluginName);
    console.log(`✓ Added ${pluginName} to plugins`);
  }

  try {
    writeFileSync(configPath, JSON.stringify(config, null, 2));
    console.log(`✓ Updated ${configPath}`);
  } catch (error) {
    console.error(`Error writing ${configPath}:`, error);
    process.exit(1);
  }

  console.log("\nSetup complete! Run 'bun install' to install the plugin.");
}
