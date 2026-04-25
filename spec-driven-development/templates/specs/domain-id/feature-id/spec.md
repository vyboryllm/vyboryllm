# Spec: <feature-name>

Status:
- Questions: open|cleared
- Vetted: yes|no
- Last reviewed: YYYY-MM-DD

## Problem statement

## Goals / Non-goals
- Goals:
- Non-goals:

## Stakeholders
- <role or team>

## User stories
- STORY-001: <story>

## Requirements (EARS)

### EARS cheat sheet
- Ubiquitous: The system shall <response>.
- State-driven: While <state>, the system shall <response>.
- Event-driven: When <event>, the system shall <response>.
- Optional: Where <feature>, the system shall <response>.
- Complex: When <event> and while <state>, the system shall <response>.

### REQ-FTR-<feature-id>-001
- Type: ubiquitous|state-driven|event-driven|optional|complex
- Statement: <EARS requirement>
- Acceptance criteria:
  - <criteria>

## Non-functional requirements

### NFR-001
- Statement: <NFR>
- Acceptance criteria:
  - <criteria>

## Edge cases and failure scenarios
- <scenario>

## Events Emitted

Domain events, produced by this feature. Delivery channels (webhooks, email, SMS, websockets) are separate — see `platform-engineering/event-delivery/`.

| Event | Trigger | Visibility | Data (key fields) |
|---|---|---|---|
| `<domain>.<action>` | <when emitted> | merchant, tenant, platform | <key payload fields> |

> If this feature emits no events, write: "No events emitted."

## Access Model

Permissions and data visibility for this feature's operations.

| Operation | Permission | Merchant | Operator | Owner |
|---|---|---|---|---|
| <operation> | `<domain>:<resource>:<action>` | <yes/no> | <yes/no> | <yes/no> |

> If this feature has no user-facing operations, write: "No direct user operations."

## Assumptions
- <assumption>

## Open Questions
- Q-001: <question> (links: <paths>)
- Q-002 [conflict]: <conflict description> (links: <paths>)

## Changes
- YYYY-MM-DD: <change summary>
