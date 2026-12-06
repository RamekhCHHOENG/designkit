import * as React from "react";
import { DirectionProvider, useDirection } from "@/components/ui/direction";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

function DirectionalPreview() {
  const dir = useDirection();
  return (
    <div dir={dir} className="flex flex-col gap-3 rounded-xl border bg-card p-4">
      <div className="flex items-center justify-between gap-2">
        <span className="text-sm font-semibold">
          {dir === "rtl" ? "واجهة متعددة الاتجاهات" : "Bidirectional Interface"}
        </span>
        <Badge variant="secondary">{dir.toUpperCase()}</Badge>
      </div>
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="dir-input">
          {dir === "rtl" ? "البريد الإلكتروني" : "Workspace email"}
        </Label>
        <Input
          id="dir-input"
          placeholder={dir === "rtl" ? "name@example.com" : "team@designkit.dev"}
        />
      </div>
      <div className="flex justify-end gap-2">
        <Button variant="outline" size="sm">
          {dir === "rtl" ? "إلغاء" : "Cancel"}
        </Button>
        <Button size="sm">{dir === "rtl" ? "حفظ" : "Save"}</Button>
      </div>
    </div>
  );
}

export function DirectionExample() {
  const [direction, setDirection] = React.useState<"ltr" | "rtl">("ltr");

  return (
    <div className="flex w-full max-w-md flex-col gap-4">
      <div className="flex items-center gap-2">
        <Button
          size="sm"
          variant={direction === "ltr" ? "default" : "outline"}
          onClick={() => setDirection("ltr")}
        >
          Left-to-Right (LTR)
        </Button>
        <Button
          size="sm"
          variant={direction === "rtl" ? "default" : "outline"}
          onClick={() => setDirection("rtl")}
        >
          Right-to-Left (RTL)
        </Button>
      </div>
      <DirectionProvider direction={direction}>
        <DirectionalPreview />
      </DirectionProvider>
    </div>
  );
}

export default DirectionExample;
