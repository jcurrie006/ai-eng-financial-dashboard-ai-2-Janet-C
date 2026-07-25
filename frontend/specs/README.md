# Frontend feature specifications

These specifications cover three planned financial-dashboard features. This
directory contains contracts and implementation guidance only; it does not add UI,
routing, API clients, or backend behavior.

The endpoint details below were verified against the running FastAPI Swagger UI at
`/docs` on July 25, 2026. API field names intentionally remain snake_case.

## Contract files

- [`api-types.ts`](./api-types.ts) defines the response models and closed domain
  unions.
- [`param-types.ts`](./param-types.ts) defines the query parameters sent by these
  features.
- [`components.md`](./components.md) defines component responsibilities and UI
  states.

All date filters are inclusive. Values must be real, zero-padded ISO 8601 calendar
dates in `YYYY-MM-DD` format. A blank bound is omitted from the query string rather
than sent as an empty value. When both bounds are present, `start_date` must not be
later than `end_date`; the UI blocks the request and shows an inline error when this
rule is violated.

## Feature 1: date-range filter on the home dashboard

### User outcome

Finance users can limit every existing dashboard KPI and chart to an optional
start date, end date, or both. The controls also show the earliest and latest dates
available in the dataset.

### Verified API contracts

| Purpose | Request | Query type | Response |
| --- | --- | --- | --- |
| Load available bounds | `GET /api/metrics/facets` | No parameters | `FacetsResponse` |
| Load filtered dashboard movements | `GET /api/metrics` | `DateRangeFilter` subset of the endpoint parameters | Existing `FinancialMovement[]` |

`FacetsResponse` contains:

- `operation_types`: array containing API values `"income"` and/or `"outcome"`.
- `business_types`: array containing API values `"B2B"` and/or `"B2C"`.
- `categories`: array of `"suppliers"`, `"sales"`, `"operational"`,
  `"administrative"`, and/or `"others"`.
- `min_date` and `max_date`: required `YYYY-MM-DD` strings.

`GET /api/metrics` also accepts `category` and `operation_type`, but this feature
does not add controls for them. Only nonblank `start_date` and `end_date` are added
to the existing request.

### Request sequencing and UI behavior

1. On home-dashboard entry, request facets and the current metrics data.
2. Populate the date inputs' allowed bounds and visible reference from
   `min_date`/`max_date`.
3. When the user applies a valid date change, issue a new metrics request and pass
   the identical range to Feature 2. Do not allow an older response to overwrite a
   newer selection.
4. Clearing both dates restores the unfiltered dashboard by omitting both query
   parameters.

### Edge cases

1. **Facets fail but metrics succeed:** keep the inputs usable, show “Available
   date range unavailable,” and continue displaying dashboard data. Never invent
   bounds.
2. **Malformed, reversed, or out-of-dataset range:** show an inline message tied to
   the inputs, keep the previously applied data visible, and send no replacement
   metrics or alerts request.
3. **Valid range has no movements:** show the existing KPI and chart no-data states
   while keeping the filter and selected dates visible.
4. **Metrics request fails after a valid change:** keep the filter controls and
   show an accessible dashboard error with Retry; do not silently revert the
   displayed selection.

## Feature 2: anomaly alerts table on the home dashboard

### User outcome

Below the existing charts, users can inspect periods with unexpectedly high
outcome spending and tune the spike threshold. The table remains present with an
explicit message when no anomalies match.

### Verified API contract

`GET /api/metrics/alerts` returns `AlertsResponse`, a bare array of `AlertEntry`.
The feature sends `AlertsParams`.

| Parameter | API contract verified in Swagger | Feature constraint |
| --- | --- | --- |
| `threshold` | Number, default `0.3`, minimum `0`, no documented maximum | Required applied value `0.01`–`1.0` inclusive; UI default `0.3`; ratio where `0.3` means 30% |
| `group_by` | `"day"`, `"week"`, or `"month"`; default `"month"` | Always send `"month"` |
| `start_date` | Optional `YYYY-MM-DD` | Use the active dashboard start date |
| `end_date` | Optional `YYYY-MM-DD` | Use the active dashboard end date |
| `business_type` | Optional `"B2B"` or `"B2C"` | Omit; no business-line filter is exposed here |

Every `AlertEntry` contains:

- `period`: bucket label; `YYYY-MM` for the feature's monthly requests.
- `outcome_total`: recorded outcome amount for that period.
- `baseline_average`: backend-provided comparison amount.
- `increase_ratio`: increase over the baseline as a ratio.

