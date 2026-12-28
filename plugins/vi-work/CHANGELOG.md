# Changelog

All notable changes to the `vi-work` plugin. The format follows [Keep a Changelog 1.1.0](https://keepachangelog.com/en/1.1.0/), versions follow [Semantic Versioning](https://semver.org/).

## [0.3.1] - 2026-12-28

### Fixed

- Search and lookup subagents get a smaller `model` on every start, Explore included. The rule treated Explore as a cheap model, but Claude Code runs Explore on the model of the main conversation.
- A denied read-only step is no longer an exception: like any denied step, it waits until the user names it. The old sentence contradicted the ban on fetching the same data another way.

## [0.3.0] - 2026-12-27

### Added

- `obsidian`: a machine's CLAUDE.md can name a host with an always-synced copy of the vault; notes are written there, whether or not Obsidian is open.
- `obsidian`: why LiveSync stops on a desktop with the window minimized or covered, and what happens when two devices edit one note.

## [0.2.2] - 2026-12-02

### Added

- A second `SessionStart` hook, `hooks/mark.sh`, prints the line `tidemark:plugin <name> <version> <folder>` as JSON `additionalContext`, so the tidemark band can show whether this plugin is loaded and in which version. tidemark takes the line out of the context; without tidemark the model sees this one line.

## [0.2.1] - 2026-11-28

### Fixed

- The obsidian skill gives hidden file sync patterns that work: the scan applies them to folders too, so the `.obsidian` folder needs its own pattern next to `bookmarks.json`.

## [0.2.0] - 2026-11-28

### Added

- Always-on rule: everything worth keeping goes to the user's Obsidian vault, and Claude looks there before asking about past work. It names where the vault path lives and says cloud sessions reach the vault through the MacBook.
- Always-on rule: vault content stays out of public repositories, artifacts, web searches and external services. Subagents get this rule in their prompt. 536 words in total.
- Skill `vi-work:obsidian`, loaded on demand: finding the vault and the `Claude` bookmark group as memory, with its file format. It also keeps Self-hosted LiveSync the only sync, the core Sync plugin off and obsidian-git a backup with read-only git commands.

## [0.1.0] - 2026-11-28

### Added

- Work rules injected by a `SessionStart` hook: English for repository text, owed work finished before the turn ends, when to stop and what to ask, no retry of a denied step in another form, one tool call per destructive step. Also side issues, subagent checks, pages on request and what to keep when compacting. 412 words.
