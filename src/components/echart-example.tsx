import * as React from "react";
import { EChart, type EChartSetup } from "@/components/ui/echart";

const revenueSetup: EChartSetup = () => ({
  tooltip: { trigger: "axis" },
  legend: { bottom: 0 },
  grid: { left: 40, right: 20, top: 24, bottom: 44 },
  xAxis: {
    type: "category",
    data: ["Jan", "Feb", "Mar", "Apr", "May", "Jun"],
  },
  yAxis: { type: "value" },
  series: [
    {
      name: "React Installs",
      type: "bar",
      data: [1240, 1890, 2340, 2910, 3520, 4280],
      itemStyle: { borderRadius: [6, 6, 0, 0] },
    },
    {
      name: "Nuxt / Vue Installs",
      type: "line",
      smooth: true,
      data: [820, 1320, 1790, 2410, 3100, 3890],
    },
  ],
});

export function EChartExample() {
  const setup = React.useCallback(revenueSetup, []);

  return (
    <div className="w-full max-w-2xl rounded-xl border bg-card p-4">
      <div className="mb-2 flex items-center justify-between">
        <div>
          <h4 className="text-sm font-semibold">Weekly Component Adoption</h4>
          <p className="text-xs text-muted-foreground">
            Interactive Apache ECharts wrapper with automatic dark-mode &amp; resize handling.
          </p>
        </div>
      </div>
      <EChart setup={setup} lazy={false} className="h-72" />
    </div>
  );
}

export default EChartExample;
