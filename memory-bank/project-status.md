# Project Status

_Last updated: 2026-07-26._

## Current state

Working full-stack demo running on deterministic, in-memory mock data. The backend
exposes a full analytics API; the frontend renders a KPI + charts dashboard but
currently consumes only the raw metrics endpoint through SWR and a typed API client.

## What exists

- Backend ([../backend/app/routes.py](../backend/app/routes.py)):
  - Deterministic data generation `generate_mock_movements(seed=42)` (360 records,
    12 months, chronologically sorted).
  - Pure helpers for filtering, summarizing, ranking, net calculation, and alerts.
  - 9 endpoints: `/health`, `/api/metrics`, `/api/metrics/facets`,
    `/api/metrics/summary`, `/api/metrics/categories/top`,
    `/api/metrics/comparison`, `/api/metrics/alerts`, `/api/metrics/b2b`,
    `/api/metrics/b2c` (see [domain-and-api.md](domain-and-api.md)).
  - Pytest contract tests in
    [../backend/tests/test_routes.py](../backend/tests/test_routes.py).
- Frontend ([../frontend/src/App.tsx](../frontend/src/App.tsx)):
  - Fetches `/api/metrics` through SWR and
    [../frontend/src/lib/api-client.ts](../frontend/src/lib/api-client.ts), memoizes
    KPI/monthly calculations, and lazy-loads both chart modules.
  - Renders the header, KPI row, and charts with accessible loading, error, empty,
    and success states.
  - Includes a skip link, visible focus treatment, reduced-motion support, semantic
    headings/regions, live error and loading semantics, decorative-icon handling,
    improved text contrast, and screen-reader data tables for both charts.
  - Uses English error copy and has dashboard-specific document title and metadata.
  - Utility unit tests in
    [../frontend/src/lib/financial-utils.test.ts](../frontend/src/lib/financial-utils.test.ts).
  - Implementation-ready specifications in
    [../frontend/specs/](../frontend/specs/) for a dashboard date-range filter,
    anomaly alerts table, and `/comparison` B2B/B2C view. These are documentation
    and TypeScript contracts only; none of the three features is implemented.
- Tooling: Docker Compose orchestration; Vite `/api` proxy to the backend.
- Agent workflows: five project-local skills under
  [../.agents/skills/](../.agents/skills/) for accessibility, React best practices,
  browser testing, TDD, and project-specific feature delivery.

## Recent changes

- Applied an accessibility pass (`d5f63fb`):
  - Corrected landmark, heading, alert, status, icon, skeleton, and chart semantics.
  - Added keyboard skip navigation, global focus-visible styling, reduced-motion
    handling, higher-contrast muted text, and nonvisual chart tables.
  - Standardized the API error message in English and set a meaningful page title.
- Applied React best practices (`ded1552`):
  - Moved `/api/metrics` fetching into a typed API client and adopted SWR for request
    lifecycle and cache behavior.
  - Memoized derived KPI/chart data, combined KPI accumulation into one pass, and
    code-split both charts with accessible `Suspense` fallbacks.
  - Added a meta description; no standard HTML `<img>` elements required migration.
  - The frontend production build passed locally after these changes.
- Added and merged three more project skills (`0086550`):
  - Anthropic `webapp-testing` for Playwright-based local UI verification.
  - Matt Pocock `tdd` for behavior-focused vertical red-green-refactor cycles.
  - Custom `deliver-financial-dashboard-features` with defined inputs, outputs,
    workflow, and acceptance criteria tailored to this repository.
- Added and published frontend feature specifications on
  `feature/frontend-specs` (`e6b664e`):
  - Typed API response and query-parameter contracts with closed unions and JSDoc.
  - Component responsibilities, request flows, accessible UI states, responsive
    behavior, and edge cases for all three planned features.
  - Endpoint details verified against the running FastAPI Swagger UI.
  - Documented the alert-threshold contract mismatch and the required
    previous-three-period backend calculation gap.
- Added a project rule set under [../.agents/rules/](../.agents/rules/) covering
  architecture, type-safety/contracts, testing, security/config, UX/i18n, and
  data/performance.
- Created this `memory-bank/`.

## Known limitations / risks

Summary (full detail in
[../docs/context/05-risks-gaps-improvements.md](../docs/context/05-risks-gaps-improvements.md)):

- No persistence; data is regenerated in memory per request.
- CORS is fully open; not production-ready (no auth/observability).
- Frontend uses only `/api/metrics`; advanced endpoints are unused.
- Limited request validation (e.g. no `start_date <= end_date` check).
- Alert API validation is broader than the planned UI (`>= 0` versus
  `0.01..1.0`), and its baseline averages all prior periods instead of the
  required previous three.
- Dark mode and the displayed `2024 - Full Year` period are still hardcoded.
- No frontend component/integration tests; `frontend/src/lib/mock-data.ts` is
  unreferenced.

## Immediate next steps

1. Align the alerts backend with the specified previous-three-period baseline and
   decide whether its threshold bounds should match the UI contract.
2. Implement the three features from [../frontend/specs/](../frontend/specs/)
   by extending the typed frontend API client, including component/integration
   tests.
3. Continue general validation hardening and security/deployment readiness.

See [roadmap.md](roadmap.md) for the prioritized backlog.
