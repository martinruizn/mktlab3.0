import type { PricePoint } from "@/lib/market-price-history";

const CHART_WIDTH = 400;
const CHART_HEIGHT = 200;
const PADDING = { top: 12, right: 12, bottom: 24, left: 36 };

export function buildYesChartPolyline(points: PricePoint[]): string {
  if (points.length === 0) {
    return "";
  }

  const innerWidth = CHART_WIDTH - PADDING.left - PADDING.right;
  const innerHeight = CHART_HEIGHT - PADDING.top - PADDING.bottom;
  const lastIndex = Math.max(points.length - 1, 1);

  return points
    .map((point, index) => {
      const x = PADDING.left + (index / lastIndex) * innerWidth;
      const y = PADDING.top + (1 - point.yes_probability / 100) * innerHeight;
      return `${x},${y}`;
    })
    .join(" ");
}

export function YesChartSvg({ points }: { points: PricePoint[] }) {
  const polyline = buildYesChartPolyline(points);
  const gridYs = [0, 50, 100].map((pct) => {
    const y =
      PADDING.top +
      (1 - pct / 100) * (CHART_HEIGHT - PADDING.top - PADDING.bottom);
    return y;
  });

  return (
    <svg
      viewBox={`0 0 ${CHART_WIDTH} ${CHART_HEIGHT}`}
      preserveAspectRatio="none"
      className="h-full w-full"
      aria-hidden
    >
      <title>Yes probability line</title>
      {gridYs.map((y) => (
        <line
          key={y}
          x1={PADDING.left}
          x2={CHART_WIDTH - PADDING.right}
          y1={y}
          y2={y}
          className="stroke-border"
          strokeWidth={1}
          vectorEffect="non-scaling-stroke"
        />
      ))}
      <text
        x={4}
        y={gridYs[0] ?? PADDING.top}
        className="fill-muted-foreground text-[10px]"
        dominantBaseline="middle"
      >
        100%
      </text>
      <text
        x={4}
        y={gridYs[1] ?? CHART_HEIGHT / 2}
        className="fill-muted-foreground text-[10px]"
        dominantBaseline="middle"
      >
        50%
      </text>
      <text
        x={4}
        y={gridYs[2] ?? CHART_HEIGHT - PADDING.bottom}
        className="fill-muted-foreground text-[10px]"
        dominantBaseline="middle"
      >
        0%
      </text>
      {polyline ? (
        <polyline
          points={polyline}
          fill="none"
          className="stroke-primary"
          strokeWidth={2}
          vectorEffect="non-scaling-stroke"
        />
      ) : null}
    </svg>
  );
}
