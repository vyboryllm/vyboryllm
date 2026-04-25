# Tasks: <domain-name> (Layer N)

Status:
- Approach: scaffold → feature (per RULE-WORKFLOW-001..014)
- Last reviewed: YYYY-MM-DD
- Phase 0: pending | Phase 1: pending | Phase 2: pending | Phase 3: pending | Phase 4: pending | Phase 5: pending

## Context

<What infrastructure exists. What must be built from scratch. Prerequisites from other domains.>

Source of truth: `plan.md`, feature `spec.md` files, `@miracle/core-models` type/interface files.

---

## Approach

**Phase 0**: Bootstrap — create application scaffold, Prisma schemas, infrastructure modules, dev tooling.

**Phase 1**: Scaffold — create domain module structure (per RULE-WORKFLOW-001). Empty services, empty test files.

**Phase 1b**: Test-utils factories — create test builders before feature work begins.

**Phase 2**: Feature — implement business logic, one service/feature per task (per RULE-WORKFLOW-005).

**Phase 3**: Integration tests — repository + service level tests with real PostgreSQL (testcontainers).

**Phase 4**: E2E tests — full HTTP flow tests. Stage A: API-level (testcontainers). Stage B: browser (Playwright, if UI involved).

**Phase 5**: Polish — coverage gaps, documentation, lint/format pass.

### Agent execution model

Context degrades when a single agent accumulates too much state. The coordinator delegates each task to a fresh subagent with a clean context window. This prevents hallucinations from context overload.

**Coordinator agent** (one per phase):
1. Reads this file + `plan.md` + relevant specs to build phase-level understanding.
2. For each task in the phase: spawns a subagent with a focused prompt (task ID, scope, reads list, dependencies, conventions).
3. Waits for subagent completion, verifies the checkpoint passes.
4. If checkpoint fails — resumes the subagent with the error output, or spawns a new one with the fix context.
5. Advances to the next task (or parallel batch). Does NOT implement tasks itself.

**Subagent** (one per task):

_Phase 1 — Context gathering_ (before writing any code):
1. Read `specs/glossary.md` — verify terminology.
2. Read every file listed in the task's "Reads" column.
3. Read the existing code files that will be modified or extended.
4. Read relevant technical rules from `specs/platform-engineering/technical-rules/` (follow the cross-reference table in `19-ai-agent-workflow.md`).
5. Read the types/interfaces/schemas from `@miracle/core-models` that the task will use.
6. Build a mental model: WHY this task exists, WHAT it produces, HOW it connects to adjacent tasks.

_Phase 2 — Implementation_:
7. Implement the task scope. Follow conventions below.
8. Write tests alongside the implementation (not after).
9. Run the task's checkpoint command. Fix until green.

_Phase 3 — Self-review_:
10. Re-read the spec sections from Phase 1. Verify the implementation matches.
11. Check: types match `@miracle/core-models` (no ad-hoc redefinitions), no `any`/`as`/`!`, services return `Result<T, E>`.
12. Check: naming follows project conventions (NestJS file naming, `_VALUES` suffix for const arrays, `I` prefix for DI tokens only).
13. Check: no silent catch blocks, no direct `process.env` reads, no hard deletes, no fallbacks.
14. Run `tsc --noEmit` on changed files. Fix any type errors.
15. If anything was fixed in self-review — re-run the checkpoint.

**Why this matters**: a subagent that skips Phase 1 (context gathering) will make assumptions that contradict the specs. A subagent that skips Phase 3 (self-review) will introduce subtle bugs that cascade into later tasks. Both phases are mandatory, not optional.

### Conventions (included in every subagent prompt)

- All services return `Result<T, E>` — never throw
- No `any`, no `as` assertions, no `!` non-null
- Types from `@miracle/core-models` only — no ad-hoc type definitions
- Jest for tests (`@jest/globals`). NOT vitest.
- NestJS file naming: `{name}.service.ts`, `{name}.controller.ts`, `{name}.module.ts`
- `// STUB: replace when {domain} is implemented` for unimplemented cross-domain deps
- `// CHANGED: reason` when modifying existing code
- JSDoc on all public API surface
- Reads for every task: `specs/glossary.md` + relevant plan/spec sections

