# Architecture

```mermaid
flowchart TD
  User["Owner-private workspace"] --> UI["React dashboard and forms"]
  UI --> API["Worker API"]
  API --> Model["Simulation and input validation"]
  API --> DB["D1 versioned workspace"]
  UI --> Reports["PDF and CSV downloads"]
  UI --> Summary["Portfolio metrics and SVG charts"]
  Summary --> Shared["Shared financial formulas"]
  Model --> Shared
```

## Request lifecycle

GET /api/workspace selects the workspace by fixed key. An empty database is initialized with an insert-or-ignore followed by a read, so concurrent first visits converge. POST accepts a command with the version returned by GET. Creates, edits and deletes pass field-level validation and link checks. A single conditional SQL update commits the changed data, history and version together. Concurrent edits return HTTP 409. Reload and reconcile the proposed change before retrying.

Simulation is a read-only POST with iterations, seed, stress flag and workspace version. The server loads the authoritative risk inputs. The client labels output with the settings used for that run. A different revision requires rerunning the simulation. Exports are generated from the revision visible in the browser.

## Storage trade-off

One SQLite row holds a bounded aggregate as JSON. This makes assessment history and risk edits atomic and simplifies demo deployment. Every edit rewrites the aggregate. The mutation layer limits each editable collection to 100 records and caps the serialized document at 1.5 MB. A larger production implementation would move risks, assessments, policies, projects and incidents into indexed tables, paginate histories, and use per-record optimistic concurrency.

## Controls

Private hosting provides the access boundary. The endpoint checks same-origin JSON writes, validates enumerations and numeric ranges, rejects invalid links, uses bound SQL parameters and suppresses database error details in responses. React escapes text content and CSV export quotes values and neutralizes formula prefixes. Deleted risk snapshots remain in assessment history. Policy and project links prevent deletion of a referenced active risk. Historical incidents retain their original risk identifier. Assessment history is application-managed and has no external tamper-evidence or actor identity.

## Operations

The database migration is separate from seeding. Managed publication applies migrations, while standalone setup applies the checked-in SQL locally. Source code, fixture data and database state have distinct lifecycles. Local preview edits never populate the managed database.

