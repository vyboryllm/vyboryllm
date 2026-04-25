# Plan: <feature-name>

Status:
- Questions: open|cleared
- Vetted: yes|no
- Last reviewed: YYYY-MM-DD

## Architecture overview (C4)

### Context diagram
```mermaid
flowchart LR
  user[User] --> system[System]
```

### Container diagram
```mermaid
flowchart LR
  user[User] --> api[API]
  api --> db[(Database)]
```

### Component diagram
```mermaid
flowchart LR
  api[API] --> svc[Service]
  svc --> repo[Repository]
```

## arc42 sections

### Constraints
- <constraint>

### Quality attributes
- <attribute>

### Risks
- RISK-001: <risk>

### Key decisions
- ADR-001: <decision>

## Modules and interfaces
- <module>

## Data model
- <summary>

## API contracts
- <link or summary>

## Error handling
- <strategy>

## Observability
- <logs/metrics/traces>

## Security constraints
- <controls>

## Testing strategy
- <strategy>

## Open Questions
- Q-001: <question> (links: <paths>)
- Q-002 [conflict]: <conflict description> (links: <paths>)

## Changes
- YYYY-MM-DD: <change summary>
