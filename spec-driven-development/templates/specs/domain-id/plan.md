# Plan: <domain-name> (Layer N)

Status:
- Questions: open|cleared
- Vetted: yes|no
- Last reviewed: YYYY-MM-DD

## Resolved Open Questions

Decisions made during planning. Each question resolved before implementation begins.

| # | Question | Resolution | Source |
|---|----------|-----------|--------|
| Q-001 | <question> | <answer with rationale> | <spec/rule refs> |

---

## 1. Core Processing Flow

Describe the main pipeline or resolution flow for this domain. Use a pseudocode-style block to show the step-by-step logic (auth resolution, payment processing pipeline, ledger entry flow, etc.).

```
→ Step 1: <description>
    - Detail A
    - Detail B
  → Step 2: <description>
    ...
```

### Key interfaces (inline TypeScript)

If the domain introduces types consumed by other domains (promoted to `@miracle/core-models`), define them here with exact TypeScript. The agent will create the canonical implementation from this definition.

```typescript
interface ExampleContext {
  tenantId: string;
  // ...
}
```

---

## 2. Database Schema

PostgreSQL schema: `<schema_name>` (per ADR-002).
All models use `@@schema("<schema_name>")` and `@@map("table_name")`.
Naming follows `04-database-persistence.md`: DB `snake_case`, Prisma `camelCase`.

### 2.1 <table_name>

| Column | PG type | Prisma type | Constraints | Notes |
|--------|---------|-------------|-------------|-------|
| id | UUID | String @id @db.Uuid | PK | UUIDv7 |
| tenant_id | UUID | String @db.Uuid | NOT NULL, FK → account.tenants | |
| ... | ... | ... | ... | ... |
| created_at | TIMESTAMPTZ | DateTime @default(now()) | NOT NULL | |
| updated_at | TIMESTAMPTZ | DateTime @updatedAt | NOT NULL | |
| deleted_at | TIMESTAMPTZ | DateTime? | nullable | Soft delete |

Indexes: `...`
Unique constraints: `...`
JSONB fields: `<field>` — stored as `Json` in Prisma, typed as `<TypeName>` in application code.

### 2.N <next table>

Repeat for each table. Include intentional deviation notes where a table doesn't follow standard entity conventions:

> INTENTIONAL: `<table_name>` omits `<field>` because <reason>.

---

## 3. Module Structure

### 3.1 Dependencies

| Dependency | Version | Purpose |
|-----------|---------|---------|
| <package> | latest | <why> |

### 3.2 Module file tree

```
apps/core/src/<domain>/
├── <domain>.module.ts
├── <sub-module>/
│   ├── <sub-module>.module.ts
│   ├── <sub-module>.service.ts
│   ├── <sub-module>.repository.ts
│   ├── <sub-module>.controller.ts  (if API-facing)
│   ├── dto/
│   ├── interfaces/                 (cross-domain DI interfaces)
│   ├── events/                     (if emits events)
│   └── __tests__/
├── ...
```

---

## 4. API Contracts

### 4.1 <endpoint group>

**`VERB /v1/<resource>`** — <description>

- Auth: <JWT | API key | both>
- Permission: `<domain>:<resource>:<action>`
- Request: `<DtoName>` — `{ field: type, ... }`
- Response `200`: `{ field: type, ... }`
- Errors: `400` (validation), `401` (auth), `403` (RBAC), `404` (not found), `409` (conflict)

### 4.N <next endpoint group>

---

## 5. Cross-Domain Dependencies

### 5.1 PRODUCES (interfaces this domain exposes for DI injection)

| Contract | Interface | Consumer domains | Description |
|----------|----------|-----------------|-------------|
| MC-N | `IXxxService` | <domains> | <what it provides> |

### 5.2 CONSUMES (interfaces from other domains via DI injection)

| Contract | Interface | Provider domain | Usage |
|----------|----------|----------------|-------|
| MC-N | `IXxxService` | <domain> | <how this domain uses it> |

Phase 1 stubs: <describe what the stub does (e.g., "writes to outbox + logs", "returns Result.ok()")>.

---

## 6. Events

Domain events emitted by this module. Cross-reference with `EVENT_MAP.md`.

| Event type | Trigger | Aggregate | Key payload fields |
|-----------|---------|-----------|-------------------|
| `<entity>.<past_tense>` | <when emitted> | <aggregateType> | <fields> |

Emitter pattern: `<DomainName>EventEmitter` wraps `IEventPublisher` with domain metadata + Zod payload validation.

---

## 7. Testing Strategy

### 7.1 Test runner and framework

- Jest (`@jest/globals`), `ts-jest`
- Testcontainers for integration tests (`@testcontainers/postgresql`)
- <other test infra: nock, supertest, playwright, etc.>

### 7.2 Unit tests

| Service | Key behaviors to test |
|---------|----------------------|
| <Service> | <list of behaviors> |

### 7.3 Invariants

| Invariant ID | Description | Test location |
|-------------|-------------|---------------|
| INV-XXX-001 | <invariant> | <test file> |

### 7.4 Integration tests (testcontainers)

| Test | What it validates |
|------|-------------------|
| <test name> | <description> |

### 7.5 E2E tests

| Scenario | Steps | Verified outcome |
|----------|-------|-----------------|
| <scenario> | <steps> | <expected> |

### 7.6 Coverage targets

| Scope | Line | Branch |
|-------|------|--------|
| Financial operations | 100% | 95% |
| Domain services | 95% | 90% |
| <domain-specific scope> | X% | Y% |

---

## Changes

- YYYY-MM-DD: <change summary>
