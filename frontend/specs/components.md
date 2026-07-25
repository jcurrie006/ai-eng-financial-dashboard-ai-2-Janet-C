# Frontend component specification

This document defines component boundaries and behavior for the three planned
features. It is an implementation contract, not an instruction to add the
components in this change. Components must consume a shared typed API-client layer
rather than calling `fetch` directly, keep calculations in pure helpers, and use
English user-facing copy.

## Shared conventions

- Treat dates as inclusive `YYYY-MM-DD` values at the API boundary. Blank inputs
  are represented as absent properties, never empty query-string values.
- Keep the last successful content visible during background refreshes and expose
  the refresh state without blocking the entire page. On the first request, show
  layout-preserving skeletons.
- Every request-driven region must render loading, error, empty, and success
  states. Errors must remain inside the affected region and provide a retry action.
- Use semantic landmarks, associated `<label>` elements, table headings with
  `scope="col"`, an `aria-live="polite"` status region, and keyboard-accessible
  controls. Do not communicate anomalies or business lines by color alone.
- Currency and percentages must use the existing centralized formatters. Display
  `increase_ratio` as a percentage by multiplying it by 100 for presentation only.

## Feature 1: dashboard date-range filter

### `DateRangeFilter`

Owns the two date inputs and validation presentation. It is reusable by the home
dashboard and `/comparison`.

**Props**

- `value: DateRangeFilter` — the currently applied range.
- `availableRange: Pick<FacetsResponse, "min_date" | "max_date"> | null` —
  dataset bounds, or `null` while unavailable.
- `onChange(next: DateRangeFilter): void` — applies a valid range.
- `disabled?: boolean` — disables both inputs while an initial request is pending.
- `label: string` — accessible group label appropriate to the containing page.

**Local state and validation**

- Maintain draft input strings so partially entered values do not issue requests.
- A blank input is valid and removes that bound.
- Reject malformed calendar dates and a range where start is later than end. Show
  the error beside the controls, associate it with both inputs using
  `aria-describedby`, and do not call `onChange`.
- Set each date input's `min` and `max` from facets when available. If a valid date
  lies outside those bounds, show an inline warning and do not apply it.
- Debouncing is unnecessary: apply on input `change`/date selection once the pair
  is valid. A “Clear dates” action removes both bounds.

**Rendering**

- Place labeled Start date and End date controls at the top of the home dashboard.
- Show “Available data: {min_date} to {max_date}” next to or immediately below the
  controls. While facets load, reserve the line with a skeleton; if facets fail,
  show “Available date range unavailable” without disabling otherwise valid date
  entry.
- Stack controls on narrow screens and render them inline when space permits.

### `DashboardDataController`

The home-page container owns the applied range and request lifecycle.

- Fetch facets once when the page loads.
- Fetch `/api/metrics` with the active range for the existing KPIs and charts.
- Pass the same active range to the alert section. A date change creates one new
  coordinated refresh; stale responses must not replace results for a newer range.
- If the metrics request returns no rows, existing KPI and chart regions show their
  explicit no-data states and the header reflects the applied range.

## Feature 2: anomaly alerts table

### `AnomalyAlertsSection`

Owns the threshold, alert request, and region-level states.

**Props**

- `dateRange: DateRangeFilter` — the exact applied home-dashboard range.
- `initialThreshold?: number` — defaults to `0.3`.

**State and data flow**

- Maintain a threshold draft and an applied threshold. Accept numbers from `0.01`
  to `1.0`, inclusive, and show the equivalent percentage in supporting copy.
- Invalid, blank, non-finite, or out-of-range values display an inline error and
  do not issue a request. Use a step of `0.01`.
- Request `/api/metrics/alerts` with the applied threshold,
  `group_by="month"`, and any active date bounds. Do not send `business_type` from
  the home dashboard.
- Refetch when the applied date range or threshold changes. Ignore stale responses.

**States**

- First load: show a heading, enabled threshold label where practical, and a table
  skeleton with four columns.
- Error: retain the controls and show an alert-region error plus Retry.
- Empty: keep the table section present and show “No spending anomalies found for
  this date range and threshold.”
- Success: render `AnomalyAlertsTable`.

### `AnomalyAlertsTable`

Receives `alerts: AlertsResponse` and renders one row per alert with these columns:

1. Period (`period`, displayed as a localized month label where parsing succeeds).
2. Recorded outcome (`outcome_total`, formatted as currency).
3. Previous 3-period rolling average (`baseline_average`, formatted as currency).
4. Percentage increase (`increase_ratio`, formatted as a signed percentage).

Use a caption that summarizes the applied threshold. On narrow screens, place the
table in a labeled horizontal-scroll container; do not convert rows into an
inaccessible visual-only layout.

> Backend prerequisite: the current endpoint calculates `baseline_average` from
> all prior periods, while the required column is the previous three periods. The
> backend must align its calculation before this label can be considered accurate.
> No frontend recomputation should attempt to repair the response.

## Feature 3: B2B versus B2C comparison

### `BusinessComparisonPage`

Page-level container mounted at `/comparison`.

**State and data flow**

- Fetch facets on entry for the available date reference and category vocabulary.
- Own a page-specific applied date range through the shared `DateRangeFilter`.
- For each applied range, request top categories twice in parallel:
  - `{ operation_type: "income", limit: 5, business_type: "B2B", ...dateRange }`
  - `{ operation_type: "income", limit: 5, business_type: "B2C", ...dateRange }`
- Track each business-line request independently so one successful table remains
  usable if the other fails. Retry only the failed request unless the range changes.
- Derive each displayed group total by summing its returned `total_amount` values.
  Derive a row percentage as `total_amount / groupTotal * 100`; return 0% when the
  total is zero. Feed the two derived totals to the comparison chart.
- The facets endpoint is global rather than business-line scoped. Use its
  `categories` only as the permitted vocabulary; table membership comes from each
  business-line top-categories response.

**Layout and states**

- Render a page heading, description, shared date filter, two labeled table
  sections, and one chart below them.
- Tables appear side by side at desktop widths and stack B2B before B2C on smaller
  screens. The chart spans the available width below both.
- Show page-level skeletons only on initial load. Thereafter, loading/error/empty
  states belong to the affected B2B or B2C panel.
- If facets fail, show the same non-blocking unavailable-range message as Feature 1
  and continue category requests.

### `TopIncomeCategoriesPanel`

**Props**

- `businessType: BusinessType` — `"B2B"` or `"B2C"` and the visible panel title.
- `entries: TopCategoriesResponse` — ranked income-category aggregates.
- `status: "loading" | "error" | "empty" | "success"` — panel state.
- `onRetry(): void` — repeats only this business-line request.

The success table has Category, Total income, and Share of group total columns.
Preserve API order, format category identifiers into readable labels, and show no
more than five rows. The empty state reads “No income categories found for B2B”
or B2C as applicable.

### `BusinessIncomeComparisonChart`

Receives `b2bTotal: number | null` and `b2cTotal: number | null`. Render a single,
accessible two-value bar chart with direct value labels and a text summary for
screen readers. A `null` total means that line failed or is still loading and must
be shown as unavailable, not as zero. If both successful totals are zero, show an
explicit no-income state instead of an empty plotting area.
