#!/usr/bin/env bun
import { Command } from "commander";
import { notifyCommand } from "./commands/notify";
import { testCommand } from "./commands/test";
import { configCommand } from "./commands/config";

const program = new Command();

program
  .name("ai-noti")
  .description("Universal AI notification system")
  .version("1.0.0");

program
  .command("notify")
  .description("Trigger notification (reads JSON from stdin or uses flags)")
  .option("--event <type>", "Event type (permission, complete, error, etc.)")
  .option("--title <title>", "Notification title")
  .option("--message <message>", "Notification message")
  .action(notifyCommand);

program
  .command("test")
  .description("Send test notification")
  .option("--sound <name>", "Test specific sound (permission, complete, error)")
  .action(testCommand);

program
  .command("config")
  .description("Show current configuration")
  .action(configCommand);

program.parse(process.argv);
