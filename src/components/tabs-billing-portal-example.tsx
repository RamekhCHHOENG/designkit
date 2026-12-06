import * as React from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { RadioCardGroup, RadioCard, CheckboxCard } from "@/components/ui/card-choice";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Popconfirm } from "@/components/ui/popconfirm";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { LayersIcon, ShieldCheckIcon, SparklesIcon, ZapIcon } from "lucide-react";

export function TabsBillingPortalExample() {
  const [plan, setPlan] = React.useState("pro");
  const [annual, setAnnual] = React.useState(true);
  const [ssoAddon, setSsoAddon] = React.useState(true);
  const [auditAddon, setAuditAddon] = React.useState(false);
  const [statusMessage, setStatusMessage] = React.useState("Subscription active · Renews Jan 1, 2027");

  const basePrice = plan === "starter" ? 0 : plan === "pro" ? (annual ? 24 : 29) : annual ? 79 : 99;
  const addonPrice = (ssoAddon ? 15 : 0) + (auditAddon ? 10 : 0);
  const total = basePrice + addonPrice;

  return (
    <Card className="w-full max-w-3xl">
      <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2">
        <div>
          <CardTitle>Billing &amp; Plan Management</CardTitle>
          <CardDescription>{statusMessage}</CardDescription>
        </div>
        <div className="flex items-center gap-2">
          <Switch id="billing-annual" checked={annual} onCheckedChange={setAnnual} />
          <Label htmlFor="billing-annual" className="text-xs">
            Annual billing <Badge variant="secondary" className="ml-1">Save 20%</Badge>
          </Label>
        </div>
      </CardHeader>

      <CardContent>
        <Tabs defaultValue="plan">
          <TabsList>
            <TabsTrigger value="plan">Plan &amp; Add-ons</TabsTrigger>
            <TabsTrigger value="usage">Seat &amp; Quota Usage</TabsTrigger>
          </TabsList>

          <TabsContent value="plan" className="mt-4 flex flex-col gap-5">
            <RadioCardGroup value={plan} onValueChange={setPlan}>
              <RadioCard
                value="starter"
                title="Starter"
                description="Core primitives for personal React & Nuxt apps."
                price="$0 / mo"
                icon={<LayersIcon className="size-4" />}
              />
              <RadioCard
                value="pro"
                title="Pro Studio"
                badge="Recommended"
                description="All 8 design themes, blocks, charts & MCP registry."
                price={`$${annual ? 24 : 29} / mo`}
                icon={<ZapIcon className="size-4" />}
              />
              <RadioCard
                value="scale"
                title="Enterprise"
                description="Multi-workspace governance, custom themes & SLA."
                price={`$${annual ? 79 : 99} / mo`}
                icon={<SparklesIcon className="size-4" />}
              />
            </RadioCardGroup>

            <div className="grid gap-3 sm:grid-cols-2">
              <CheckboxCard
                checked={ssoAddon}
                onCheckedChange={setSsoAddon}
                title="SAML SSO & SCIM"
                description="Okta, Google Workspace, and Entra ID provisioning."
                price="+$15 / mo"
                icon={<ShieldCheckIcon className="size-4" />}
              />
              <CheckboxCard
                checked={auditAddon}
                onCheckedChange={setAuditAddon}
                title="365-Day Audit Stream"
                description="Export immutable security logs to S3 or Datadog."
                price="+$10 / mo"
                icon={<LayersIcon className="size-4" />}
              />
            </div>
          </TabsContent>

          <TabsContent value="usage" className="mt-4 flex flex-col gap-4">
            <div className="space-y-2 rounded-lg border p-3.5">
              <div className="flex justify-between text-xs">
                <span className="font-medium">Team Seats</span>
                <span className="font-mono text-muted-foreground">14 / 20 used</span>
              </div>
              <Progress value={70} aria-label="Team seat quota" />
            </div>
            <div className="space-y-2 rounded-lg border p-3.5">
              <div className="flex justify-between text-xs">
                <span className="font-medium">Edge Bandwidth</span>
                <span className="font-mono text-muted-foreground">412 GB / 1 TB</span>
              </div>
              <Progress value={41} aria-label="Edge bandwidth quota" />
            </div>
          </TabsContent>
        </Tabs>
      </CardContent>

      <CardFooter className="flex flex-wrap items-center justify-between gap-3 border-t pt-4">
        <div className="text-sm">
          Estimated total: <span className="font-mono text-base font-semibold">${total}/mo</span>
        </div>
        <div className="flex items-center gap-2">
          <Popconfirm
            title="Cancel subscription?"
            description="Your workspace will downgrade to Starter at the end of the billing cycle."
            variant="destructive"
            okText="Downgrade"
            onConfirm={() => {
              setPlan("starter");
              setSsoAddon(false);
              setAuditAddon(false);
              setStatusMessage("Scheduled downgrade to Starter");
            }}
          >
            <Button variant="outline" size="sm">
              Cancel plan
            </Button>
          </Popconfirm>
          <Button
            size="sm"
            onClick={() => setStatusMessage(`Updated to ${plan.toUpperCase()} ($${total}/mo)`)}
          >
            Save billing changes
          </Button>
        </div>
      </CardFooter>
    </Card>
  );
}

export default TabsBillingPortalExample;
