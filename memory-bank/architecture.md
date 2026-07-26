# Architecture

## Services and ports

- Frontend: React + TypeScript served by Vite on `5173` (`node:24-alpine`).
- Backend: FastAPI served by Uvicorn on `8000`, with debugpy on `5678`
  (`python:3.13-slim`).
- Orchestrated by Docker Compose ([../docker-compose.yml](../docker-compose.yml));
  `frontend` depends on `backend`.
- Connectivity: the Vite dev server proxies `/api` to `http://backend:8000`
  ([../frontend/vite.config.ts](../frontend/vite.config.ts)). The frontend can also
  target an absolute origin via `VITE_API_BASE_URL`.

## End-to-end data flow

```mermaid
flowchart LR
  User([User]) --> UI["React UI (App.tsx)"]
  UI --> SWR["SWR cache/request lifecycle"]
  SWR --> Client["Typed API client"]
  Client -->|"GET /api/metrics"| Proxy["Vite dev proxy (/api)"]
  Proxy --> API["FastAPI routes.py"]
  API --> Gen["generate_mock_movements(seed=42)"]
  Gen --> Filter["filter/aggregate helpers"]
  Filter --> Resp["JSON (Pydantic response_model)"]
  Resp --> Compute["computeKPIs / computeMonthlyData"]
  Compute --> Render["KPI cards + Recharts"]
  Render --> User
```

Steps:

1. `App` asks SWR for the `/api/metrics` resource.
2. The typed client in
   [../frontend/src/lib/api-client.ts](../frontend/src/lib/api-client.ts) owns the
   base URL, response-status check, and `FinancialMovement[]` return type.
3. In dev, Vite forwards `/api` to the backend service.
4. The route generates deterministic movement data (`seed=42`), then applies
   optional server-side filters.
5. FastAPI serializes the response against a Pydantic `response_model`.
6. The frontend memoizes KPI aggregates and monthly chart points computed by pure
   utilities
   ([../frontend/src/lib/financial-utils.ts](../frontend/src/lib/financial-utils.ts)).
7. KPI cards render immediately; chart modules are loaded with `React.lazy` and
   accessible `Suspense` fallbacks.
8. Dashboard components render loading, error, empty, and success states.

## Key structural pattern: separation of concerns

- Backend: pure, framework-free helpers (`filter_movements`,
  `summarize_movements`, `build_top_categories`, `calculate_net_value`,
  `detect_outcome_alerts`) are separate from thin route handlers
  ([../backend/app/routes.py](../backend/app/routes.py)).
- Frontend: HTTP access lives in `lib/api-client.ts` and business calculations live
  in `lib/financial-utils.ts`, not in components.

This keeps logic unit-testable without a server or DOM. See the conventions in
[../.agents/rules/architecture.md](../.agents/rules/architecture.md).

## Component map (frontend)

- `App` -> `DashboardHeader`, `KPIRow` (-> `KPICard` x4),
  lazy `IncomeOutcomeChart`, lazy `ProfitPercentChart`.
- UI primitives: `components/ui/card.tsx`, `components/ui/skeleton.tsx`.
- Types: `lib/financial-types.ts`; API client: `lib/api-client.ts`; calculations:
  `lib/financial-utils.ts`.
- Both charts expose screen-reader-only data tables while their visual Recharts
  output is hidden from assistive technology.

## Deeper context

- Frontend breakdown:
  [../docs/context/02-frontend-breakdown.md](../docs/context/02-frontend-breakdown.md)
- Backend breakdown:
  [../docs/context/03-backend-breakdown.md](../docs/context/03-backend-breakdown.md)
