# CK-04 Claude Code agents

These project subagents live under `.claude/agents/` and should be committed with the portfolio repository.

## Agents

| Agent                  | Default role                                              |            Writes? | Isolation                   |
| ---------------------- | --------------------------------------------------------- | -----------------: | --------------------------- |
| `experience-architect` | Architecture and planning review                          |                 No | Current checkout, read-only |
| `three-engineer`       | R3F, Three.js, Rapier, controls, cameras, exhibits        |                Yes | Temporary worktree          |
| `technical-artist`     | Blender, GLB, materials, colliders, animation, assets     |                Yes | Temporary worktree          |
| `qa-performance`       | Tests, accessibility, visual and performance verification | Tests/reports only | Temporary worktree          |

## Discovery

Claude Code loads project agents from `.claude/agents/`. If this is the first time the directory has been created during an already-running session, restart that session once. Later edits should be detected automatically.

List configured agents with:

```bash
claude agents
```

Manage or inspect them inside a session with:

```text
/agents
```

## Invocation

Natural language:

```text
Use the experience-architect agent to review the player/exhibit state boundary.
```

Guaranteed invocation through an agent mention:

```text
@agent-experience-architect review the proposed state architecture
@agent-three-engineer implement the WSSS greybox interaction
@agent-technical-artist prepare the atrium GLB pipeline
@agent-qa-performance verify the WSSS vertical slice
```

The typeahead may display the name as `<name> (agent)`.

## Recommended workflow

```text
1. experience-architect
   → plan and define boundaries

2. three-engineer and technical-artist
   → work on independent scopes

3. main session
   → integrate contracts and resolve shared changes

4. qa-performance
   → verify the integrated branch

5. user invokes /verify-experience
   → final release-quality workflow
```

## Worktree behavior

The three editing agents use `isolation: worktree`. Claude Code creates an isolated worktree for the subagent. The agents are instructed not to commit or push automatically and must report their worktree and branch.

Important: automatically isolated agent worktrees are based on the repository's default branch. Ensure the default branch contains the shared contracts needed by the task, or invoke the work from an intentionally prepared branch/worktree workflow.

Do not assign two agents ownership of the same shared files.

## Skill relationship

The agents preload only skills eligible for model invocation.

- `visual-language` is preloaded into relevant visual agents.
- `exhibit-builder` is preloaded into the architect and Three.js engineer.
- `asset-pipeline` and `verify-experience` use `disable-model-invocation: true`, so they cannot be preloaded. The relevant agents read those `SKILL.md` files directly.
- The user remains responsible for invoking `/asset-pipeline` and `/verify-experience` when those full workflows should run.

## Model and cost notes

- `experience-architect` uses `opus` because bad architectural decisions cause expensive rework.
- implementation, art, and QA agents use `sonnet` for a balance of quality and speed.
- model aliases can fall back according to the models allowed by the account or organization.
- change `model:` or `effort:` in frontmatter when cost or availability requires it.

## Safety and integration rules

- Agents do not commit, push, merge, or rewrite history unless explicitly asked.
- Production-writing agents use isolated worktrees.
- QA may write tests and reports but must not edit production behavior.
- Architecture review is read-only.
- Asset work must preserve source licences.
- Shared files require coordination by the main session.
