import {
  loadConfig,
  sendSystemNotification,
  playSound,
  showOsc9Notification,
  getSoundPath,
} from "@ai-noti/core";

export async function testCommand(options: { sound?: string }): Promise<void> {
  const config = loadConfig();
  const title = "ai-noti Test";
  const message = "Test notification from ai-noti";

  console.log("Sending test notification...");

  const promises: Promise<void>[] = [];

  // Always show OSC9 in test
  showOsc9Notification(message);

  // Test sound if requested
  if (options.sound) {
    const soundPath = getSoundPath(config, options.sound as any);
    if (soundPath) {
      console.log(`Playing sound: ${soundPath}`);
      promises.push(playSound(soundPath));
    } else {
      console.log(`No sound configured for: ${options.sound}`);
    }
  }

  // Always send system notification in test
  promises.push(sendSystemNotification(title, message, config.timeout));

  await Promise.allSettled(promises);
  console.log("Test complete!");
}
