import { Badge } from "@/components/ui/badge"
import type { TaskStatus } from "@/types"
import { cn } from "@/lib/utils"

const STATUS_CONFIG: Record<TaskStatus, { label: string; className: string; dot: string }> = {
  todo: {
    label: "To do",
    className: "border-slate-200 bg-slate-50 text-slate-700 dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-200",
    dot: "bg-slate-400 dark:bg-slate-400",
  },
  in_progress: {
    label: "In progress",
    className: "border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-800/60 dark:bg-amber-950/40 dark:text-amber-300",
    dot: "bg-amber-500 dark:bg-amber-400",
  },
  done: {
    label: "Done",
    className: "border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-800/60 dark:bg-emerald-950/40 dark:text-emerald-300",
    dot: "bg-emerald-500 dark:bg-emerald-400",
  },
}

export function TaskStatusBadge({ status, className }: { status: TaskStatus; className?: string }) {
  const config = STATUS_CONFIG[status]
  return (
    <Badge variant="outline" className={cn("gap-1.5 px-2 py-0.5 font-medium", config.className, className)}>
      <span className={cn("size-1.5 rounded-full", config.dot)} aria-hidden="true" />
      {config.label}
    </Badge>
  )
}

export function statusLabel(status: TaskStatus): string {
  return STATUS_CONFIG[status].label
}
