import { Badge } from "@/components/ui/badge"
import type { TaskPriority } from "@/types"
import { cn } from "@/lib/utils"

const PRIORITY_CONFIG: Record<TaskPriority, { label: string; className: string }> = {
  low: {
    label: "Low",
    className: "border-slate-200 bg-slate-50 text-slate-700 dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-200",
  },
  medium: {
    label: "Medium",
    className: "border-indigo-200 bg-indigo-50 text-indigo-700 dark:border-indigo-800/60 dark:bg-indigo-950/40 dark:text-indigo-300",
  },
  high: {
    label: "High",
    className: "border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-800/60 dark:bg-rose-950/40 dark:text-rose-300",
  },
}

export function TaskPriorityBadge({ priority, className }: { priority: TaskPriority; className?: string }) {
  const config = PRIORITY_CONFIG[priority]
  return (
    <Badge variant="outline" className={cn("px-2 py-0.5 font-medium", config.className, className)}>
      {config.label}
    </Badge>
  )
}

export function priorityLabel(priority: TaskPriority): string {
  return PRIORITY_CONFIG[priority].label
}
