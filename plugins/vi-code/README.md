# vi-code

Claude Code makes small code changes that reach every caller.

- no broken callers: it lists callers, tests and config before editing
- reuses the codebase, then the stdlib, then installed dependencies; new code last
- adds no option, wrapper or abstraction nobody asked for
- keeps validation where outside input enters, lets errors inside trusted code surface
- adds a small test for new logic and, for a bug fix, a test it has run against the old code and seen fail
- runs the project's tests and linter, never weakens a test to pass
- proves a bug's cause before the fix
- comments only what the code cannot show, in a few lowercase words
- adds no Claude attribution to commits, pull requests or tags

```
/plugin marketplace add VizzleTF/claude-skills
/plugin install vi-code@vizzletf-skills
```

## More

- The rules are [rules.md](rules.md), about 480 words, in English; replies can be in any language.
- Your project's conventions and CLAUDE.md win over them.
- A `SessionStart` hook adds them on startup, `resume`, `clear` and `compact`; a `SubagentStart` hook adds them to every subagent.
- The chat reply style is the [vi-voice](../vi-voice/README.md) plugin.
- Uninstall: `/plugin uninstall vi-code@vizzletf-skills`

[README на русском](README.ru.md) · [All plugins](../../README.md) · [Changelog](CHANGELOG.md)
