import { useMemo, useState } from "react";
import { useGetUrlsQuery, useGetUserAnalyticsQuery } from "../app/services/urlapi";
import { Link, useSearchParams } from "react-router-dom";
import {
  LuArrowDown,
  LuArrowRight,
  LuArrowUp,
  LuBarChart2,
  LuFilter,
  LuX,
} from "react-icons/lu";
import FilterLinkModal from "../components/modals/filter-link-modal";
import LinkItems from "../components/link-items";
import MyResponsiveLine from "../components/ui/responsive-line";
import { useAppSelector } from "../app/hook";
import { selectCurrentUser } from "../features/auth/authslice";
import useQuery from "../hooks/use-query";
import { Button } from "../components/ui/button";

const PERIOD_OPTIONS = [
  { value: "7d", label: "7D", fullLabel: "7 days", days: 7 },
  { value: "30d", label: "30D", fullLabel: "30 days", days: 30 },
  { value: "90d", label: "90D", fullLabel: "90 days", days: 90 },
  { value: "1y", label: "1Y", fullLabel: "1 year", days: 365 },
];

const Dashboard = () => {
  const query = useQuery();
  const [searchParams, setSearchParams] = useSearchParams();
  const [openFilter, setOpenFilter] = useState(false);
  const [activeFilter, setActiveFilter] = useState<any[]>([]);
  const [analyticsPeriod, setAnalyticsPeriod] = useState("30d");

  const user = useAppSelector(selectCurrentUser);
  const { data } = useGetUrlsQuery({ search: query.get("search") });
  const { data: userAnalytics, isLoading: analyticsLoading } =
    useGetUserAnalyticsQuery(analyticsPeriod);

  const overview = userAnalytics?.analytics?.overview;
  const totalClicks = overview?.totalClicks ?? 0;
  const totalLinks = overview?.totalLinks ?? data?.urls?.length ?? 0;
  const averageClicks = overview?.averageClicksPerLink ?? 0;
  const selectedPeriod =
    PERIOD_OPTIONS.find((p) => p.value === analyticsPeriod) ?? PERIOD_OPTIONS[1];
  const trackedDays = overview?.period?.days ?? selectedPeriod.days;

  const chartData = useMemo(() => {
    const series = userAnalytics?.analytics?.clicksOverTime;
    if (!series || series.length === 0) return [];
    return [
      {
        id: "Clicks",
        data: series.map((item: any) => ({
          x: item.date,
          y: item.clicks,
        })),
      },
    ];
  }, [userAnalytics]);

  const hasChartActivity = useMemo(
    () => chartData.length > 0 && chartData[0].data.length > 0,
    [chartData]
  );

  const topLinks = userAnalytics?.analytics?.topLinks || [];

  const removeFilter = (key: string) => {
    const next = new URLSearchParams(searchParams);
    next.delete(key);
    setSearchParams(next);
    setActiveFilter((prev) => prev.filter((f) => Object.keys(f)[0] !== key));
  };

  return (
    <section className="space-y-8">
      {/* Page Header & Period Selector */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <h1 className="text-2xl font-semibold tracking-tight text-foreground [text-wrap:balance]">
            Welcome back, {user?.user?.username || "there"}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Overview of your link engagement and performance.
          </p>
        </div>

        <div
          role="group"
          aria-label="Analytics time range"
          className="inline-flex shrink-0 items-center self-start rounded-lg border border-border bg-muted/50 p-1 sm:self-auto"
        >
          {PERIOD_OPTIONS.map((period) => {
            const active = analyticsPeriod === period.value;
            return (
              <button
                key={period.value}
                type="button"
                onClick={() => setAnalyticsPeriod(period.value)}
                className={`whitespace-nowrap shrink-0 rounded-md px-3 py-1.5 text-xs font-medium transition-colors duration-150 ${
                  active
                    ? "bg-card text-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {period.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Unified 4-Column Hairline Metric Strip */}
      <div className="grid grid-cols-2 divide-y divide-border overflow-hidden rounded-xl border border-border bg-card lg:grid-cols-4 lg:divide-x lg:divide-y-0">
        <div className="p-5">
          <p className="text-xs font-medium text-muted-foreground">Total clicks</p>
          {analyticsLoading ? (
            <div className="mt-2 h-8 w-20 animate-pulse rounded bg-muted" />
          ) : (
            <p className="mt-2 font-mono text-2xl font-semibold tracking-tight tabular-nums text-foreground sm:text-3xl">
              {Number(totalClicks).toLocaleString()}
            </p>
          )}
        </div>

        <div className="border-l border-border p-5 lg:border-l-0">
          <p className="text-xs font-medium text-muted-foreground">Total links</p>
          {analyticsLoading ? (
            <div className="mt-2 h-8 w-16 animate-pulse rounded bg-muted" />
          ) : (
            <p className="mt-2 font-mono text-2xl font-semibold tracking-tight tabular-nums text-foreground sm:text-3xl">
              {Number(totalLinks).toLocaleString()}
            </p>
          )}
        </div>

        <div className="p-5">
          <p className="text-xs font-medium text-muted-foreground">
            Avg. clicks / link
          </p>
          {analyticsLoading ? (
            <div className="mt-2 h-8 w-16 animate-pulse rounded bg-muted" />
          ) : (
            <p className="mt-2 font-mono text-2xl font-semibold tracking-tight tabular-nums text-foreground sm:text-3xl">
              {Number(averageClicks).toLocaleString()}
            </p>
          )}
        </div>

        <div className="border-l border-border p-5 lg:border-l-0">
          <p className="text-xs font-medium text-muted-foreground">
            Reporting window
          </p>
          {analyticsLoading ? (
            <div className="mt-2 h-8 w-20 animate-pulse rounded bg-muted" />
          ) : (
            <p className="mt-2 font-mono text-2xl font-semibold tracking-tight tabular-nums text-foreground sm:text-3xl">
              {trackedDays}{" "}
              <span className="font-sans text-sm font-normal text-muted-foreground">
                days
              </span>
            </p>
          )}
        </div>
      </div>

      {/* Primary Visual Anchor: Click Activity Chart */}
      <div className="rounded-xl border border-border bg-card p-5 sm:p-6">
        <div className="mb-5 flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <h2 className="text-sm font-semibold text-foreground">
              Click activity
            </h2>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Daily engagement across your short links
            </p>
          </div>
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <span className="font-mono font-medium tabular-nums text-foreground">
              {Number(totalClicks).toLocaleString()} clicks
            </span>
            <span aria-hidden="true">·</span>
            <span>Last {selectedPeriod.fullLabel}</span>
          </div>
        </div>

        <div className="h-[250px] w-full">
          {analyticsLoading ? (
            <div className="h-full w-full animate-pulse rounded-lg bg-muted/40" />
          ) : hasChartActivity ? (
            <MyResponsiveLine data={chartData} />
          ) : (
            <div className="flex h-full flex-col items-center justify-center rounded-lg border border-dashed border-border/80 px-4 text-center">
              <LuBarChart2
                size={20}
                className="mb-2 text-muted-foreground/70"
              />
              <p className="text-sm font-medium text-foreground">
                No click activity recorded yet
              </p>
              <p className="mt-1 max-w-sm text-xs text-muted-foreground">
                Create and share a short link to see engagement trends over the
                selected period.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Top Performing Links */}
      {topLinks.length > 0 && (
        <div className="overflow-hidden rounded-xl border border-border bg-card">
          <div className="flex items-center justify-between border-b border-border px-5 py-4">
            <h2 className="text-sm font-semibold text-foreground">
              Top performing links
            </h2>
            <Link
              to="/links"
              className="inline-flex items-center gap-1 whitespace-nowrap text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
            >
              <span>View all</span>
              <LuArrowRight size={13} />
            </Link>
          </div>

          <div className="divide-y divide-border">
            {topLinks.slice(0, 5).map((link: any, index: number) => (
              <div
                key={link.short}
                className="flex items-center justify-between gap-4 px-5 py-3.5 transition-colors hover:bg-muted/30"
              >
                <div className="flex min-w-0 items-center gap-3.5">
                  <span className="w-5 shrink-0 font-mono text-xs tabular-nums text-muted-foreground">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 text-sm">
                      <span className="truncate font-medium text-foreground">
                        sneek.co/{link.short}
                      </span>
                      <span
                        aria-hidden="true"
                        className="hidden text-muted-foreground sm:inline"
                      >
                        ·
                      </span>
                      <span className="hidden text-xs text-muted-foreground sm:inline">
                        {new Date(link.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                    <p className="mt-0.5 truncate text-xs text-muted-foreground">
                      {link.longUrl}
                    </p>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-4">
                  <span className="font-mono text-sm font-medium tabular-nums text-foreground">
                    {Number(link.clicks).toLocaleString()}
                    <span className="ml-1 font-sans text-xs font-normal text-muted-foreground">
                      clicks
                    </span>
                  </span>
                  <Link
                    to={`/analytics/${link.short}`}
                    className="whitespace-nowrap text-xs font-medium text-primary hover:underline"
                  >
                    Details
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Recent Links List */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-3">
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-baseline gap-2.5">
              <h2 className="text-base font-semibold text-foreground">
                My links
              </h2>
              <span className="font-mono text-xs tabular-nums text-muted-foreground">
                {data?.urls?.length ?? 0} total
              </span>
            </div>

            {activeFilter.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5">
                {activeFilter.map((filter) => {
                  const key = Object.keys(filter)[0];
                  const val = String(Object.values(filter)[0]);
                  const isDown = val === "asc" || val === "most_click";
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => removeFilter(key)}
                      className="inline-flex items-center gap-1.5 rounded-md border border-border bg-card px-2.5 py-1 text-xs text-foreground transition-colors hover:bg-muted"
                    >
                      <span>{key}</span>
                      {isDown ? (
                        <LuArrowDown size={12} />
                      ) : (
                        <LuArrowUp size={12} />
                      )}
                      <LuX size={12} className="text-muted-foreground" />
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <Button
            variant="outline"
            size="sm"
            className="shrink-0 gap-1.5 whitespace-nowrap"
            onClick={() => setOpenFilter(true)}
          >
            <LuFilter size={13} />
            <span>Filter</span>
          </Button>
        </div>

        <LinkItems />
      </div>

      <FilterLinkModal
        open={openFilter}
        setOpen={setOpenFilter}
        activeFilter={activeFilter}
        setActiveFilter={setActiveFilter}
      />
    </section>
  );
};

export default Dashboard;
