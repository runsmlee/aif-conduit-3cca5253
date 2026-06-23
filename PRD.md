# Conduit — Product Requirements Document

## Problem
Engineering teams sitting on legacy databases (MySQL 5.x, flat-file exports, mainframe CSV dumps, inconsistent JSON from old systems) cannot expose that data as modern REST APIs without weeks of custom integration work. Existing solutions (MuleSoft, Apigee) require enterprise contracts, infrastructure provisioning, and dedicated teams. There is no lightweight tool where a developer can paste a legacy data structure and instantly get a normalized, testable REST API endpoint.

## Target Users
Backend developers and platform engineers at mid-size companies (50-500 employees) who need to expose legacy data sources to internal teams or external partners via modern APIs, but lack the budget or headcount for enterprise integration platforms.

## Core Feature (default: exactly ONE)
- **Legacy-to-API Transformer**: User pastes or uploads a legacy data source (JSON array or CSV), visually maps each legacy field to a normalized output schema (rename, type-cast, default value), and the tool generates a live REST API with GET/list endpoints — all testable immediately in an embedded sandbox. The generated API configuration and sample responses persist in localStorage so the developer can return to refine mappings. — Acceptance Criteria: Given a pasted JSON array with 3+ inconsistent field names (e.g., `CUST_NM`, `acct_num`, `CreatedDt`), user can map all fields to normalized names (e.g., `customer_name`, `account_number`, `created_at`), generate a REST endpoint, and execute a GET request in the sandbox that returns properly normalized JSON within 10 seconds of pasting the data.

## Should Have (optional — only if the ONE feature requires it)
- **API Snapshot Persistence**: Saved API configurations (source schema, field mappings, generated endpoints) persist across page reloads via localStorage, so a developer can return and continue refining without losing work. — Acceptance Criteria: After mapping fields and generating an API, a full page reload restores the complete configuration including mappings, and the sandbox still returns correct normalized responses.

## Out of Scope (v1) — LIST AT LEAST 3 things explicitly NOT being built
- **Live database connections (JDBC/ODBC adapters)**: Connecting directly to running legacy databases requires backend infrastructure, credentials management, and network security — this is the enterprise platform's job, not an MVP. v1 accepts pasted/uploaded data only.
- **GraphQL endpoint generation**: REST GET/list endpoints cover 80% of the initial integration use case. GraphQL adds query parsing, schema stitching, and resolver complexity that dilutes focus from the core mapping experience.
- **Authentication and rate limiting on generated APIs**: These are production-concerns for when the generated API is deployed to a real gateway. The MVP sandbox runs entirely client-side and tests against sample data.
- **Auto-generated SDK client libraries**: Tempting addition that competitors offer, but the core promise is "see your legacy data as a modern API instantly" — SDK generation is a downstream concern after the API schema is validated.

## Success Metrics
- Primary: Developer pastes legacy data and successfully executes a normalized API GET request in the sandbox within 60 seconds of first page load.
- Secondary: Generated API configuration persists across reload (100% of sessions restore correctly).

## Design Principles
- **Instant gratification**: The hero viewport contains the full input → map → test pipeline. No wizard, no multi-step onboarding. Paste, map, test — all visible at once.
- **Professional density**: Information-dense layout appropriate for developers. No marketing fluff, no hand-holding tooltips. Every pixel serves the transformation workflow.
- **The hero contains the working ONE feature directly** — the schema mapper and sandbox are immediately visible and interactive with zero clicks to "start."
