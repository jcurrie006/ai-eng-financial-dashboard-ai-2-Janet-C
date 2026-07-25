/**
 * An ISO 8601 calendar date serialized by the API as `YYYY-MM-DD`.
 *
 * The template literal documents the wire format, while runtime validation must
 * still verify that the value is a real, zero-padded calendar date.
 */
export type ISODateString = `${number}-${number}-${number}`;

/** Valid financial operation classifications returned by the API. */
export type OperationType = "income" | "outcome";

/** Valid business-line classifications returned by the API. */
export type BusinessType = "B2B" | "B2C";

/** Valid financial category identifiers returned by the API. */
export type Category =
  | "suppliers"
  | "sales"
  | "operational"
  | "administrative"
  | "others";

/** Response returned by `GET /api/metrics/facets`. */
export interface FacetsResponse {
  /**
   * Operation classifications present in the dataset.
   *
   * Every entry is either `"income"` or `"outcome"`.
   */
  operation_types: OperationType[];

  /**
   * Business lines present in the dataset.
   *
   * Every entry is either `"B2B"` or `"B2C"`.
   */
  business_types: BusinessType[];

  /**
   * Financial categories present in the dataset.
   *
   * Entries use the closed `Category` vocabulary and are not scoped to an
   * individual business line by this endpoint.
   */
  categories: Category[];

  /**
   * Earliest movement date available in the complete dataset.
   *
   * Format: ISO 8601 calendar date, `YYYY-MM-DD`.
   */
  min_date: ISODateString;

  /**
   * Latest movement date available in the complete dataset.
   *
   * Format: ISO 8601 calendar date, `YYYY-MM-DD`.
   */
  max_date: ISODateString;
}

/** One anomaly returned by `GET /api/metrics/alerts`. */
export interface AlertEntry {
  /**
   * Aggregation bucket in which anomalous outcome spending was detected.
   *
   * Format follows the request's grouping: `YYYY-MM-DD` for day,
   * `YYYY-Www` for ISO week, or `YYYY-MM` for month. This feature requests
   * monthly grouping, so its UI receives `YYYY-MM`.
   */
  period: string;

  /**
   * Total outcome spending recorded in the period.
   *
   * A non-negative currency amount represented in the dataset's currency units.
   */
  outcome_total: number;

  /**
   * Baseline outcome amount used by the backend for anomaly comparison.
   *
   * A non-negative currency amount. The current backend calculates this from all
   * earlier returned periods; the product requirement calls for the previous
   * three periods and is documented as a backend alignment gap.
   */
  baseline_average: number;

  /**
   * Increase above the baseline expressed as a ratio, not a percentage.
   *
   * For example, `0.3` means a 30% increase. An alert is returned only when this
   * value is strictly greater than the requested threshold.
   */
  increase_ratio: number;
}

/**
 * Successful response from `GET /api/metrics/alerts`.
 *
 * The endpoint returns a bare JSON array; an empty array means that no anomalies
 * matched the request.
 */
export type AlertsResponse = AlertEntry[];

/** One ranked category returned by `GET /api/metrics/categories/top`. */
export interface CategoryEntry {
  /**
   * Category represented by this aggregate.
   *
   * Valid values are the members of the closed `Category` union.
   */
  category: Category;

  /**
   * Operation classification used to build the aggregate.
   *
   * The comparison feature always requests `"income"`.
   */
  operation_type: OperationType;

  /**
   * Sum of movement amounts for this category after all request filters.
   *
   * A non-negative currency amount represented in the dataset's currency units.
   */
  total_amount: number;
}

/**
 * Successful response from `GET /api/metrics/categories/top`.
 *
 * The endpoint returns a bare JSON array ordered by `total_amount` descending,
 * containing no more entries than the requested limit.
 */
export type TopCategoriesResponse = CategoryEntry[];
