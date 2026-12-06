<script setup lang="ts">
import { ref, computed } from "vue";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/registry/default/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/registry/default/ui/tabs";
import { RadioCard, CheckboxCard } from "@/registry/default/ui/card-choice";
import { Progress } from "@/registry/default/ui/progress";
import { Badge } from "@/registry/default/ui/badge";
import { Button } from "@/registry/default/ui/button";
import { Switch } from "@/registry/default/ui/switch";
import { Label } from "@/registry/default/ui/label";
import { LayersIcon, ShieldCheckIcon, SparklesIcon, ZapIcon } from "lucide-vue-next";

const plan = ref("pro");
const annual = ref(true);
const ssoAddon = ref(true);
const auditAddon = ref(false);
const notice = ref("Subscription active · Renews Jan 1, 2027");

const total = computed(() => {
  const base = plan.value === "starter" ? 0 : plan.value === "pro" ? (annual.value ? 24 : 29) : annual.value ? 79 : 99;
  return base + (ssoAddon.value ? 15 : 0) + (auditAddon.value ? 10 : 0);
});
</script>

<template>
  <Card class="w-full max-w-3xl">
    <CardHeader class="flex flex-row flex-wrap items-center justify-between gap-2">
      <div>
        <CardTitle>Billing &amp; Plan Management</CardTitle>
        <CardDescription>{{ notice }}</CardDescription>
      </div>
      <div class="flex items-center gap-2">
        <Switch id="vue-billing-annual" v-model:checked="annual" />
        <Label for="vue-billing-annual" class="text-xs">
          Annual billing <Badge variant="secondary" class="ml-1">Save 20%</Badge>
        </Label>
      </div>
    </CardHeader>

    <CardContent>
      <Tabs default-value="plan">
        <TabsList>
          <TabsTrigger value="plan">Plan &amp; Add-ons</TabsTrigger>
          <TabsTrigger value="usage">Seat &amp; Quota Usage</TabsTrigger>
        </TabsList>

        <TabsContent value="plan" class="mt-4 flex flex-col gap-5">
          <div class="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <RadioCard
              v-model="plan"
              value="starter"
              title="Starter"
              description="Core primitives for personal React & Nuxt apps."
              price="$0 / mo"
            >
              <template #icon><LayersIcon class="size-4" /></template>
            </RadioCard>
            <RadioCard
              v-model="plan"
              value="pro"
              title="Pro Studio"
              badge="Recommended"
              description="All 8 design themes, blocks, charts & registry."
              :price="`$${annual ? 24 : 29} / mo`"
            >
              <template #icon><ZapIcon class="size-4" /></template>
            </RadioCard>
            <RadioCard
              v-model="plan"
              value="scale"
              title="Enterprise"
              description="Multi-workspace governance, custom themes & SLA."
              :price="`$${annual ? 79 : 99} / mo`"
            >
              <template #icon><SparklesIcon class="size-4" /></template>
            </RadioCard>
          </div>

          <div class="grid gap-3 sm:grid-cols-2">
            <CheckboxCard
              v-model="ssoAddon"
              title="SAML SSO & SCIM"
              description="Okta, Google Workspace, and Entra ID provisioning."
              price="+$15 / mo"
            >
              <template #icon><ShieldCheckIcon class="size-4" /></template>
            </CheckboxCard>
            <CheckboxCard
              v-model="auditAddon"
              title="365-Day Audit Stream"
              description="Export immutable security logs to S3 or Datadog."
              price="+$10 / mo"
            >
              <template #icon><LayersIcon class="size-4" /></template>
            </CheckboxCard>
          </div>
        </TabsContent>

        <TabsContent value="usage" class="mt-4 flex flex-col gap-4">
          <div class="space-y-2 rounded-lg border p-3.5">
            <div class="flex justify-between text-xs">
              <span class="font-medium">Team Seats</span>
              <span class="font-mono text-muted-foreground">14 / 20 used</span>
            </div>
            <Progress :model-value="70" />
          </div>
          <div class="space-y-2 rounded-lg border p-3.5">
            <div class="flex justify-between text-xs">
              <span class="font-medium">Edge Bandwidth</span>
              <span class="font-mono text-muted-foreground">412 GB / 1 TB</span>
            </div>
            <Progress :model-value="41" />
          </div>
        </TabsContent>
      </Tabs>
    </CardContent>

    <CardFooter class="flex flex-wrap items-center justify-between gap-3 border-t pt-4">
      <div class="text-sm">
        Estimated total: <span class="font-mono text-base font-semibold">${{ total }}/mo</span>
      </div>
      <Button size="sm" @click="notice = `Updated to ${plan.toUpperCase()} ($${total}/mo)`">
        Save billing changes
      </Button>
    </CardFooter>
  </Card>
</template>
