# Privacy

tidemark runs inside your Claude Code session and keeps everything on your machine. It has no server, no account, no telemetry and no analytics. The author receives nothing from it.

## What it reads

- The session figures Claude Code hands to plugins: context usage, token counts, cost, prompt-cache activity, rate-limit percentages, model, effort and subagents.
- Its config files: `~/.config/tidemark/config.json` (or under `$XDG_CONFIG_HOME`) and `.claude/tidemark.json` in the session's directory.
- `.claude/tidemark-project.txt` in the session's directory.
- The `tidemark:plugin <name> <version> <folder>` lines other plugins add to the session's start context; tidemark takes them out of what the model gets. For each such plugin, the `version` in `.claude-plugin/plugin.json` of that folder.
- The environment variables `HOME`, `USERPROFILE`, `XDG_CONFIG_HOME`, `CLAUDE_CODE_PROMPT_CACHE_TTL`, `ENABLE_PROMPT_CACHING_1H` and `FORCE_PROMPT_CACHING_5M`.

## What it writes

- A config file, only when you press `Save` in `/tidemark-config`.
- `.claude/tidemark-project.txt`, only when you run `/tidemark-project`.
- The plugin store, which Claude Code keeps for each plugin on your machine. It holds the last quota figures, the effort levels each model accepted, and the goals of the last 50 sessions keyed by session id.

## What reaches the network

tidemark makes no network request of its own except the ones below, each made by a widget:

| Widget | Request | Goes to |
|---|---|---|
| `git` (in the default band) | `git fetch` every 5 minutes; set `git.fetch` to `0` to stop it | the remote of the repository you work in |
| `gitPr` | `gh pr view` or `glab mr view` | `github.com`, `gitlab.com` or a host the global config lists in `githubHosts` or `gitlabHosts`, with the credentials of those tools |
| `claudeStatus` | HTTPS GET of the public status page | `status.claude.com` |
| `plugins` | HTTPS GET of the URL you set in `plugins.latest` in the global config, once per marked plugin, with the plugin's name in place of `{name}`; empty by default | the host of that URL |
| `command` | the shell command you set in the global config; it gets the session id, model, working directory and context percentage on stdin | wherever that command goes |

A project's `.claude/tidemark.json` cannot set `command` or the PR hosts, so a repository you clone cannot make tidemark run a program or contact its host. Every `git` run sets `core.fsmonitor=false` and `core.hooksPath=/dev/null`, so the repository's own git config starts no program either.

The full list of commands and when they run is in [External runs](docs/reference.md#external-runs).

## Removing its data

`/plugin uninstall tidemark@vizzletf-skills` removes the plugin. Delete `~/.config/tidemark/`, `.claude/tidemark.json` and `.claude/tidemark-project.txt` by hand.

## Contact

Questions and reports: [GitHub issues](https://github.com/VizzleTF/claude-skills/issues).
