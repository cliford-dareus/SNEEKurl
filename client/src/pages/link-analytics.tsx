import { useState } from "react";
import { ResponsivePie } from "@nivo/pie";
import { ResponsiveLine } from "@nivo/line";
import { Link, useParams } from "react-router-dom";
import { useGetLinkAnalyticsQuery } from "../app/services/urlapi";
import {
  LuArrowLeft,
  LuCheck,
  LuCopy,
  LuExternalLink,
} from "react-icons/lu";
import { Button } from "../components/ui/button";

const chartTheme = {
  text: {
    fontSize: 11,
    fill: "hsl(var(--muted-foreground))",
    fontFamily: '"JetBrains Mono", ui-monospace, monospace',
  },
  axis: {
    ticks: {
      text: {
        fontSize: 11,
        fill: "hsl(var(--muted-foreground))",
        fontFamily: '"JetBrains Mono", ui-monospace, monospace',
      },
    },
    domain: {
      line: {
        stroke: "transparent",
      },
    },
  },
  grid: {
    line: {
      stroke: "hsl(var(--border))",
      strokeWidth: 1,
      strokeDasharray: "3 3",
    },
  },
  crosshair: {
    line: {
      stroke: "hsl(var(--muted-foreground))",
      strokeWidth: 1,
      strokeOpacity: 0.35,
    },
  },
  tooltip: {
    container: {
      background: "hsl(var(--card))",
      color: "hsl(var(--card-foreground))",
      border: "1px solid hsl(var(--border))",
      borderRadius: "8px",
      fontSize: 12,
      boxShadow: "0 4px 12px -2px rgb(0 0 0 / 0.08)",
    },
  },
};

const DEVICE_COLORS = ["hsl(var(--primary))", "hsl(var(--chart-2))"];

