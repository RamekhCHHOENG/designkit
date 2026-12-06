import * as React from "react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CopyButton } from "@/components/ui/copy-button";
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from "@/components/ui/empty";
import { SearchIcon } from "lucide-react";

const DEPLOYMENTS = [
  { id: "dpl_9f42a", project: "rental-web", framework: "Next.js 15", theme: "Apple", status: "Ready", commit: "feat: migrate UI to DesignKit", duration: "34s" },
  { id: "dpl_8c10e", project: "movie-app", framework: "Nuxt 4", theme: "Vercel", status: "Ready", commit: "feat: enable dark glass theme", duration: "28s" },
  { id: "dpl_7b91d", project: "broeksa-web", framework: "Next.js 15", theme: "Linear", status: "Building", commit: "chore: update charts & tokens", duration: "19s" },
  { id: "dpl_6a04c", project: "card-payment", framework: "Next.js 14", theme: "Stripe", status: "Ready", commit: "fix: checkout form focus ring", duration: "41s" },
  { id: "dpl_5e73b", project: "media-downloader", framework: "Vite React", theme: "Supabase", status: "Failed", commit: "refactor: queue worker table", duration: "12s" },
];

export function TableDeploymentsExample() {
  const [query, setQuery] = React.useState("");
  const [statusFilter, setStatusFilter] = React.useState<"All" | "Ready" | "Building" | "Failed">("All");

  const rows = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    return DEPLOYMENTS.filter((row) => {
      if (statusFilter !== "All" && row.status !== statusFilter) return false;
      if (!q) return true;
      return (
        row.project.toLowerCase().includes(q) ||
        row.framework.toLowerCase().includes(q) ||
        row.theme.toLowerCase().includes(q) ||
        row.commit.toLowerCase().includes(q)
      );
    });
  }, [query, statusFilter]);

  return (
    <div className="flex w-full max-w-4xl flex-col gap-4 rounded-xl border bg-card p-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="relative flex-1 min-w-48 max-w-xs">
          <SearchIcon className="pointer-events-none absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" />
          <Input
            aria-label="Search deployments"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter projects, themes..."
            className="pl-8 h-8 text-xs"
          />
        </div>

        <div className="flex flex-wrap items-center gap-1">
          {(["All", "Ready", "Building", "Failed"] as const).map((status) => (
            <Button
              key={status}
              size="sm"
              variant={statusFilter === status ? "default" : "outline"}
              className="h-7 text-xs"
              onClick={() => setStatusFilter(status)}
            >
              {status}
            </Button>
          ))}
        </div>
      </div>

      {rows.length > 0 ? (
        <div className="overflow-x-auto rounded-lg border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Project</TableHead>
                <TableHead>Stack</TableHead>
                <TableHead>Theme</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Commit</TableHead>
                <TableHead className="text-right">ID</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((row) => (
                <TableRow key={row.id}>
                  <TableCell className="font-medium">{row.project}</TableCell>
                  <TableCell className="text-xs text-muted-foreground">{row.framework}</TableCell>
                  <TableCell>
                    <Badge variant="outline">{row.theme}</Badge>
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant={
                        row.status === "Ready"
                          ? "secondary"
                          : row.status === "Failed"
                            ? "destructive"
                            : "default"
                      }
                    >
                      {row.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="max-w-52 truncate text-xs text-muted-foreground">
                    {row.commit}
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="inline-flex items-center gap-1.5 font-mono text-xs text-muted-foreground">
                      <span>{row.id}</span>
                      <CopyButton value={row.id} className="size-6" />
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      ) : (
        <Empty>
          <EmptyHeader>
            <EmptyTitle>No matching deployments</EmptyTitle>
            <EmptyDescription>Try clearing your search or selecting another status filter.</EmptyDescription>
          </EmptyHeader>
        </Empty>
      )}
    </div>
  );
}

export default TableDeploymentsExample;
