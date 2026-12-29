import { Calendar, MoreHorizontal, Pencil, Trash2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { TaskStatusBadge } from "./task-status-badge"
import { TaskPriorityBadge } from "./task-priority-badge"
import { TaskListEmpty, TaskListError, TaskListSkeleton } from "./task-list-states"
import { cn, formatDate, isOverdue } from "@/lib/utils"
import type { Task } from "@/types"

interface TaskListProps {
  tasks: Task[]
  total: number
  page: number
  pageSize: number
  totalPages: number
  isLoading: boolean
  isError: boolean
  errorMessage?: string
  hasActiveFilters: boolean
  onRetry: () => void
  onCreate: () => void
  onClearFilters: () => void
  onEdit: (task: Task) => void
  onDelete: (task: Task) => void
  onPageChange: (page: number) => void
}

function RowActions({ task, onEdit, onDelete }: { task: Task; onEdit: (t: Task) => void; onDelete: (t: Task) => void }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button variant="ghost" size="icon" className="size-8 text-muted-foreground hover:text-foreground" aria-label={`Actions for ${task.title}`}>
            <MoreHorizontal className="size-4" aria-hidden="true" />
          </Button>
        }
      />
      <DropdownMenuContent align="end" className="w-40">
        <DropdownMenuItem onClick={() => onEdit(task)}>
          <Pencil className="size-4" aria-hidden="true" />
          Edit
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem variant="destructive" onClick={() => onDelete(task)}>
          <Trash2 className="size-4" aria-hidden="true" />
          Delete
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

function Pagination({
  page,
  totalPages,
  total,
  pageSize,
  onPageChange,
}: {
  page: number
  totalPages: number
  total: number
  pageSize: number
  onPageChange: (page: number) => void
}) {
  if (total === 0) return null
  const start = (page - 1) * pageSize + 1
  const end = Math.min(page * pageSize, total)
  return (
    <div className="flex flex-col gap-3 border-t border-border px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
      <p className="text-sm text-muted-foreground">
        Showing <span className="font-medium text-foreground">{start}–{end}</span> of{" "}
        <span className="font-medium text-foreground">{total}</span>
      </p>
      <div className="flex items-center gap-2">
        <Button variant="outline" size="sm" className="h-9" onClick={() => onPageChange(page - 1)} disabled={page <= 1}>
          Previous
        </Button>
        <span className="min-w-[96px] text-center text-sm text-muted-foreground">
          Page <span className="font-medium text-foreground">{page}</span> of{" "}
          <span className="font-medium text-foreground">{totalPages}</span>
        </span>
        <Button variant="outline" size="sm" className="h-9" onClick={() => onPageChange(page + 1)} disabled={page >= totalPages}>
          Next
        </Button>
      </div>
    </div>
  )
}

export function TaskList({
  tasks,
  total,
  page,
  pageSize,
  totalPages,
  isLoading,
  isError,
  errorMessage,
  hasActiveFilters,
  onRetry,
  onCreate,
  onClearFilters,
  onEdit,
  onDelete,
  onPageChange,
}: TaskListProps) {
  return (
    <Card className="overflow-hidden border-border/80 py-0 shadow-none">
      <div className="border-b border-border px-4 py-4 sm:px-5">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="font-heading text-base font-semibold text-foreground">Tasks</h2>
            <p className="mt-0.5 text-sm text-muted-foreground">
              {isLoading ? "Loading tasks..." : `${total} task${total === 1 ? "" : "s"}`}
            </p>
          </div>
        </div>
      </div>

      {isLoading ? (
        <TaskListSkeleton />
      ) : isError ? (
        <TaskListError message={errorMessage} onRetry={onRetry} />
      ) : tasks.length === 0 ? (
        <TaskListEmpty
          type={hasActiveFilters ? "no-results" : "no-tasks"}
          onCreate={onCreate}
          onClearFilters={onClearFilters}
        />
      ) : (
        <>
          {/* Desktop table */}
          <div className="hidden md:block">
            <Table>
              <TableHeader>
                <TableRow className="hover:bg-transparent">
                  <TableHead className="w-[42%] pl-5">Task</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Priority</TableHead>
                  <TableHead>Due date</TableHead>
                  <TableHead className="w-[56px] pr-5"><span className="sr-only">Actions</span></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {tasks.map((task) => {
                  const overdue = isOverdue(task.dueDate, task.status)
                  return (
                    <TableRow key={task.id} className="group">
                      <TableCell className="pl-5">
                        <div className="min-w-0 max-w-[420px]">
                          <p className="truncate font-medium text-foreground">{task.title}</p>
                          {task.description && (
                            <p className="mt-0.5 truncate text-sm text-muted-foreground">{task.description}</p>
                          )}
                        </div>
                      </TableCell>
                      <TableCell><TaskStatusBadge status={task.status} /></TableCell>
                      <TableCell><TaskPriorityBadge priority={task.priority} /></TableCell>
                      <TableCell>
                        <span className={cn("text-sm", overdue ? "font-medium text-amber-700 dark:text-amber-300" : "text-muted-foreground")}>
                          {formatDate(task.dueDate)}
                          {overdue && <span className="ml-1.5 text-xs font-normal">(Overdue)</span>}
                        </span>
                      </TableCell>
                      <TableCell className="pr-5 text-right">
                        <RowActions task={task} onEdit={onEdit} onDelete={onDelete} />
                      </TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          </div>

          {/* Mobile cards */}
          <div className="space-y-3 p-4 md:hidden">
            {tasks.map((task) => {
              const overdue = isOverdue(task.dueDate, task.status)
              return (
                <div key={task.id} className="rounded-xl border border-border bg-card p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-medium text-foreground">{task.title}</p>
                      {task.description && (
                        <p className="mt-1 line-clamp-2 text-sm leading-5 text-muted-foreground">{task.description}</p>
                      )}
                    </div>
                    <div className="-mr-1 -mt-1 shrink-0">
                      <RowActions task={task} onEdit={onEdit} onDelete={onDelete} />
                    </div>
                  </div>
                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    <TaskStatusBadge status={task.status} />
                    <TaskPriorityBadge priority={task.priority} />
                  </div>
                  <div className="mt-3 flex items-center gap-1.5 text-xs text-muted-foreground">
                    <Calendar className="size-3.5" aria-hidden="true" />
                    <span className={cn(overdue && "font-medium text-amber-700 dark:text-amber-300")}>
                      {task.dueDate ? `Due ${formatDate(task.dueDate)}` : "No due date"}
                      {overdue && " · Overdue"}
                    </span>
                  </div>
                </div>
              )
            })}
          </div>

          <Pagination page={page} totalPages={totalPages} total={total} pageSize={pageSize} onPageChange={onPageChange} />
        </>
      )}
    </Card>
  )
}
