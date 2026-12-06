import * as React from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Statistic } from "@/components/ui/statistic";
import { DeltaBadge } from "@/components/ui/delta-badge";
import { Sparkline } from "@/components/ui/sparkline";
import { CategoryBar } from "@/components/ui/category-bar";
import { BarList } from "@/components/ui/bar-list";
import { Tracker } from "@/components/ui/tracker";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { Badge } from "@/components/ui/badge";

const RANGES = {
  "7d": {
    mrr: "84,920",
    mrrDelta: 12.4,
    requests: "1.48M",
    reqDelta: 8.7,
    latency: "38ms",
    latDelta: -14.2,
    series: [42, 48, 45, 58, 63, 71, 84],
  },
  "30d": {
    mrr: "312,450",
    mrrDelta: 18.9,
    requests: "6.21M",
    reqDelta: 22.1,
    latency: "41ms",
    latDelta: -9.5,
    series: [30, 36, 44, 49, 55, 68, 76, 82, 91],
  },
};

const TOP_ROUTES = [
  { name: "/api/v1/workspaces", value: 48210 },
  { name: "/api/v1/deployments", value: 35900 },
  { name: "/api/v1/billing/invoices", value: 21430 },
  { name: "/api/v1/auth/session", value: 16890 },
];

const UPTIME_DAYS = Array.from({ length: 24 }, (_, idx) => ({
  status: idx === 11 ? ("warning" as const) : ("success" as const),
  tooltip: idx === 11 ? "Day 12: Elevated p99 latency (99.4%)" : `Day ${idx + 1}: 100% operational`,
}));

export function CardSaasDashboardExample() {
  const [range, setRange] = React.useState<"7d" | "30d">("7d");
  const stats = RANGES[range];

  return (
    <div className="flex w-full max-w-4xl flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-base font-semibold tracking-tight">Workspace Telemetry</h3>
          <p className="text-xs text-muted-foreground">
            Real-time SaaS KPIs, edge latency, and API traffic breakdown.
          </p>
        </div>
        <SegmentedControl
          value={range}
          onValueChange={(v) => setRange(v as "7d" | "30d")}
          options={[
            { value: "7d", label: "Last 7 days" },
            { value: "30d", label: "Last 30 days" },
          ]}
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardContent className="flex flex-col gap-3 pt-4">
            <Statistic title="Monthly Revenue" prefix="$" value={stats.mrr} />
            <div className="flex items-center justify-between">
              <DeltaBadge value={stats.mrrDelta} />
              <Sparkline data={stats.series} type="area" width={88} height={26} />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex flex-col gap-3 pt-4">
            <Statistic title="Edge Requests" value={stats.requests} />
            <div className="flex items-center justify-between">
              <DeltaBadge value={stats.reqDelta} />
              <Badge variant="secondary">99.98% OK</Badge>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex flex-col gap-3 pt-4">
            <Statistic title="Median Latency" value={stats.latency} />
            <div className="flex items-center justify-between">
              <DeltaBadge value={stats.latDelta} />
              <Badge variant="outline">Global CDN</Badge>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Top API Endpoints</CardTitle>
            <CardDescription>Requests routed in the selected period.</CardDescription>
          </CardHeader>
          <CardContent>
            <BarList data={TOP_ROUTES} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Resource Allocation &amp; Uptime</CardTitle>
            <CardDescription>Compute, storage, and 24-day SLA health.</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-5">
            <CategoryBar
              values={[52, 28, 14, 6]}
              labels={["Edge Functions", "Postgres", "Object S3", "Redis"]}
              showLabels
            />
            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium">API Gateway Uptime</span>
                <span className="font-mono text-muted-foreground">99.97%</span>
              </div>
              <Tracker data={UPTIME_DAYS} />
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export default CardSaasDashboardExample;
