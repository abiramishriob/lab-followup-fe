# Infrastructure Specification — U2 Import service (`u2-import-service`)

Inputs: `construction/u2-import-service/nfr-design/` (logical-components, performance-, security-, scalability-, reliability-, observability-design), `construction/u2-import-service/functional-design/functional-spec.md` (functional-spec), `construction/u1-walking-skeleton/infrastructure-design/infrastructure-specification.md` (U1's deployment shape, which U2 extends unchanged), and the answers in `infrastructure-design-questions.md` (Q1, confirmed 2026-12-16). No domain-design `components.md` exists in this scope; the component topology is `nfr-design/logical-components.md`.

U2 adds no new process, environment or cloud resource. It ships as more back-end code inside the same back-end process U1 already runs. The only infrastructure-relevant addition is one new database index (Q1).

## Deployment

| Facet | Choice | Rationale |
|-------|--------|-----------|
| Compute model | Unchanged from U1: the same two local processes (back end, front end), no containers | U2 is back-end code inside the existing process; no new deployable unit |
| Networking | Unchanged from U1: both apps on `localhost`, same CORS allow-list | U2 adds no new endpoint boundary, only new behaviour on the existing `POST /results/load` |
| Storage | The same SQLite file, same storage module. One addition: a composite index on `(patient_id, test_type, date_ordered, lab)` on the Result table (nfr-design tech-stack-decisions) | Q1: added to the existing SQLAlchemy table definitions, created idempotently at start-up alongside the tables, the same mechanism U1 uses — no migration tool introduced |
| Environments | Unchanged from U1: local developer laptops and GitHub Actions CI; no cloud environment until U9 | Team practices |
| IaC approach | Unchanged: none. The new index is a line in the existing table-definition code, not a separate IaC resource | Q1 |
| Resource sizing | Unchanged from U1's laptop and CI-runner sizing; the composite index adds a small, bounded amount of disk (a few hundred KB at 5,000 rows) and write-time cost, both inside U1's existing size budget | performance-design "Bulk match lookup" |

### Configuration

Unchanged from U1: the same four environment variables (`VITE_API_BASE_URL`, `RESULTLOOP_DB_PATH`, `RESULTLOOP_ALLOWED_ORIGINS`, `RESULTLOOP_LOG_LEVEL`). U2 introduces no new variable (nfr-requirements tech-stack-decisions).

## Infrastructure Services

| Service | Role | Configuration | Notes |
|---------|------|----------------|-------|
| SQLite (unchanged engine) | database | Same two SQLAlchemy engines; table definitions now include the composite index on (patient_id, test_type, date_ordered, lab) | tech-stack-decisions; performance-design |
| Uvicorn, Vite dev server, GitHub Actions | unchanged | unchanged | See U1's infrastructure-specification.md |
| Cache, queue, search, CDN, DNS, load balancer | — | None, unchanged from U1 | U9 decides any it needs |

## Shared Infrastructure

U2 shares every resource U1 created; it adds nothing new to share.

| Shared Resource | Owner Unit | Consumer Units | Access Boundary |
|-----------------|------------|----------------|-------------------|
| SQLite database file, tables, and the new composite index | U1 (storage module); the index is added by U2 to the same table definitions | U3, U4, U5 (unchanged consumers) | Only through the back end's storage module, unchanged |
| OpenAPI contract (`openapi.json`) | U1, jointly owned | U2 (this unit, additive only per BR5.2) | U2's pull request regenerates and commits the grown contract; `CODEOWNERS` still requires both developers' review |

## Hand-over to U9 (AWS `demo` environment)

Unchanged from U1's hand-over table. The one addition: the composite index is part of the same SQLite schema U1 already described as "a managed database must give an exclusive replace equivalent"; U9's chosen engine must also support an equivalent composite index, which every mainstream relational engine does.
