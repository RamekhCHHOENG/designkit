import * as React from "react";
import { Terminal } from "@/components/ui/terminal";
import { DiffViewer } from "@/components/ui/diff-viewer";
import { Snippet } from "@/components/ui/snippet";
import { Stepper, StepperIndicator, StepperItem, StepperSeparator, StepperTitle } from "@/components/ui/stepper";
import { Button } from "@/components/ui/button";

const OLD_CSS = `import "@ramekhchhoeng/designkit/styles.css";\nexport function App() {\n  return <Dashboard />;\n}`;
const NEW_CSS = `import "@ramekhchhoeng/designkit/styles.css";\nimport "@ramekhchhoeng/designkit/themes/apple.css";\nexport function App() {\n  return (\n    <DesignKitThemeProvider defaultTheme="apple">\n      <Dashboard />\n    </DesignKitThemeProvider>\n  );\n}`;

export function TerminalReleaseConsoleExample() {
  const [step, setStep] = React.useState(2);

  return (
    <div className="flex w-full max-w-3xl flex-col gap-4">
      <div className="rounded-xl border bg-card p-4">
        <div className="mb-3 flex items-center justify-between">
          <span className="text-xs font-semibold">Release Pipeline</span>
          <Button
            size="sm"
            variant="outline"
            onClick={() => setStep((s) => (s >= 3 ? 1 : s + 1))}
          >
            Advance Stage ({step}/3)
          </Button>
        </div>
        <Stepper value={step} onValueChange={setStep}>
          <StepperItem step={1}>
            <StepperIndicator />
            <StepperTitle>Verify Components</StepperTitle>
            <StepperSeparator />
          </StepperItem>
          <StepperItem step={2}>
            <StepperIndicator />
            <StepperTitle>Build Themes &amp; Bundle</StepperTitle>
            <StepperSeparator />
          </StepperItem>
          <StepperItem step={3}>
            <StepperIndicator />
            <StepperTitle>Publish v1.4.0</StepperTitle>
          </StepperItem>
        </Stepper>
      </div>

      <Snippet command="@ramekhchhoeng/designkit@latest" action="install" packageManagers={["npm", "pnpm", "bun"]} />

      <Terminal
        title="zsh — designkit-release"
        commands={[
          { command: "npm run build:themes", output: "✅ Generated 8 themes (apple, vercel, linear, stripe, supabase, github, raycast, default)" },
          { command: "npm run verify", output: "✓ 138/138 React components verified\n✓ 138/138 Vue components verified\n✓ ESM + CJS + Themes CSS packed" },
        ]}
      />

      <DiffViewer filename="src/App.tsx" oldValue={OLD_CSS} newValue={NEW_CSS} viewMode="unified" />
    </div>
  );
}

export default TerminalReleaseConsoleExample;
