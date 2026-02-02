# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.0.0] - 2026-02-02

### Added

- **Universal platform support**: ai-noti now works with both OpenCode and Claude Code
- **Monorepo architecture**: Split into three packages (@ai-noti/core, @ai-noti/opencode, @ai-noti/cli)
- **CLI binary**: New `ai-noti` command with setup wizard, test, and config commands
- **Interactive setup wizard**: `ai-noti setup` helps configure OpenCode or Claude Code
- **Non-interactive mode**: `ai-noti setup --non-interactive --events <list>` for CI/automation
- **Unified configuration**: Single config file at `~/.config/ai-noti/config.json`
- **Comprehensive test suite**: 13+ unit tests covering core functionality

### Changed

- **BREAKING**: Renamed from `opencode-noti` to `ai-noti`
- **BREAKING**: Config path changed from `~/.config/opencode/opencode-noti.json` to `~/.config/ai-noti/config.json`
- **BREAKING**: Package name changed from `opencode-noti` to `@ai-noti/opencode` (for OpenCode plugin)
- **BREAKING**: No backward compatibility with opencode-noti config

### Migration Guide

See README.md section "Migration from opencode-noti" for detailed migration steps.

## [0.x.x] - Previous versions

Historical versions as `opencode-noti` (OpenCode-only support).
