import type {
  BusinessType,
  ISODateString,
  OperationType,
} from "./api-types";

/** Query parameters shared by features that accept an optional date range. */
export interface DateRangeFilter {
  /**
   * Inclusive lower bound for movement dates.
   *
   * Optional; omit the query parameter when the start input is blank. Format:
   * a valid, zero-padded ISO 8601 calendar date (`YYYY-MM-DD`).
   */
  start_date?: ISODateString;

  /**
   * Inclusive upper bound for movement dates.
   *
   * Optional; omit the query parameter when the end input is blank. Format:
   * a valid, zero-padded ISO 8601 calendar date (`YYYY-MM-DD`). When both dates
   * are present, this value must be on or after `start_date`.
   */
  end_date?: ISODateString;
}

/** Query parameters sent to `GET /api/metrics/alerts`. */
export interface AlertsParams extends DateRangeFilter {
  /**
   * Minimum increase ratio that an alert must strictly exceed.
   *
   * The feature accepts values from `0.01` through `1.0`, inclusive, and
   * defaults to `0.3`. The current API contract is broader (`>= 0`, with no
   * maximum), but the UI must enforce the narrower product constraint.
   */
  threshold: number;

  /**
   * Time-bucket granularity used to detect and label anomalies.
   *
   * The endpoint accepts `"day"`, `"week"`, or `"month"` and defaults to
   * `"month"`. This feature always sends `"month"` so the table is consistent
   * with the dashboard charts.
   */
  group_by: "month";

  /**
   * Optional business-line filter supported by the endpoint.
   *
   * Valid values are `"B2B"` and `"B2C"`. The home-dashboard alert table does
   * not expose this filter and therefore omits the parameter.
   */
  business_type?: BusinessType;
}

/** Query parameters sent to `GET /api/metrics/categories/top`. */
export interface TopCategoriesParams extends DateRangeFilter {
  /**
   * Operation classification to aggregate.
   *
   * The endpoint accepts `"income"` or `"outcome"` and defaults to
   * `"outcome"`; the comparison feature must explicitly send `"income"`.
   */
  operation_type: Extract<OperationType, "income">;

  /**
   * Maximum number of ranked category entries to return.
   *
   * The API accepts integers from `1` through `20` and defaults to `5`; this
   * feature always sends the literal value `5`.
   */
  limit: 5;

  /**
   * Business line whose income categories are requested.
   *
   * Required by this feature and sent once as `"B2B"` and once as `"B2C"`.
   */
  business_type: BusinessType;
}