const BreakdownList = ({
  title,
  items,
  nameKey,
}: {
  title: string;
  items: any[] | undefined;
  nameKey: string;
}) => {
  const list = items?.slice(0, 6) || [];
  const maxClicks = list.reduce(
    (max, item) => Math.max(max, Number(item.clicks || 0)),
    0
  );

  return (
    <div className="overflow-hidden rounded-xl border border-border bg-card">
      <div className="border-b border-border px-5 py-3.5">
        <h3 className="text-sm font-semibold text-foreground">{title}</h3>
      </div>

      <div className="p-4">
        {list.length > 0 ? (
          <div className="space-y-2">
            {list.map((item, index) => {
              const barPct =
                maxClicks > 0
                  ? Math.max(6, Math.round((item.clicks / maxClicks) * 100))
                  : 0;
              return (
                <div
                  key={item[nameKey] ?? index}
                  className="relative flex items-center justify-between gap-3 overflow-hidden rounded-lg px-3 py-2 text-sm"
                >
                  <div
                    className="pointer-events-none absolute inset-y-0 left-0 rounded-lg bg-primary/[0.06]"
                    style={{ width: `${barPct}%` }}
                  />
                  <div className="relative flex min-w-0 items-center gap-2.5">
                    <span className="w-5 shrink-0 font-mono text-xs tabular-nums text-muted-foreground">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <span className="truncate font-medium text-foreground">
                      {item[nameKey] || "Direct / Unknown"}
                    </span>
                  </div>
                  <div className="relative flex shrink-0 items-baseline gap-2 font-mono text-xs tabular-nums">
                    <span className="font-semibold text-foreground">
                      {Number(item.clicks).toLocaleString()}
                    </span>
                    <span className="w-10 text-right text-muted-foreground">
                      {item.percentage}%
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <p className="py-8 text-center text-xs text-muted-foreground">
            No data recorded yet
          </p>
        )}
      </div>
    </div>
  );
};

const LinkAnalytics = () => {
  const { id } = useParams();
  const { data, isLoading, error } = useGetLinkAnalyticsQuery(id);
  const [copied, setCopied] = useState(false);

  if (isLoading) {
    return (
      <div className="space-y-6 pb-10">
        <div className="h-20 animate-pulse rounded-xl border border-border bg-muted/30" />
        <div className="h-24 animate-pulse rounded-xl border border-border bg-muted/30" />
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
          <div className="h-72 animate-pulse rounded-xl border border-border bg-muted/30 lg:col-span-3" />
          <div className="h-72 animate-pulse rounded-xl border border-border bg-muted/30 lg:col-span-2" />
        </div>
      </div>
    );
  }

  if (error || !data?.analytics) {
    return (
      <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border py-16 text-center">
        <p className="text-sm font-medium text-destructive">
          {(error as any)?.data?.message || "Unable to load link analytics"}
        </p>
        <Button variant="outline" size="sm" className="mt-4" asChild>
          <Link to="/overview">Back to overview</Link>
        </Button>
      </div>
    );
  }

  const { analytics } = data;
  const {
    link,
    period,
    deviceBreakdown,
    browserBreakdown,
    osBreakdown,
    countryBreakdown,
    referrerBreakdown,
    hourlyPattern,
    uniqueVisitors,
    recentClicks,
  } = analytics;

  const mobilePct =
    deviceBreakdown?.find((d: any) => d.id === "Mobile")?.percentage || 0;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(
        `${window.location.origin}/${link.short}`
      );
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard failures
    }
  };

  return (
    <section className="space-y-8 pb-10">
      {/* Header */}
      <div className="space-y-3">
        <Link
          to="/links"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
        >
          <LuArrowLeft size={13} />
          <span>Back to links</span>
        </Link>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="font-mono text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
                sneek.co/{link.short}
              </h1>
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-1 rounded-md border border-border bg-card px-2 py-1 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
                aria-label="Copy short URL"
              >
                {copied ? (
                  <>
                    <LuCheck size={12} className="text-primary" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <LuCopy size={12} />
                    <span>Copy</span>
                  </>
                )}
              </button>
            </div>

            <div className="mt-1.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-muted-foreground">
              <a
                href={link.longUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex max-w-md items-center gap-1 truncate hover:text-foreground hover:underline"
              >
                <span className="truncate">{link.longUrl}</span>
                <LuExternalLink size={11} className="shrink-0" />
              </a>
              <span aria-hidden="true">·</span>
              <span>
                Created {new Date(link.createdAt).toLocaleDateString()}
              </span>
              {link.lastClick && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>
                    Last click {new Date(link.lastClick).toLocaleDateString()}
                  </span>
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Unified 4-Column Hairline KPI Strip */}
      <div className="grid grid-cols-2 divide-y divide-border overflow-hidden rounded-xl border border-border bg-card lg:grid-cols-4 lg:divide-x lg:divide-y-0">
        <div className="p-5">
          <p className="text-xs font-medium text-muted-foreground">
            Total clicks
          </p>
          <p className="mt-2 font-mono text-2xl font-semibold tracking-tight tabular-nums text-foreground sm:text-3xl">
            {Number(link.totalClicks || 0).toLocaleString()}
          </p>
        </div>

        <div className="border-l border-border p-5 lg:border-l-0">
          <p className="text-xs font-medium text-muted-foreground">
            Period clicks
          </p>
          <p className="mt-2 font-mono text-2xl font-semibold tracking-tight tabular-nums text-foreground sm:text-3xl">
            {Number(period?.clicks || 0).toLocaleString()}
            <span className="ml-2 font-sans text-xs font-normal text-muted-foreground">
              {period?.days}d
            </span>
          </p>
        </div>

        <div className="p-5">
          <p className="text-xs font-medium text-muted-foreground">
            Unique visitors
          </p>
          <p className="mt-2 font-mono text-2xl font-semibold tracking-tight tabular-nums text-foreground sm:text-3xl">
            {Number(uniqueVisitors?.total || 0).toLocaleString()}
            <span className="ml-2 font-mono text-xs font-normal text-muted-foreground">
              {uniqueVisitors?.percentage || 0}%
            </span>
          </p>
        </div>

        <div className="border-l border-border p-5 lg:border-l-0">
          <p className="text-xs font-medium text-muted-foreground">
            Mobile traffic
          </p>
          <p className="mt-2 font-mono text-2xl font-semibold tracking-tight tabular-nums text-foreground sm:text-3xl">
            {mobilePct}%
          </p>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
        <div className="rounded-xl border border-border bg-card p-5 sm:p-6 lg:col-span-3">
          <div className="mb-4 flex items-baseline justify-between gap-2">
            <div>
              <h2 className="text-sm font-semibold text-foreground">
                Clicks by hour
              </h2>
              <p className="mt-0.5 text-xs text-muted-foreground">
                24-hour distribution across recent visits
              </p>
            </div>
          </div>

          <div className="h-60">
            {hourlyPattern?.some((h: any) => h.clicks > 0) ? (
              <ResponsiveLine
                data={[
                  {
                    id: "clicks",
                    data: hourlyPattern.map((h: any) => ({
                      x: h.hour,
                      y: h.clicks,
                    })),
                  },
                ]}
                margin={{ top: 12, right: 12, bottom: 32, left: 34 }}
                xScale={{ type: "point" }}
                yScale={{ type: "linear", min: 0, max: "auto" }}
                curve="monotoneX"
                lineWidth={2}
                axisBottom={{
                  tickSize: 0,
                  tickPadding: 10,
                  tickValues: hourlyPattern
                    .filter((_: any, i: number) => i % 4 === 0)
                    .map((h: any) => h.hour),
                }}
                axisLeft={{
                  tickSize: 0,
                  tickPadding: 10,
                  tickValues: 4,
                }}
                colors={["hsl(var(--primary))"]}
                enableArea={true}
                areaOpacity={0.08}
                enablePoints={false}
                enableGridX={false}
                enableSlices="x"
                useMesh={true}
                theme={chartTheme}
                sliceTooltip={({ slice }) => {
                  const pt = slice.points[0];
                  if (!pt) return null;
                  return (
                    <div className="rounded-lg border border-border bg-card px-3 py-2 shadow-md">
                      <p className="font-mono text-[11px] text-muted-foreground">
                        {String(pt.data.xFormatted)}
                      </p>
                      <p className="mt-0.5 font-mono text-sm font-semibold tabular-nums text-foreground">
                        {pt.data.yFormatted}{" "}
                        <span className="font-sans text-xs font-normal text-muted-foreground">
                          clicks
                        </span>
                      </p>
                    </div>
                  );
                }}
              />
            ) : (
              <div className="flex h-full items-center justify-center rounded-lg border border-dashed border-border text-xs text-muted-foreground">
                No hourly click data recorded yet
              </div>
            )}
          </div>
        </div>

        <div className="flex flex-col rounded-xl border border-border bg-card p-5 sm:p-6 lg:col-span-2">
          <div className="mb-4">
            <h2 className="text-sm font-semibold text-foreground">
              Device breakdown
            </h2>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Share by client platform
            </p>
          </div>

          {deviceBreakdown?.some((d: any) => d.value > 0) ? (
            <div className="flex flex-1 flex-col justify-between gap-4">
              <div className="h-44">
                <ResponsivePie
                  data={deviceBreakdown}
                  margin={{ top: 8, right: 8, bottom: 8, left: 8 }}
                  innerRadius={0.62}
                  padAngle={1.5}
                  cornerRadius={3}
                  colors={DEVICE_COLORS}
                  borderWidth={0}
                  enableArcLinkLabels={false}
                  enableArcLabels={false}
                  theme={chartTheme}
                />
              </div>

              <div className="space-y-1.5 border-t border-border pt-3">
                {deviceBreakdown.map((item: any, idx: number) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between text-xs"
                  >
                    <div className="flex items-center gap-2">
                      <span
                        className="size-2.5 rounded-sm"
                        style={{
                          backgroundColor:
                            DEVICE_COLORS[idx % DEVICE_COLORS.length],
                        }}
                      />
                      <span className="font-medium text-foreground">
                        {item.label || item.id}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 font-mono tabular-nums">
                      <span className="text-foreground">
                        {Number(item.value || 0).toLocaleString()}
                      </span>
                      <span className="text-muted-foreground">
                        {item.percentage}%
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="flex flex-1 items-center justify-center rounded-lg border border-dashed border-border text-xs text-muted-foreground">
              No device data recorded yet
            </div>
          )}
        </div>
      </div>

      {/* Breakdowns */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <BreakdownList
          title="Top browsers"
          items={browserBreakdown}
          nameKey="browser"
        />
        <BreakdownList
          title="Operating systems"
          items={osBreakdown}
          nameKey="os"
        />
        <BreakdownList
          title="Top countries"
          items={countryBreakdown}
          nameKey="country"
        />
        <BreakdownList
          title="Top referrers"
          items={referrerBreakdown}
          nameKey="referrer"
        />
      </div>

      {/* Recent Activity */}
      {recentClicks?.length > 0 && (
        <div className="overflow-hidden rounded-xl border border-border bg-card">
          <div className="border-b border-border px-5 py-4">
            <h2 className="text-sm font-semibold text-foreground">
              Recent activity
            </h2>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-border bg-muted/30 text-xs text-muted-foreground">
                  <th className="px-5 py-2.5 font-medium">Timestamp</th>
                  <th className="px-4 py-2.5 font-medium">Country</th>
                  <th className="px-4 py-2.5 font-medium">Device</th>
                  <th className="px-4 py-2.5 font-medium">Browser</th>
                  <th className="px-4 py-2.5 font-medium">OS</th>
                  <th className="px-5 py-2.5 font-medium">Referrer</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {recentClicks.slice(0, 10).map((click: any, index: number) => (
                  <tr
                    key={index}
                    className="transition-colors hover:bg-muted/30"
                  >
                    <td className="whitespace-nowrap px-5 py-2.5 font-mono text-xs tabular-nums text-muted-foreground">
                      {new Date(click.time).toLocaleString()}
                    </td>
                    <td className="px-4 py-2.5 text-xs text-foreground">
                      {click.country || "Unknown"}
                    </td>
                    <td className="px-4 py-2.5 text-xs text-muted-foreground">
                      {click.isMobile ? "Mobile" : "Desktop"}
                    </td>
                    <td className="px-4 py-2.5 text-xs text-foreground">
                      {click.browser || "Unknown"}
                    </td>
                    <td className="px-4 py-2.5 text-xs text-foreground">
                      {click.os || "Unknown"}
                    </td>
                    <td className="max-w-[12rem] truncate px-5 py-2.5 text-xs text-muted-foreground">
                      {click.referrer || "Direct"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </section>
  );
};

export default LinkAnalytics;
