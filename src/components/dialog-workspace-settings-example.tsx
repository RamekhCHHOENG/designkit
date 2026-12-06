import * as React from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { PasswordInput } from "@/components/ui/password-input";
import { TagsInput } from "@/components/ui/tags-input";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { SettingsIcon } from "lucide-react";

export function DialogWorkspaceSettingsExample() {
  const [open, setOpen] = React.useState(false);
  const [workspaceName, setWorkspaceName] = React.useState("DesignKit Monorepo");
  const [themeChoice, setThemeChoice] = React.useState("apple");
  const [domains, setDomains] = React.useState(["ramekhchhoeng.com", "designkit.dev"]);
  const [enforce2fa, setEnforce2fa] = React.useState(true);
  const [savedNotice, setSavedNotice] = React.useState("");

  return (
    <div className="flex flex-col items-center gap-3">
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger render={<Button variant="outline" />}>
          <SettingsIcon className="size-4" />
          Open Workspace Settings
        </DialogTrigger>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Workspace Settings</DialogTitle>
            <DialogDescription>
              Configure default theme tokens, allowed domains, and security credentials.
            </DialogDescription>
          </DialogHeader>

          <Tabs defaultValue="general" className="mt-2">
            <TabsList className="w-full">
              <TabsTrigger value="general" className="flex-1">General</TabsTrigger>
              <TabsTrigger value="security" className="flex-1">Security</TabsTrigger>
            </TabsList>

            <TabsContent value="general" className="mt-4 flex flex-col gap-4">
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="ws-name">Workspace name</Label>
                <Input
                  id="ws-name"
                  value={workspaceName}
                  onChange={(e) => setWorkspaceName(e.target.value)}
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <Label>Default UI theme</Label>
                <SegmentedControl
                  value={themeChoice}
                  onValueChange={setThemeChoice}
                  options={[
                    { value: "apple", label: "Apple" },
                    { value: "vercel", label: "Vercel" },
                    { value: "linear", label: "Linear" },
                    { value: "stripe", label: "Stripe" },
                  ]}
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <Label>Allowed domains</Label>
                <TagsInput value={domains} onValueChange={setDomains} placeholder="Add domain..." />
              </div>
            </TabsContent>

            <TabsContent value="security" className="mt-4 flex flex-col gap-4">
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="ws-token">Registry API token</Label>
                <PasswordInput id="ws-token" defaultValue="dk_live_9821a4f7c10e" />
              </div>
              <div className="flex items-center justify-between rounded-lg border p-3">
                <div className="flex flex-col">
                  <Label htmlFor="ws-2fa">Require hardware 2FA</Label>
                  <span className="text-xs text-muted-foreground">
                    Enforce WebAuthn passkeys for all production releases.
                  </span>
                </div>
                <Switch id="ws-2fa" checked={enforce2fa} onCheckedChange={setEnforce2fa} />
              </div>
            </TabsContent>
          </Tabs>

          <DialogFooter className="mt-4">
            <Button variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={() => {
                setSavedNotice(`Saved "${workspaceName}" (${themeChoice} theme)`);
                setOpen(false);
              }}
            >
              Save settings
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      {savedNotice && <p className="text-xs text-muted-foreground">{savedNotice}</p>}
    </div>
  );
}

export default DialogWorkspaceSettingsExample;
