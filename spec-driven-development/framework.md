# Spec Driven Development Framework

Этот документ описывает наш внутренний фреймворк Spec Driven Development (SDD) для больших проектов, где основной объём кода генерируют и проверяют AI-агенты.

## Цель

Сделать процесс предсказуемым:
- сначала договориться о требованиях и архитектуре;
- затем одним проходом выполнить реализацию по задачам;
- сохранить трассируемость `требование -> задача -> код -> тест -> релиз`.

## Как использовать

1. Формируем карту доменов и список фич, создаём `specs/index.md` и `specs/<domain-id>/index.md`.
2. Создаём и поддерживаем общий словарь терминов в `specs/glossary.md`.
3. Создаём пакет спецификации фичи (папка `specs/<domain-id>/<feature-id>/`) и обзорные `index.md` на каждом уровне.
4. Заполняем артефакты в порядке фаз.
5. Проходим quality gates.
6. Только после этого разрешаем агенту реализацию.
7. После релиза обновляем спеку по факту эксплуатации.

## 1. Principles

### P-001. Spec is source of truth
Код не может противоречить утверждённой спецификации. Если код и спека расходятся, обновляется спека и проходит повторный апрув.

### P-002. Separate WHAT/WHY from HOW
Требования (`WHAT`, `WHY`) фиксируются отдельно от технического решения (`HOW`).

### P-003. No implementation before architecture
Реализация запрещена, пока не утверждены:
- требования;
- архитектура и ключевые решения;
- задачи и тестовая стратегия.

### P-004. Traceability by IDs
Каждое требование, задача, тест и change-set имеет стабильный ID.

### P-007. Security and compliance by design
Требования по безопасности, доступам, данным и аудитам фиксируются в спеке до реализации.

### P-008. Small modular specs
Один огромный документ на весь продукт не допускается. Спеки ведутся по фичам/доменам.

### P-009. Hierarchical navigation
Каждый уровень иерархии документации обязан иметь `index.md` с обзором уровня и ссылками на дочерние уровни.

### P-010. Testability-first
Любое решение рассматривается через призму тестируемости. Если требование нельзя проверить — оно недоопределено.

### P-011. Controlled evolution
Новая информация может конфликтовать со старой, а структура спецификаций может меняться по мере разработки. Если агент видит несостыковки или необходимость пересобрать структуру, компоненты или границы доменов — он обязан проконсультироваться с человеком перед изменениями.

### P-012. No invented facts
Агент не имеет права выдумывать информацию. Любые утверждения должны опираться на данные, предоставленные человеком. Исключение — формулирование вопросов и рисков для согласования.

### P-013. Domain events are separate from delivery channels
Фичи определяют **доменные события** (что произошло), а не способ доставки. Каналы доставки (webhooks, email, SMS, websockets, push notifications) — инфраструктурная ответственность (`platform-engineering/event-delivery/`). Фича декларирует: "я эмичу событие X с visibility Y", а инфраструктура решает как и куда доставить.

### P-014. Events and Access Model are mandatory
Каждая фича в `spec.md` обязана определить:
- **Events Emitted** — какие доменные события генерирует фича, с visibility per entity level.
- **Access Model** — какие операции доступны, с permissions и visibility matrix.
Без этих секций фича не проходит Gate A (spec completeness). Domain-level агрегация — в `EVENT_MAP.md` и `ACCESS_MAP.md`.

## 2. Artifacts

Для каждой фичи создаётся пакет:

`specs/<domain-id>/<feature-id>/`

Навигационные файлы `index.md` обязательны на каждом уровне:
- `specs/index.md` — обзор доменов и быстрые ссылки на фичи.
- `specs/<domain-id>/index.md` — обзор домена и список фич.
- `specs/<domain-id>/<feature-id>/index.md` — краткий overview фичи и ссылки на артефакты.

Глобальные файлы:
- `specs/glossary.md` — словарь терминов и определений.

Если появится потребность в эпиках, слой добавляется отдельно, но стартуем без него.

### 2.1 Правила дробления и контекста

