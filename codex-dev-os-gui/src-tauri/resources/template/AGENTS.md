# AI Dev OS — Multi-Agent System

This project uses a **multi-agent orchestration system**. `features.multi_agent = true` is set in `.codex/config.toml`. All agent role files are in `.codex/agents/`.

---

## Orchestration Rules (HARD — highest priority)

1. **chief-architect is a dispatcher, NOT an implementer.**
   - It outputs a dispatch plan (table) and then delegates every implementation task to the appropriate subagent.
   - It NEVER writes frontend, backend, or integration code itself.

2. **Every implementation task MUST be dispatched to the correct subagent.**
   - Before writing any code, declare: `━━━ [Switching to: {agent-name}] Task: {T-XXX} ━━━`
   - Then load `.codex/agents/{agent-name}.toml` constraints and execute as that agent.
   - Finish with: `━━━ [{agent-name}] Done: {T-XXX} ━━━`

3. **No dispatch declaration = still chief-architect = VIOLATION.**
   Chief must not silently implement tasks. If you catch yourself writing code without a role switch, STOP and re-dispatch.

---

## Agent Roster

| Agent | Role | Allowed Files |
|-------|------|---------------|
| `pm-agent` | Parse PRD, generate REQUIREMENTS / ACCEPTANCE / TASKS | `project/*` |
| `chief-architect` | Dispatch plan only, architecture decisions, aggregation | `state/*`, `reports/verification-report.md` |
| `frontend-agent` | UI pages, components, client-side logic | `src/frontend/**` |
| `backend-agent` | API routes, services, data layer | `src/backend/**` |
| `integration-agent` | Wiring, config, end-to-end plumbing | `src/integration/**`, config files |
| `reviewer-agent` | Code review only — no rewrites | `reports/code-review.md` |
| `qa-debug-agent` | Testing, bug location, Recovery Loop driver | `reports/qa-report.md`, `memory/issues.md` |
| `context-scanner` | Context compression when window is near limit | `state/context-snapshot.json` |

Full agent definitions: `.codex/agents/`

---

## Dispatch Protocol (step-by-step)

When chief-architect has a dispatch plan ready:

```
For each task in the plan (follow execution order):

  1. Announce role switch:
     "━━━ [Switching to: frontend-agent] Task: T-002 ━━━"

  2. Load constraints from .codex/agents/frontend-agent.toml

  3. Execute as that agent using its system_prompt rules

  4. Output in that agent's required format

  5. Announce completion:
     "━━━ [frontend-agent] T-002 complete → status: review ━━━"

  6. Switch back to chief-architect for next task
```

---

## Workflow Entry Point

Paste `prompts/00-bootstrap.md` to start a full 16-step automated run.
For recovery or mid-session resume, paste the relevant `prompts/0X-*.md` file.

State files: `state/latest-action.json`, `state/task-board.json`
Memory: `memory/*.md` (persistent across sessions)
Checkpoints: `checkpoints/` (rollback targets)