An alert is returned only when `increase_ratio` is strictly greater than
`threshold`. The UI renders the ratio as a percentage without changing the wire
value.

### Request sequencing and UI behavior

1. Initialize the control to `0.3`.
2. Request alerts with `threshold=0.3`, `group_by=month`, and any active dashboard
   date bounds.
3. Refetch whenever the valid applied threshold or shared dashboard range changes.
   Blank, non-finite, and out-of-range threshold drafts must not issue requests.
4. Render Period, Recorded outcome, Previous 3-period rolling average, and
   Percentage increase columns.

### Backend alignment prerequisite

The product requires a rolling average of the previous three periods. The current
backend implementation exposed by this endpoint calculates `baseline_average`
from all prior periods. Before this feature is implemented, the backend calculation
must be aligned with the three-period requirement. That backend change is outside
this specifications-only task; the frontend must not silently recompute or relabel
the current value as though it already satisfies the requirement.

The feature also deliberately validates more narrowly than Swagger: the UI accepts
`0.01` through `1.0`, although the current endpoint accepts any number greater than
or equal to zero.

### Edge cases

1. **No alerts match:** keep the section and column context visible and show “No
   spending anomalies found for this date range and threshold.” Do not hide the
   component.
2. **Invalid threshold:** show an inline error describing `0.01–1.0`, preserve the
   last successful table, and send no request.
3. **Too few periods to establish a baseline:** treat an empty response as the
   normal no-anomalies state, not an error.
4. **Alerts request fails:** retain the threshold and date context, show an
   accessible region-level error, and provide Retry without taking down the KPIs
   or charts.

## Feature 3: B2B versus B2C comparison view

### User outcome

The `/comparison` page shows the top five income categories for B2B and B2C,
including each category's share of its group total, followed by one chart comparing
total income between the two business lines.

### Verified API contracts

| Purpose | Request | Query type | Response |
| --- | --- | --- | --- |
| Date reference and category vocabulary | `GET /api/metrics/facets` | No parameters | `FacetsResponse` |
| B2B top income categories | `GET /api/metrics/categories/top` | `TopCategoriesParams` | `TopCategoriesResponse` |
| B2C top income categories | `GET /api/metrics/categories/top` | `TopCategoriesParams` | `TopCategoriesResponse` |

Each top-categories request uses these parameters:

| Parameter | API constraint | Feature value |
| --- | --- | --- |
| `operation_type` | `"income"` or `"outcome"`; API default `"outcome"` | Explicitly `"income"` |
| `limit` | Integer `1`–`20`; API default `5` | Literal `5` |
| `business_type` | Optional `"B2B"` or `"B2C"` | Required by the feature; one request for each value |
| `start_date` | Optional inclusive `YYYY-MM-DD` | Applied comparison-page value when present |
| `end_date` | Optional inclusive `YYYY-MM-DD` | Applied comparison-page value when present |

Every `CategoryEntry` contains `category`, `operation_type`, and `total_amount`.
Swagger returns a bare array ordered by total amount, with no more entries than the
requested limit.

### Request sequencing and derived values

1. On page entry, request facets for the date reference and valid category
   vocabulary.
2. Issue the B2B and B2C top-category requests in parallel using the same applied
   date range.
3. Preserve the response order in each table. Derive each group total by summing
   its returned `total_amount` values.
4. Derive each row's share as `total_amount / group total * 100`. Display 0% when
   a successful group total is zero.
5. Pass the two successful group totals to a single comparison chart. A request
   that has not succeeded is unavailable, not zero.

The facets endpoint has no `business_type` parameter and therefore returns a global
category vocabulary rather than categories scoped separately to B2B and B2C. Use
the facets list for validation/reference; use each top-categories response to
decide which rows appear for that business line.

### Edge cases

1. **One business-line request fails:** render the successful table and total,
   show an error and targeted Retry in the failed panel, and mark that chart value
   unavailable rather than zero.
2. **One successful response is empty:** show that business line's explicit
   no-income-categories state and use a successful total of zero; continue showing
   the other line normally.
3. **Both totals are zero:** show both empty/zero states and replace the chart's
   plotting area with an explicit “No income data for this date range” message.
4. **Facets fail:** show “Available date range unavailable,” keep date inputs
   usable without invented bounds, and continue both category requests.
5. **Reversed or malformed date range:** show an inline validation error, retain
   the last successful comparison, and issue neither business-line request.

## Out of scope

- Implementing React components, `/comparison` routing, navigation, or styling.
- Adding an API-client module or changing existing dashboard fetch behavior.
- Changing alert calculation or parameter validation in the backend.
- Adding runtime, component, integration, or backend tests.