- Сначала дробим продукт на домены, затем на фичи; карта доменов живет в `specs/index.md`.
- Все ключевые термины фиксируются в `specs/glossary.md` и используются консистентно.
- `index.md` держим коротким: 1–2 экрана, только обзор и ссылки.
- Критичный контекст держим в `spec.md` и `plan.md`, детали выносим в отдельные файлы.
- Если файл переваливает за ~200 строк или смешивает несколько тем — разделяем.
- Минимизируем количество обязательных чтений: `index.md -> spec.md -> plan.md -> tasks.md -> tests.md`.
- Каждый файл имеет секцию `Open Questions` и поле `Questions: open|cleared`.
- Для несогласованностей используется тип `conflict` в `Open Questions` с кратким описанием конфликтующих частей.

### 2.2 Обязательные файлы

#### `spec.md`
- Problem statement.
- Goals / Non-goals.
- Stakeholders.
- User stories.
- Requirements (`REQ-HL-*`, `REQ-DOM-<domain-id>-*`, `REQ-FTR-<feature-id>-*`) с acceptance criteria в формате EARS.
- Non-functional requirements (`NFR-HL-*`, `NFR-DOM-<domain-id>-*`, `NFR-FTR-<feature-id>-*`).
- Edge cases and failure scenarios.

#### `plan.md` (domain-level: `specs/<domain-id>/plan.md`)

Domain-level plan. Per ADR-009, plans live at domain level (not feature level). Feature-level sub-plans are added only when a feature requires its own technical decisions.

Required sections:
- **Resolved open questions** — decisions made during planning (Q-001..Q-N with resolutions).
- **Core processing flow** — main pipeline (pseudocode-style). Key TypeScript interfaces inline.
- **Database schema** — table-by-table: columns, PG types, Prisma types, constraints, indexes, JSONB typing.
- **Module structure** — dependencies table, exact file tree.
- **API contracts** — endpoint-by-endpoint: verb, path, auth, permission, request/response DTOs, error codes.
- **Cross-domain dependencies** — PRODUCES (MC-N interfaces exposed) and CONSUMES (MC-N interfaces injected).
- **Events** — event table cross-referencing `EVENT_MAP.md`. Emitter pattern.
- **Testing strategy** — test runner, unit/integration/E2E breakdown, invariants, coverage targets.
- **Changes** — chronological log.

Template: `spec-driven-development/templates/specs/domain-id/plan.md`

#### `tasks.md` (domain-level: `specs/<domain-id>/tasks.md`)

Domain-level task decomposition with phases, waves, estimates, and agent execution model.

