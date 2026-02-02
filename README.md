# ai-noti

> **Universal AI notification system for OpenCode, Claude Code, and more**

Never miss when your AI assistant needs input or finishes a task. **ai-noti** provides clickable notifications, sound alerts, and terminal notifications across multiple AI coding platforms.

## Features

- **🔔 Universal Platform Support** — Works with OpenCode and Claude Code (more platforms coming)
- **🖱️ Clickable Notifications** — Click to jump straight to the correct terminal tab
- **🔊 Sound Alerts** — Custom sound playback with cross-platform audio support
- **📟 OSC 9 Terminal Notifications** — In-terminal notifications for iTerm2, Ghostty, and compatible terminals
- **⚙️ Event-Based Triggers** — Configurable notifications for:
  - Task completion
  - Subagent completion
  - Permission requests
  - Questions requiring input
  - Errors
- **🎯 Focus Detection** — Optionally skip notifications when terminal is focused
- **📂 Project-Aware** — Display project name in notification titles
- **⏱️ Debounced Alerts** — Prevents notification spam with smart rate limiting

## Installation

### For OpenCode

```bash
# Install the package
bun add -g @ai-noti/cli
```

Add to your `opencode.json` or `opencode.jsonc`:

```json
{
  "plugin": ["@ai-noti/opencode"]
}
```

### For Claude Code

```bash
# Install the package
bun add -g @ai-noti/cli
```

Add hooks to `~/.claude/settings.json`:

```json
{
  "hooks": {
    "Notification": [
      {
        "matcher": "permission_prompt",
        "hooks": [{ "type": "command", "command": "ai-noti notify --event=permission" }]
      },
      {
        "matcher": "idle_prompt",
        "hooks": [{ "type": "command", "command": "ai-noti notify --event=complete" }]
      },
      {
        "matcher": "elicitation_dialog",
        "hooks": [{ "type": "command", "command": "ai-noti notify --event=question" }]
      }
    ],
    "Stop": [
      {
        "matcher": "",
        "hooks": [
          { "type": "command", "command": "ai-noti notify --event=complete" }
        ]
      }
    ],
    "SubagentStop": [
      {
        "matcher": "",
        "hooks": [{ "type": "command", "command": "ai-noti notify --event=subagent_complete" }]
      }
    ]
  }
}
```

#### Notification Mapping

| Claude Event | Hook | Matcher | ai-noti Event |
|--------------|------|---------|---------------|
| Permission prompt | Notification | `permission_prompt` | `permission` |
| Task complete (idle) | Notification | `idle_prompt` | `complete` |
| Task complete | Stop | (no matcher) | `complete` |
| Subagent complete | SubagentStop | (no matcher) | `subagent_complete` |
| Question/Elicitation | Notification | `elicitation_dialog` | `question` |

### Requirements

- **Bun** or **Node.js** >= 18
- **macOS**: No additional setup required
- **Linux**: `notify-send` (libnotify) for notifications; `paplay`, `aplay`, `mpv`, or `ffplay` for sound
- **Windows**: PowerShell (included by default)

## Quick Start

1. **Install globally:**
   ```bash
   bun add -g @ai-noti/cli
   ```

2. **Run setup wizard:**
   ```bash
   ai-noti setup
   ```

3. **Test it works:**
   ```bash
   ai-noti test
   ```

4. **Customize configuration** (optional):
   Edit `~/.config/ai-noti/config.json`

## CLI Commands

```bash
# Setup wizard for platform configuration
ai-noti setup [opencode|claude]

# Send a test notification
ai-noti test [--sound <name>]

# Show current configuration
ai-noti config

# Trigger notification manually
ai-noti notify --event complete --title "Task" --message "Done!"

# Show version
ai-noti --version

# Show help
ai-noti --help
```

## Configuration

Create or edit `~/.config/ai-noti/config.json`:

```json
{
  "sound": true,
  "notification": true,
  "osc9": true,
  "timeout": 5,
  "showProjectName": true,
  "focusDetection": false,
  "events": {
    "permission": { "sound": true, "notification": true, "osc9": true },
    "complete": { "sound": true, "notification": true, "osc9": true },
    "subagent_complete": { "sound": false, "notification": false, "osc9": false },
    "error": { "sound": true, "notification": true, "osc9": true },
    "question": { "sound": true, "notification": true, "osc9": true }
  },
  "messages": {
    "permission": "Permission needed",
    "complete": "Task completed",
    "subagent_complete": "Subagent completed",
    "error": "Error occurred",
    "question": "Question asked"
  },
  "sounds": {
    "permission": null,
    "complete": "/path/to/complete.wav",
    "error": "/path/to/error.wav",
    "question": null,
    "subagent_complete": null
  }
}
```

