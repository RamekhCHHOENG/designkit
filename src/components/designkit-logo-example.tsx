import { DesignKitLogo } from "@/components/ui/designkit-logo";

export function DesignKitLogoExample() {
  return (
    <div className="flex w-full max-w-xl flex-col items-center gap-6">
      <div className="grid w-full grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="flex flex-col items-center gap-3 rounded-xl border bg-card p-6">
          <DesignKitLogo variant="badge" size={44} />
          <div className="text-center">
            <p className="text-xs font-semibold">Badge</p>
            <p className="text-[11px] text-muted-foreground">App icon squircle</p>
          </div>
        </div>

        <div className="flex flex-col items-center gap-3 rounded-xl border bg-card p-6">
          <DesignKitLogo variant="mark" size={44} />
          <div className="text-center">
            <p className="text-xs font-semibold">Mark</p>
            <p className="text-[11px] text-muted-foreground">Standalone prism</p>
          </div>
        </div>

        <div className="flex flex-col items-center justify-center gap-3 rounded-xl border bg-card p-6">
          <DesignKitLogo variant="full" size={32} />
          <div className="text-center">
            <p className="text-xs font-semibold">Full Wordmark</p>
            <p className="text-[11px] text-muted-foreground">Header lockup</p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default DesignKitLogoExample;
