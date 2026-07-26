import { lazy, Suspense, useMemo } from "react";
import useSWR from "swr";
import { DashboardHeader } from "@/components/dashboard/dashboard-header";
import { KPIRow } from "@/components/dashboard/kpi-row";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { fetchFinancialData, METRICS_ENDPOINT } from "@/lib/api-client";
import type { FinancialMovement } from "@/lib/financial-types";
import { computeKPIs, computeMonthlyData } from "@/lib/financial-utils";

const IncomeOutcomeChart = lazy(() =>
  import("@/components/dashboard/income-outcome-chart").then((module) => ({
    default: module.IncomeOutcomeChart,
  })),
);

const ProfitPercentChart = lazy(() =>
  import("@/components/dashboard/profit-percent-chart").then((module) => ({
    default: module.ProfitPercentChart,
  })),
);

const EMPTY_MOVEMENTS: FinancialMovement[] = [];

interface ChartLoadingFallbackProps {
  label: string;
}

function ChartLoadingFallback({ label }: ChartLoadingFallbackProps) {
  return (
    <Card className="border-border/60" role="status">
      <span className="sr-only">Loading {label}</span>
      <CardHeader className="pb-4" aria-hidden="true">
        <Skeleton className="h-5 w-52" />
        <Skeleton className="mt-1 h-3 w-64" />
      </CardHeader>
      <CardContent aria-hidden="true">
        <Skeleton className="h-[280px] w-full rounded-lg" />
      </CardContent>
    </Card>
  );
}

function App() {
  const {
    data,
    error,
    isLoading: loading,
  } = useSWR(METRICS_ENDPOINT, fetchFinancialData);

  const movements = data ?? EMPTY_MOVEMENTS;
  const { metrics, monthlyData } = useMemo(
    () => ({
      metrics: data ? computeKPIs(movements) : null,
      monthlyData: computeMonthlyData(movements),
    }),
    [data, movements],
  );

  return (
    <>
      <a
        href="#main-content"
        className="fixed left-4 top-4 z-50 -translate-y-24 rounded-md bg-primary px-4 py-3 font-medium text-primary-foreground shadow-lg transition-transform focus:translate-y-0"
      >
        Skip to dashboard content
      </a>
      <main
        id="main-content"
        className="dark min-h-screen bg-background text-foreground"
        tabIndex={-1}
      >
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-8">
            <DashboardHeader period="2024 - Full Year" />

            {error ? (
              <div
                role="alert"
                className="rounded-lg border border-destructive bg-destructive/20 p-4 text-sm text-destructive-foreground"
              >
                {error}
              </div>
            ) : null}

            <section aria-labelledby="kpi-section-title" aria-busy={loading}>
              <h2 id="kpi-section-title" className="sr-only">
                Key performance indicators
              </h2>
              <KPIRow metrics={metrics} loading={loading} />
            </section>

            <section
              aria-labelledby="charts-section-title"
              aria-busy={loading}
              className="grid grid-cols-1 gap-4 xl:grid-cols-2"
            >
              <h2 id="charts-section-title" className="sr-only">
                Financial charts
              </h2>
              <Suspense fallback={<ChartLoadingFallback label="income and outcome chart" />}>
                <IncomeOutcomeChart data={monthlyData} loading={loading} />
              </Suspense>
              <Suspense fallback={<ChartLoadingFallback label="profit margin chart" />}>
                <ProfitPercentChart data={monthlyData} loading={loading} />
              </Suspense>
            </section>
          </div>
        </div>
      </main>
    </>
  );
}

export default App;
