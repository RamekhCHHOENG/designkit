<script setup lang="ts">
import { ref, computed } from "vue";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/registry/default/ui/card";
import { Statistic } from "@/registry/default/ui/statistic";
import { DeltaBadge } from "@/registry/default/ui/delta-badge";
import { BarList } from "@/registry/default/ui/bar-list";
import { CategoryBar } from "@/registry/default/ui/category-bar";
import { Tracker } from "@/registry/default/ui/tracker";
import { Badge } from "@/registry/default/ui/badge";
import { Button } from "@/registry/default/ui/button";

const range = ref<"7d" | "30d">("7d");

const metrics = computed(() =>
  range.value === "7d"
    ? { mrr: "84,920", mrrDelta: 12.4, req: "1.48M", reqDelta: 8.7, lat: "38ms", latDelta: -14.2 }
    : { mrr: "312,450", mrrDelta: 18.9, req: "6.21M", reqDelta: 22.1, lat: "41ms", latDelta: -9.5 }
);

const topRoutes = [
  { name: "/api/v1/workspaces", value: 48210 },
  { name: "/api/v1/deployments", value: 35900 },
  { name: "/api/v1/billing/invoices", value: 21430 },
  { name: "/api/v1/auth/session", value: 16890 },
];

const uptimeDays = Array.from({ length: 24 }, (_, idx) => ({
  status: idx === 11 ? ("warning" as const) : ("success" as const),
  tooltip: idx === 11 ? "Day 12: Elevated p99 latency" : `Day ${idx + 1}: 100% operational`,
}));
</script>

<template>
  <div class="flex w-full max-w-4xl flex-col gap-4">
    <div class="flex flex-wrap items-center justify-between gap-3">
      <div>
        <h3 class="text-base font-semibold tracking-tight">Workspace Telemetry</h3>
        <p class="text-xs text-muted-foreground">Real-time SaaS KPIs, API traffic, and 24-day SLA health.</p>
      </div>
      <div class="flex items-center gap-1 rounded-lg border p-0.5">
        <Button size="sm" :variant="range === '7d' ? 'default' : 'ghost'" class="h-7 text-xs" @click="range = '7d'">
          Last 7d
        </Button>
        <Button size="sm" :variant="range === '30d' ? 'default' : 'ghost'" class="h-7 text-xs" @click="range = '30d'">
          Last 30d
        </Button>
      </div>
    </div>

    <div class="grid gap-4 sm:grid-cols-3">
      <Card>
        <CardContent class="flex flex-col gap-3 pt-4">
          <Statistic title="Monthly Revenue" prefix="$" :value="metrics.mrr" />
          <DeltaBadge :value="metrics.mrrDelta" />
        </CardContent>
      </Card>
      <Card>
        <CardContent class="flex flex-col gap-3 pt-4">
          <Statistic title="Edge Requests" :value="metrics.req" />
          <div class="flex items-center justify-between">
            <DeltaBadge :value="metrics.reqDelta" />
            <Badge variant="secondary">99.98% OK</Badge>
          </div>
        </CardContent>
      </Card>
      <Card>
        <CardContent class="flex flex-col gap-3 pt-4">
          <Statistic title="Median Latency" :value="metrics.lat" />
          <div class="flex items-center justify-between">
            <DeltaBadge :value="metrics.latDelta" />
            <Badge variant="outline">Global CDN</Badge>
          </div>
        </CardContent>
      </Card>
    </div>

    <div class="grid gap-4 md:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle class="text-sm">Top API Endpoints</CardTitle>
          <CardDescription>Requests routed in the selected period.</CardDescription>
        </CardHeader>
        <CardContent>
          <BarList :data="topRoutes" />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle class="text-sm">Resource Allocation &amp; Uptime</CardTitle>
          <CardDescription>Compute, storage, and 24-day SLA health.</CardDescription>
        </CardHeader>
        <CardContent class="flex flex-col gap-5">
          <CategoryBar
            :values="[52, 28, 14, 6]"
            :labels="['Edge Functions', 'Postgres', 'Object S3', 'Redis']"
            show-labels
          />
          <div class="flex flex-col gap-1.5">
            <div class="flex items-center justify-between text-xs">
              <span class="font-medium">API Gateway Uptime</span>
              <span class="font-mono text-muted-foreground">99.97%</span>
            </div>
            <Tracker :data="uptimeDays" />
          </div>
        </CardContent>
      </Card>
    </div>
  </div>
</template>
