#!/bin/sh
# SessionStart: tells the tidemark band which version of this plugin the session loaded and from which
# folder. tidemark takes the line out of the context; without tidemark the model sees this one line.
root="${CLAUDE_PLUGIN_ROOT:-$(cd "$(dirname "$0")/.." && pwd)}"
m="$root/.claude-plugin/plugin.json"
[ -r "$m" ] || exit 0
# top-level keys only: two spaces of indent, as plugin.json is written
name=$(sed -n 's/^  "name": *"\([^"]*\)".*/\1/p' "$m")
version=$(sed -n 's/^  "version": *"\([^"]*\)".*/\1/p' "$m")
[ -n "$name" ] && [ -n "$version" ] || exit 0
printf 'tidemark:plugin %s %s %s' "$name" "$version" "$root" | awk 'BEGIN { printf "{\"hookSpecificOutput\":{\"hookEventName\":\"SessionStart\",\"additionalContext\":\"" }
{ gsub(/[\001-\037]/, ""); gsub(/\\/, "\\\\"); gsub(/"/, "\\\""); printf "%s", $0 }
END { printf "\"}}\n" }'
