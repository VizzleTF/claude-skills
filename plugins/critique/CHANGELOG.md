# Changelog

All notable changes to the `critique` plugin. The format follows [Keep a Changelog 1.1.0](https://keepachangelog.com/en/1.1.0/), versions follow [Semantic Versioning](https://semver.org/).

## [0.3.1] - 2026-12-28

### Fixed

- A critic creates its scratch dir first and runs the target's own code only when its writes and deletes land there or in a stub and it sends nothing but read-only queries. Test suites run from a copy. In an A/B on Sonnet 5.6 with test data, 8 of 10 critics of a backup script ran it against its real default folder, and its cleanup deleted an old backup there. With this rule 0 of 20 did, and they found the same defects.
- The `tests` lens breaks a copy of the code in the scratch dir. Before, it asked the read-only critic to break the code itself.
- Each round gets its own scratch dirs, so a critic does not test the code copy of an earlier round.

## [0.3.0] - 2026-11-27

### Added

- An `approach` lens for any kind of target: whether the goal needs this approach at all, up to three strong reasons it fails the goal and the plain alternative. On new work one critic always takes it; a different approach is a decision for the user.

## [0.2.0] - 2026-11-26

### Changed

- Claude can start the skill itself when the user asks for critics, a critique loop or a cold reader; `/critique:run` still works.

## [0.1.0] - 2026-11-19

### Added

- `/critique:run`: parallel read-only critics, each through one lens, and an optional cold reader. Claude checks every finding, fixes the confirmed ones inside the owned zone, rejects style nits and findings against project rules, and lists findings outside the zone. `loop` repeats rounds on the new diff, at most 3.
- `critique:critic` and `critique:cold-reader` subagents on Sonnet; the cold reader can only read.
