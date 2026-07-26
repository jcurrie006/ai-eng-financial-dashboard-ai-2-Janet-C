import type { FinancialMovement } from "@/lib/financial-types";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? "";

export const METRICS_ENDPOINT = `${API_BASE_URL}/api/metrics`;

export async function fetchFinancialData(
  endpoint: string,
): Promise<FinancialMovement[]> {
  const response = await fetch(endpoint);

  if (!response.ok) {
    throw new Error(`Failed to fetch financial data: ${response.status}`);
  }

  return response.json();
}
