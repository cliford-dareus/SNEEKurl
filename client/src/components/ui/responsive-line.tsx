import { ResponsiveLine } from "@nivo/line";

type ChartSeries = {
  id: string;
  color?: string;
  data: Array<{ x: string; y: number }>;
};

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
};

const formatAxisDate = (value: string) => {
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return value;
  return parsed.toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
  });
};

const MyResponsiveLine = ({ data }: { data: ChartSeries[] }) => {
  const points = data?.[0]?.data || [];
  const tickStep = Math.max(1, Math.ceil(points.length / 6));
  const tickValues = points
    .filter((_, idx) => idx % tickStep === 0 || idx === points.length - 1)
    .map((p) => p.x);

  return (
    <ResponsiveLine
      data={data}
      margin={{ top: 12, right: 12, bottom: 28, left: 34 }}
      xScale={{ type: "point" }}
      yScale={{
        type: "linear",
        min: 0,
        max: "auto",
        stacked: false,
        reverse: false,
      }}
      curve="monotoneX"
      colors={["hsl(var(--primary))"]}
      lineWidth={2}
      axisTop={null}
      axisRight={null}
      axisBottom={{
        tickSize: 0,
        tickPadding: 10,
        tickValues,
        format: formatAxisDate,
      }}
      axisLeft={{
        tickSize: 0,
        tickPadding: 10,
        tickValues: 4,
      }}
      enableGridX={false}
      enableGridY={true}
      enableArea={true}
      areaOpacity={0.08}
      enablePoints={false}
      pointSize={6}
      pointColor="hsl(var(--card))"
      pointBorderWidth={2}
      pointBorderColor="hsl(var(--primary))"
      enableCrosshair={true}
      enableSlices="x"
      useMesh={true}
      theme={chartTheme}
      sliceTooltip={({ slice }) => {
        const point = slice.points[0];
        if (!point) return null;
        return (
          <div className="rounded-lg border border-border bg-card px-3 py-2 shadow-md">
            <p className="text-[11px] text-muted-foreground">
              {formatAxisDate(String(point.data.xFormatted))}
            </p>
            <p className="mt-0.5 font-mono text-sm font-semibold tabular-nums text-foreground">
              {point.data.yFormatted}{" "}
              <span className="font-sans text-xs font-normal text-muted-foreground">
                clicks
              </span>
            </p>
          </div>
        );
      }}
    />
  );
};

export default MyResponsiveLine;