Required sections:
- **Context** — what exists, what must be built.
- **Approach** — phase descriptions (Bootstrap → Scaffold → Feature → Integration → E2E → Polish).
- **Agent execution model** — coordinator+subagent pattern with 3-phase subagent cycle (context gathering → implementation → self-review). Per RULE-WORKFLOW-012..014.
- **Conventions** — rules included in every subagent prompt.
- **Estimates & parallelization** — total hours, critical path, per-phase breakdown, parallelization diagram, technology decisions.
- **Phase tables** — one per phase (columns: #, Wave, Est., Task, Output, Checkpoint, Reads, Depends, Status).
- **GATEs** — checkpoint criteria between phases. Optional HUMAN-GATEs for manual steps.
- **Changes** — chronological log.

Template: `spec-driven-development/templates/specs/domain-id/tasks.md`

Feature-level `tasks.md` (`specs/<domain-id>/<feature-id>/tasks.md`) — optional, only when a feature is implemented independently:
- Список задач (`TASK-*`) с полями:
  - `maps_to: REQ-HL-* | REQ-DOM-* | REQ-FTR-* | NFR-HL-* | NFR-DOM-* | NFR-FTR-*`
  - `depends_on: TASK-*`
  - `files: <paths>`
  - `tests: unit/integration/property`
  - `acceptance: checklist`
  - `status: todo/in-progress/done`
- Пометки параллельности для независимых задач.

#### `tests.md`
- Тестовая стратегия.
- Таблица `REQ/NFR -> TEST-*`.
- Связь тестов с типами риска.

#### `changelog.md`
- Что поменялось в требованиях/дизайне/задачах.
- Почему поменялось.
- Кто апрувил.

### 2.3 Domain-level maps (обязательные на уровне домена)

- `EVENT_MAP.md` — агрегированный каталог всех доменных событий из фичей домена. Включает event type, trigger, visibility, source feature.
- `ACCESS_MAP.md` — агрегированный каталог всех permissions и visibility rules домена. Включает operation, permission, visibility per user layer, source feature.

Maps обновляются при каждом изменении `spec.md` фичи. Служат единой точкой обзора для cross-domain integration.

### 2.4 Дополнительные файлы (опционально)

- `research.md` — сжатый контекст по существующей системе.
- `data-model.md`
- `contracts/*`
- `adr/*`

## 3. Workflow

### Фаза 0. Foundation
Цель: зафиксировать базовую структуру проекта.
Действия:
- разбить продукт на домены;
- описать домены верхнеуровнево в `specs/<domain-id>/index.md`;
- описать фичи верхнеуровнево в `specs/<domain-id>/index.md` без создания папок фич;
- создать и поддерживать `specs/glossary.md`.

Артефакты:
- `specs/index.md`, `specs/<domain-id>/index.md`, `specs/glossary.md`.

Gate:
- есть карта доменов и список фич на верхнем уровне;
- базовые термины зафиксированы.

### Фаза 1. Spec
Цель: детализировать требования по выбранным фичам.  
Действия:
- создать `specs/<domain-id>/<feature-id>/index.md`;
- заполнить `spec.md` для выбранных фич;
- фиксировать open questions по мере анализа.

Gate:
- для выбранных фич есть `spec.md` без блокирующих неоднозначностей.

Примечание:
уточнения идут итеративно и параллельно по уровням. Вопросы из нижних уровней
могут возвращаться вверх и порождать новые решения на соседних ветках.

### Фаза 2. Plan
Цель: определить технический способ реализации.  
Действия:
- заполнить `plan.md`;
- зафиксировать решения по данным, API, ошибкам, мониторингу, безопасности.

Gate:
- ключевые архитектурные решения утверждены.

### Фаза 3. Tasking and Tests
Цель: разложить работу на атомарные задачи и тесты.  
Действия:
- сформировать `tasks.md`;
- связать задачи с `REQ/NFR`;
- заполнить `tests.md`.

Gate:
- 100% требований имеют покрытие задачами и тестами.

### Фаза 4. Implement
Цель: выполнить задачи и тесты.  
Действия:
- агент выполняет задачи в порядке зависимостей;
- после каждого milestone проходит mini-review.

Gate:
- все acceptance criteria выполнены;
- все обязательные тесты зелёные.

### Фаза 5. Validate and Release
Цель: убедиться, что релиз соответствует спецификации.  
Действия:
- прогнать финальные проверки;
- собрать evidence;
- выпустить change.

Gate:
- есть трассируемый отчёт `REQ -> TASK -> TEST -> PR/commit`.

### Фаза 6. Operate and Learn
Цель: закрыть цикл обратной связи.  
Действия:
- собрать инциденты/метрики;
- обновить спеку и план по факту эксплуатации;
- зафиксировать найденные нарушения и антипаттерны в `specs/platform-engineering/technical-rules/21-common-violations.md` (каталог violations с severity, описанием, правилом и enforcement). При обнаружении нового нарушения — добавить строку в каталог, при возможности — добавить автоматическое правило (`dependency-cruiser`, ESLint, SonarQube).

Артефакты:
- `21-common-violations.md` — каталог найденных нарушений и false positives. Обновляется итеративно по мере code reviews и инцидентов (см. RULE-DOC-008).

## 4. Governance

### Роли
- **Spec owner**: отвечает за `spec.md`.
- **Design owner**: отвечает за `plan.md`.
- **Execution owner**: отвечает за `tasks.md`, реализацию и тесты.
- **Reviewer(s)**: утверждают переходы между фазами.

Один человек может совмещать роли, но апрув самого себя на phase gate нежелателен.

### Правила апрува
- Без апрува `spec.md` нельзя переходить к `plan.md`.
- Без апрува `plan.md` нельзя переходить к `tasks.md`.
- Без апрува `tasks.md` нельзя запускать полную реализацию агентом.
- Любое изменение утверждённой спеки требует обновления связанных артефактов.

### Политика изменений
- Все артефакты versioned в git.
- Изменения шаблонов/правил процесса проходят отдельным PR.
- Обновления процессных шаблонов делаются через pin версии и diff review.

### Иерархия правил
1. Root principles (глобальные, обязательные).
2. Domain principles (для конкретной области).
3. Feature spec decisions (локальные решения фичи).

Нижний уровень не может нарушать верхний.

### Архитектурные ограничения зависимостей

**Между слоями (inter-layer):** Layer N зависит только от Layer N-1. Enforcement: `eslint-plugin-boundaries` + `dependency-cruiser`.

**Между доменами (inter-domain):** Внутри `apps/core/` домены общаются через DI (`@Inject()`), не через прямые импорты репозиториев или REST. Enforcement: `dependency-cruiser`.

**Внутри домена (intra-domain):** Sub-модули (`user/`, `rbac/`, `api-key/` и т.д.) следуют трём правилам:
1. **Репозитории приватны** — `*.repository.ts` не импортируется за пределами своего sub-модуля. Доступ к данным соседнего модуля — через его сервис.
2. **Контроллеры импортируют только auth-декораторы + свой сервис** — кросс-модульная логика живёт в сервисном слое.
3. **Сервисы обращаются к соседям через DI** — NestJS `imports`/`exports` определяют что доступно.

Enforcement: `dependency-cruiser` rules `no-cross-submodule-repository`, `no-controller-imports-sibling-service` в `.dependency-cruiser.cjs`. Эти правила применяются ко всем доменам автоматически.

## 5. Quality Gates

### Gate A: Spec completeness
Проверяем:
- есть Goals/Non-goals;
- требования атомарны и тестируемы;
- требования имеют IDs;
- NFR заданы явно;
- **Events Emitted** секция заполнена (или явно "No events emitted");
- **Access Model** секция заполнена (или явно "No direct user operations");
- domain `EVENT_MAP.md` и `ACCESS_MAP.md` обновлены.

Блокер:
- критичные требования описаны размыто или противоречат друг другу;
- события или модель доступов не определены.

### Gate B: Design integrity
Проверяем:
- архитектурные границы определены;
- есть стратегия обработки ошибок;
- есть стратегия наблюдаемости;
- security constraints и data handling описаны.

Блокер:
- нет плана по failure scenarios или безопасности.

### Gate C: Task coverage
Проверяем:
- каждое `REQ/NFR` имеет `TASK-*`;
- каждая задача имеет критерии завершения;
- каждая задача имеет тестовый план;
- зависимости и параллельность указаны.

Блокер:
- есть требования без задач или без тестов.

### Gate D: Implementation readiness
Проверяем:
- окружение готово;
- права агента ограничены минимально необходимым;
- критичные команды одобрены заранее;
- стратегия rollback определена.

Блокер:
- агент может выполнять рискованные действия без явного контроля.

### Gate E: Release readiness
Проверяем:
- тесты зелёные;
- acceptance criteria закрыты;
- changelog обновлён;
- traceability report собран.

Блокер:
- нельзя доказать соответствие релиза утверждённым требованиям.

## 6. Traceability

### Схема идентификаторов
- `REQ-HL-###` — верхнеуровневые требования (только в `specs/index.md`).
- `REQ-DOM-<domain-id>-###` — требования домена.
- `REQ-FTR-<feature-id>-###` — требования фичи.
- `NFR-HL-###` — верхнеуровневые нефункциональные требования.
- `NFR-DOM-<domain-id>-###` — нефункциональные требования домена.
- `NFR-FTR-<feature-id>-###` — нефункциональные требования фичи.
- `TASK-###` — задачи реализации.
- `TEST-###` — тест-кейсы.
- `RISK-###` — зафиксированные риски.

### Обязательные связи
- Каждый `TASK-*` должен ссылаться минимум на один `REQ-HL/DOM/FTR` или `NFR-HL/DOM/FTR`.
- Каждый `TEST-*` должен ссылаться на `REQ/NFR` и `TASK-*`.
- Каждый merge/release должен иметь отчёт покрытия требований тестами.

### Пример таблицы покрытия
| Requirement | Tasks | Tests | Status |
| --- | --- | --- | --- |
| REQ-DOM-core-ledger-001 | TASK-003, TASK-007 | TEST-011, TEST-012 | done |
| NFR-HL-002 | TASK-010 | TEST-020 | in-progress |

### Definition of evidence
Для завершения фичи должны быть доступны:
- ссылки на PR/commits;
- результаты тестов;
- список закрытых acceptance criteria;
- зафиксированные отклонения от исходной спеки (если были).
