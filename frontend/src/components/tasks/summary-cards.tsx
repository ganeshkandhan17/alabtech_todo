import { AlertCircle, CheckCircle2, Circle, ListTodo, Timer } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { Button } from "@/components/ui/button"
import type { TaskSummary } from "@/types"

interface SummaryCardsProps {
  summary: TaskSummary | undefined
  isLoading: boolean
  isError: boolean
  onRetry: () => void
}

export function SummaryCards({ summary, isLoading, isError, onRetry }: SummaryCardsProps) {
  if (isError) {
    return (
      <div className="rounded-xl border border-destructive/20 bg-destructive/5 p-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <AlertCircle className="mt-0.5 size-4 text-destructive" aria-hidden="true" />
            <div>
              <p className="text-sm font-medium text-foreground">Couldn&apos;t load summary</p>
              <p className="text-sm text-muted-foreground">The task list is still available below.</p>
            </div>
          </div>
          <Button variant="outline" size="sm" onClick={onRetry} className="w-fit">
            Retry
          </Button>
        </div>
      </div>
    )
  }

  const items = [
    { label: "Total tasks", value: summary?.total ?? 0, icon: ListTodo, iconClass: "text-primary bg-primary/10" },
    { label: "To do", value: summary?.todo ?? 0, icon: Circle, iconClass: "text-slate-600 bg-slate-100 dark:text-slate-300 dark:bg-slate-800" },
    { label: "In progress", value: summary?.inProgress ?? 0, icon: Timer, iconClass: "text-amber-700 bg-amber-100 dark:text-amber-300 dark:bg-amber-950/50" },
    { label: "Done", value: summary?.done ?? 0, icon: CheckCircle2, iconClass: "text-emerald-700 bg-emerald-100 dark:text-emerald-300 dark:bg-emerald-950/50" },
  ]

  return (
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4" aria-label="Task summary" role="region">
      {items.map((item) => (
        <Card key={item.label} className="border-border/80 shadow-none">
          <CardContent className="p-4 sm:p-5">
            {isLoading ? (
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-3">
                  <Skeleton className="h-4 w-20" />
                  <Skeleton className="size-8 rounded-lg" />
                </div>
                <Skeleton className="h-8 w-12" />
              </div>
            ) : (
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-sm text-muted-foreground">{item.label}</p>
                  <p className="mt-2 font-heading text-2xl font-semibold tracking-tight text-foreground">
                    {item.value}
                  </p>
                </div>
                <div className={`flex size-9 shrink-0 items-center justify-center rounded-lg ${item.iconClass}`}>
                  <item.icon className="size-4" aria-hidden="true" />
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      ))}
      {!isLoading && summary && summary.overdue > 0 && (
        <p className="col-span-2 text-xs text-muted-foreground lg:col-span-4">
          <span className="font-medium text-amber-700 dark:text-amber-300">{summary.overdue} overdue</span>
          {" "}task{summary.overdue === 1 ? "" : "s"} need attention.
        </p>
      )}
    </div>
  )
}
