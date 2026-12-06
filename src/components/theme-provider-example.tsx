import * as React from "react";
import { ThemePresetPicker } from "@/components/ui/theme-provider";
import { THEME_PRESETS, getThemePreset, type ThemePresetId } from "@/lib/themes";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";

export function ThemeProviderExample() {
  const [previewTheme, setPreviewTheme] = React.useState<ThemePresetId>("apple");
  const preset = getThemePreset(previewTheme);

  return (
    <div className="flex w-full max-w-2xl flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {THEME_PRESETS.slice(0, 6).map((item) => (
            <Button
              key={item.id}
              size="sm"
              variant={previewTheme === item.id ? "default" : "outline"}
              onClick={() => setPreviewTheme(item.id)}
            >
              {item.name}
            </Button>
          ))}
        </div>
        <ThemePresetPicker value={previewTheme} onValueChange={setPreviewTheme} />
      </div>

      <div
        data-theme={previewTheme === "default" ? undefined : previewTheme}
        style={{ fontFamily: preset.fontSans }}
        className="rounded-xl border bg-background p-5 text-foreground transition-colors"
      >
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between gap-2">
              <CardTitle>{preset.name} Theme Preview</CardTitle>
              <Badge>{preset.badge}</Badge>
            </div>
            <CardDescription>{preset.description}</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="tp-workspace">Workspace slug</Label>
              <Input id="tp-workspace" defaultValue="acme-studio" />
            </div>
            <div className="flex items-center gap-2">
              <Switch id="tp-sync" defaultChecked />
              <Label htmlFor="tp-sync">Sync theme across React &amp; Nuxt apps</Label>
            </div>
          </CardContent>
          <CardFooter className="gap-2">
            <Button>Primary action</Button>
            <Button variant="secondary">Secondary</Button>
            <Button variant="outline">Outline</Button>
          </CardFooter>
        </Card>
      </div>
    </div>
  );
}

export default ThemeProviderExample;