### Configuration Options

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| `sound` | boolean | `true` | Global sound toggle |
| `notification` | boolean | `true` | Global system notification toggle |
| `osc9` | boolean | `true` | Global OSC 9 terminal notification toggle |
| `timeout` | number | `5` | Notification display duration (seconds) |
| `showProjectName` | boolean | `true` | Show project name in notification title |
| `focusDetection` | boolean | `false` | Skip notifications when terminal is focused |
| `events` | object | — | Per-event notification settings |
| `messages` | object | — | Custom notification messages |
| `sounds` | object | — | Custom sound file paths per event |

### Event Shorthand

You can use boolean shorthand for events:

```json
{
  "events": {
    "complete": true,
    "subagent_complete": false
  }
}
```

## Architecture

ai-noti is built as a monorepo with three packages:

- **@ai-noti/core** — Shared notification logic (OSC9, system, sound)
- **@ai-noti/opencode** — OpenCode plugin adapter
- **@ai-noti/cli** — CLI binary for hooks and manual triggering

This architecture makes it easy to add support for new AI coding platforms.

## Migration from opencode-noti

**Breaking Changes:**

1. **Config path changed:**
   - Old: `~/.config/opencode/opencode-noti.json`
   - New: `~/.config/ai-noti/config.json`

2. **Package names changed:**
   - Old: `opencode-noti`
   - New: `@ai-noti/opencode` (for OpenCode plugin)

3. **No backward compatibility** — This is a clean break. You'll need to:
   - Uninstall `opencode-noti`
   - Install `@ai-noti/opencode`
   - Move your config to the new path
   - Update `opencode.json` plugin reference

**Migration steps:**

```bash
# 1. Backup old config
cp ~/.config/opencode/opencode-noti.json ~/ai-noti-backup.json

# 2. Uninstall old plugin
# Remove "opencode-noti" from opencode.json

# 3. Install new version
bun add -g @ai-noti/cli
ai-noti setup opencode

# 4. Copy config to new location
mkdir -p ~/.config/ai-noti
cp ~/ai-noti-backup.json ~/.config/ai-noti/config.json
```

## Development

```bash
# Clone the repository
git clone https://github.com/nguyenphutrong/opencode-noti.git
cd opencode-noti

# Install dependencies
bun install

# Build all packages
bun run build

# Run tests
bun test

# Development mode (watch)
cd packages/cli && bun run dev
```

### Project Structure

```
packages/
├── core/                 # @ai-noti/core
│   ├── src/
│   │   ├── config.ts     # Configuration loader
│   │   ├── notify/       # Notification implementations
│   │   └── utils/        # Utility functions
│   └── __tests__/
├── opencode/             # @ai-noti/opencode
│   └── src/
│       └── index.ts      # OpenCode plugin adapter
└── cli/                  # @ai-noti/cli
    └── src/
        ├── index.ts      # CLI entry point
        ├── commands/     # CLI commands
        └── platforms/    # Platform setup logic
```

## Contributing

Contributions are welcome! Here's how to get started:

1. **Fork** the repository
2. **Clone** your fork: `git clone https://github.com/YOUR_USERNAME/opencode-noti.git`
3. **Install** dependencies: `bun install`
4. **Create** a feature branch: `git checkout -b feature/your-feature`
5. **Make** your changes
6. **Test** locally: `bun test && bun run build`
7. **Commit** with conventional commits: `feat: add new feature`
8. **Push** and open a Pull Request

### Adding a New Platform

To add support for a new AI coding platform:

1. Create a new package: `packages/your-platform/`
2. Implement the adapter following the pattern in `packages/opencode/`
3. Add setup logic in `packages/cli/src/platforms/your-platform.ts`
4. Update the CLI to support the new platform
5. Add tests

## License

MIT © [Trong Nguyen](https://github.com/nguyenphutrong)

## Links

- [GitHub Repository](https://github.com/nguyenphutrong/opencode-noti)
- [Issue Tracker](https://github.com/nguyenphutrong/opencode-noti/issues)
- [OpenCode](https://github.com/opencode-ai/opencode)
- [Claude Code](https://www.anthropic.com/claude)
