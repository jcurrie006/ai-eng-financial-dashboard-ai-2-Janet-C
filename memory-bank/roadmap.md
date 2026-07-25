# Roadmap

Prioritized backlog distilled from
[../docs/context/05-risks-gaps-improvements.md](../docs/context/05-risks-gaps-improvements.md).
Ordering reflects the documented priority: (1) testing/validation, (2) frontend use
of advanced endpoints, (3) security/deployment, (4) persistence.

## Short-term

- Align `/api/metrics/alerts` with the frontend specification: calculate the
  baseline from the previous three periods and reconcile API threshold validation
  with the UI's `0.01..1.0` range.
- Implement the specified home-dashboard date-range filter and propagate its
  inclusive optional bounds to dashboard metrics and alerts.
- Implement the specified anomaly alerts table with configurable threshold and
  explicit loading, error, empty, and success states.
- Implement the specified `/comparison` view with parallel B2B/B2C top-income
  category requests, derived shares/totals, and one comparison chart.
- Add frontend integration tests for fetch-success and fetch-failure states.
- Add component tests for KPI cards and charts (loading, empty, and error paths).
- Add stricter backend request validation for date-range semantics
  (e.g. `start_date <= end_date` in `/api/metrics/comparison`).
- Remove dead code (`frontend/src/lib/mock-data.ts`).

## Medium-term

- Introduce a frontend API client layer and consume advanced endpoints:
  `/api/metrics/facets`, `/api/metrics/alerts`, and
  `/api/metrics/categories/top`, following the contracts in
  [../frontend/specs/](../frontend/specs/). Continue later with
  `/api/metrics/summary` and `/api/metrics/comparison`.
- Replace forced dark mode with user/system theme preference handling.
- Align UI copy language strategy (all English, all Spanish, or full i18n).
- Centralize backend filtering (including `business_type`) into one shared helper;
  generate the dataset once instead of per request.

## Long-term

- Introduce persistent data storage and an ingestion pipeline (replace in-memory
  generation behind a single data accessor).
- Add production CORS policy, auth strategy, and observability.
- Add contract tests to protect backend-to-frontend response compatibility.

## Priority summary

1. Testing and validation hardening
2. Frontend usage of advanced analytics endpoints
3. Security and deployment readiness
4. Data persistence architecture

## Related conventions

Implementation of these items should follow the rules in
[../.agents/rules/](../.agents/rules/).