---

## Estimates & Parallelization

**Total: X–Y person-hours.** Critical path (1 developer): ~Z hours (~N working days).

| Phase | Total hours | Critical path | Max parallel streams |
|-------|-----------|--------------|---------------------|
| Phase 0 | X–Y | X–Y | N |
| Phase 1 | X–Y | X–Y | N |
| Phase 2 | X–Y | X–Y | N |
| Phase 3 | X–Y | X–Y | N |
| Phase 4 | X–Y | X–Y | N |
| Phase 5 | X–Y | X–Y | N |

### Parallelization diagram

```
Phase 0:
  Wave 1: [B-001] [B-002] [B-003]    ← fully parallel
  Wave 2: [B-004←B-002] [B-005←B-001] ← dependencies shown with arrows

Phase 1:
  Wave 1: [S-001]
  Wave 2: [S-002..S-00N] all parallel

Phase 2:
  Wave 1 (Tier 1): [F-001] | [F-002]  ← no cross-deps
  Wave 2 (Tier 2): [F-003←F-001]      ← starts when dependency complete
  ...

Phase 3 + 4:
  [I-001..I-00N] parallel    +    [E-001] infra setup (parallel with Phase 3)
  GATE-3 → [E-002..E-00N]
```

### Critical path through Phase 2

Longest dependency chain: **F-XXX (Xh) → F-YYY (Yh) → F-ZZZ (Zh) = ~Nh**.

### Technology decisions

Document library choices and infrastructure decisions made during planning. Agents should not re-decide these.

- **<library/tool>**: <choice> (not <alternative>). <Rationale>.

---

## Phase 0: Bootstrap

Creates the application scaffold. Each task has a runnable checkpoint — agent verifies before proceeding.

| # | Wave | Est. | Task | Output | Checkpoint | Reads | Status |
|---|------|------|------|--------|-----------|-------|--------|
| B-001 | 1 | X–Yh | <task> | <files created> | <command that must pass> | <spec refs> | pending |

**Wave 1**: <description of parallel tasks>
**Wave 2**: <description, noting dependencies>

**GATE-0**: `pnpm build && pnpm test` — <gate criteria>

### Testcontainers vs docker-compose

| Concern | Uses testcontainers | Uses docker-compose |
|---------|-------------------|-------------------|
| `pnpm test` (all phases) | **yes** | no |
| E2E tests | **yes** | no |
| `pnpm dev` (manual local dev) | no | **yes** |

### ⏸ HUMAN-GATE-0 (optional, before manual dev)

When you want to run the app locally (`pnpm dev`):
1. `cp apps/<app>/.env.example apps/<app>/.env` — fill real values.
2. `docker compose up -d`
3. Verify: `curl http://localhost:<port>/health/ready`

This gate is **not blocking for the automated pipeline**.

### `.env.example` reference

**`apps/<app>/.env.example`** (created by B-001):
```
# <section>
VAR_NAME=default_value    # FILL_ME if <condition>
```

---

## Phase 1: Scaffold

Creates module structure with empty method stubs. No business logic. Per RULE-WORKFLOW-001.

| # | Wave | Est. | Task | Output | Checkpoint | Reads | Status |
|---|------|------|------|--------|-----------|-------|--------|
| S-001 | 1 | X–Yh | <parent module> | <files> | `pnpm build` passes | <refs> | pending |
| S-002 | 2 | X–Yh | <sub-module> | <files> | `pnpm build` passes | <refs> | pending |

**GATE-1**: `pnpm build && pnpm test` — all scaffold tests pass. All modules load.

---

## Phase 1b: Test-utils factories

Creates test factories needed by Phase 2 unit tests.

