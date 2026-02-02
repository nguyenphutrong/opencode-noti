# opencode-noti

> **The answer to: "You hear a notification sound from an OpenCode workflow finishing. Which terminal tab was it?"**

A cross-platform **clickable notification** plugin for [OpenCode](https://github.com/opencode-ai/opencode) that alerts you when tasks complete, errors occur, or user input is needed — so you can multitask without constantly watching the terminal. Click the notification to jump straight to the correct terminal tab.

## Features

- **Clickable Notifications** — Click the notification to instantly focus the correct terminal tab — never guess "which tab was that?" again
- **System Notifications** — Native desktop notifications on macOS, Linux, and Windows
- **Sound Alerts** — Custom sound playback with cross-platform audio support
- **OSC 9 Terminal Notifications** — In-terminal notifications for iTerm2, Ghostty, and compatible terminals
- **Event-Based Triggers** — Configurable notifications for:
  - Task completion
  - Subagent completion
  - Permission requests
  - Questions requiring input
  - Errors
- **Focus Detection** — Optionally skip notifications when terminal is focused
- **Project-Aware** — Display project name in notification titles
- **Debounced Alerts** — Prevents notification spam with smart rate limiting

## Installation

Add the plugin to your `opencode.json` or `opencode.jsonc`:

```json
{
  "plugin": ["opencode-noti@latest"]
}
```

### Requirements

- Node.js >= 18
- OpenCode >= 1.0.0
- **macOS**: No additional setup required
- **Linux**: `notify-send` (libnotify) for notifications; `paplay`, `aplay`, `mpv`, or `ffplay` for sound
- **Windows**: PowerShell (included by default)

## Usage

Once installed, the plugin works automatically. It listens to OpenCode events and sends notifications based on your configuration.

### Default Behavior

By default, notifications are enabled for:
- ✅ Permission requests
- ✅ Task completion
- ✅ Errors
- ✅ Questions
- ❌ Subagent completion (disabled to reduce noise)

### Configuration

Create a configuration file at `~/.config/opencode/opencode-noti.json`:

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

You can also use a boolean shorthand for events:

```json
{
  "events": {
    "complete": true,
    "subagent_complete": false
  }
}
```

## Development

```bash
# Install dependencies
bun install

# Run in development mode (watch)
bun run dev

# Build for production
bun run build
```

### Project Structure

```
src/
├── index.ts          # Plugin entry point
├── config.ts         # Configuration loader
├── notify/
│   ├── sound.ts      # Cross-platform sound playback
│   ├── system.ts     # System notifications
│   └── osc9.ts       # Terminal notifications
└── utils/
    ├── platform.ts   # Platform detection
    ├── focus.ts      # Terminal focus detection
    ├── debounce.ts   # Rate limiting
    ├── sanitize.ts   # Message sanitization
    └── tty.ts        # TTY/terminal detection
```

## Contributing

Contributions are welcome! Here's how to get started:

1. **Fork** the repository
2. **Clone** your fork: `git clone https://github.com/YOUR_USERNAME/opencode-noti.git`
3. **Install** dependencies: `bun install`
4. **Create** a feature branch: `git checkout -b feature/your-feature`
5. **Make** your changes
6. **Test** locally with `bun run dev`
7. **Commit** with conventional commits: `feat: add new feature`
8. **Push** and open a Pull Request

### Coding Standards

- TypeScript strict mode
- Use existing patterns in the codebase
- Add JSDoc comments for public APIs
- Test on multiple platforms when possible

## License

MIT © [Trong Nguyen](https://github.com/nguyenphutrong)

## Links

- [GitHub Repository](https://github.com/nguyenphutrong/opencode-noti)
- [Issue Tracker](https://github.com/nguyenphutrong/opencode-noti/issues)
- [OpenCode](https://github.com/opencode-ai/opencode)