| # | Est. | Task | Output | Depends on | Status |
|---|------|------|--------|-----------|--------|
| TF-001 | X–Yh | <factories> | <files> | `@miracle/core-models` types | pending |

---

## Phase 2: Feature implementation

One service per task. Order by dependency. Per RULE-WORKFLOW-009.

Tasks within the same Wave can run in parallel. Wave N starts when all its dependencies from Wave N-1 (or earlier) are complete.

### Tier 1 — Foundation (no cross-feature deps) — Wave 1

| # | Est. | Task | Scope | Reads | Depends on | Status |
|---|------|------|-------|-------|-----------|--------|
| F-001 | X–Yh | <service> | <description> | <refs> | <dep> | pending |

### Tier 2 — Repositories — Wave 2

| # | Est. | Task | Scope | Reads | Depends on | Status |
|---|------|------|-------|-------|-----------|--------|
| F-00N | X–Yh | <repository> | <description> | <refs> | Phase 1 scaffold | pending |

### Tier 3 — Services — Waves 3–5

**Wave 3**: <parallel streams>

| # | Est. | Task | Scope | Reads | Depends on | Status |
|---|------|------|-------|-------|-----------|--------|
| F-00N | X–Yh | <service> | <description> | <refs> | <dep> | pending |

### Tier 4 — Auth / Guards / Middleware — Wave 4+

### Tier 5 — Controllers — Wave 4+ (parallel with Tier 4)

Controllers inject services, not guards. Can start as soon as their service is done.

**GATE-2**: `pnpm build && pnpm test` — all unit tests pass, coverage meets targets.

---

## Phase 3: Integration tests

Repository + service level tests with real PostgreSQL (testcontainers). Per RULE-TEST-005.

| # | Est. | Task | Scope | Depends on | Status |
|---|------|------|-------|-----------|--------|
| I-001 | X–Yh | <flow> | <description> | GATE-2 | pending |

**Outbox assertions (mandatory)**: each integration test must verify expected events in `event.outbox_entries`. Check: event type, `DomainEvent<T>` envelope, payload fields, no PII.

**GATE-3**: All integration tests pass. All events from EVENT_MAP.md verified.

---

## Phase 4a: E2E tests (API-level)

Full HTTP flow with testcontainers.

| # | Est. | Task | Scope | Depends on | Status |
|---|------|------|-------|-----------|--------|
| E-001 | X–Yh | E2E global setup | testcontainers + migrations | GATE-2 | pending |
| E-002 | X–Yh | <scenario> | <description> | E-001 + GATE-3 | pending |

E-001 runs in parallel with Phase 3 (depends on GATE-2, not GATE-3).

**GATE-4a**: All API-level E2E tests pass.

---

## Phase 4b: E2E tests (browser) — if UI involved

Browser-based tests with Playwright. Domain completion gate.

| # | Est. | Task | Scope | Depends on | Status |
|---|------|------|-------|-----------|--------|
| EB-001 | X–Yh | Playwright setup | <description> | E-001 + <UI scaffold> | pending |
| EB-002 | X–Yh | Browser golden path | <full user journey> | EB-001 + GATE-4a | pending |

**GATE-4b**: All browser E2E tests pass. **Domain completion gate.**

---

## Phase 5: Polish

| # | Est. | Task | Scope | Depends on | Status |
|---|------|------|-------|-----------|--------|
| P-001 | X–Yh | Coverage audit | Verify targets met | GATE-4a or GATE-4b | pending |
| P-002 | X–Yh | Lint + format | `tsc --noEmit && eslint && prettier --check` | All phases | pending |
| P-003 | X–Yh | JSDoc audit | All public methods have JSDoc | All phases | pending |

**GATE-FINAL**: `pnpm build && pnpm test && tsc --noEmit && eslint . && prettier --check .` — zero errors. Coverage meets targets. Ready for human review.

---

## Changes

- YYYY-MM-DD: <change summary>
