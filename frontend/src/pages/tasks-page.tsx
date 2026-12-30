import { useEffect, useMemo, useState } from "react"
import { useSearchParams } from "react-router-dom"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { Plus } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { SummaryCards } from "@/components/tasks/summary-cards"
import { TaskFiltersBar } from "@/components/tasks/task-filters"
import { TaskList } from "@/components/tasks/task-list"
import { TaskFormDialog } from "@/components/tasks/task-form-dialog"
import { INITIAL_TASKS } from "@/lib/mock-data"
import { isOverdue } from "@/lib/utils"
import type { PaginatedTasks, Task, TaskFilters, TaskInput, TaskSummary } from "@/types"

const PAGE_SIZE = 8
const STORAGE_KEY = "taskflow.tasks.v1"
const LATENCY_MS = 350

let tasksStore: Task[] | null = null
let nextId = 100

function delay(ms = LATENCY_MS): Promise<void> {
  return new Promise((resolve) => window.setTimeout(resolve, ms))
}

function loadTasks(): Task[] {
  if (tasksStore) return tasksStore
  const raw = window.localStorage.getItem(STORAGE_KEY)
  if (raw) {
    try {
      const parsed = JSON.parse(raw) as Task[]
      if (Array.isArray(parsed)) {
        tasksStore = parsed
        return tasksStore
      }
    } catch {
      // fall through to seed
    }
  }
  tasksStore = [...INITIAL_TASKS]
  persistTasks()
  return tasksStore
}

function persistTasks(): void {
  if (tasksStore) {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(tasksStore))
  }
}

function sortTasks(items: Task[], sort: TaskFilters["sort"]): Task[] {
  const copy = [...items]
  if (sort === "due_date") {
    return copy.sort((a, b) => {
      if (!a.dueDate && !b.dueDate) return 0
      if (!a.dueDate) return 1
      if (!b.dueDate) return -1
      return a.dueDate.localeCompare(b.dueDate)
    })
  }
  if (sort === "priority") {
    const rank: Record<Task["priority"], number> = { high: 0, medium: 1, low: 2 }
    return copy.sort((a, b) => rank[a.priority] - rank[b.priority])
  }
  return copy.sort((a, b) => b.createdAt.localeCompare(a.createdAt))
}

async function listTasks(params: {
  filters: TaskFilters
  page: number
  pageSize: number
}): Promise<PaginatedTasks> {
  await delay()
  const { filters, page, pageSize } = params
  let items = loadTasks()

  const q = filters.search.trim().toLowerCase()
  if (q) {
    items = items.filter(
      (t) =>
        t.title.toLowerCase().includes(q) ||
        t.description.toLowerCase().includes(q),
    )
  }
  if (filters.status !== "all") items = items.filter((t) => t.status === filters.status)
  if (filters.priority !== "all") items = items.filter((t) => t.priority === filters.priority)

  items = sortTasks(items, filters.sort)

  const total = items.length
  const totalPages = Math.max(1, Math.ceil(total / pageSize))
  const safePage = Math.min(Math.max(1, page), totalPages)
  const start = (safePage - 1) * pageSize
  return {
    items: items.slice(start, start + pageSize),
    total,
    page: safePage,
    pageSize,
    totalPages,
  }
}

async function getTaskSummary(): Promise<TaskSummary> {
  await delay(250)
  const items = loadTasks()
  return {
    total: items.length,
    todo: items.filter((t) => t.status === "todo").length,
    inProgress: items.filter((t) => t.status === "in_progress").length,
    done: items.filter((t) => t.status === "done").length,
    overdue: items.filter((t) => isOverdue(t.dueDate, t.status)).length,
  }
}

async function createTask(input: TaskInput): Promise<Task> {
  await delay()
  const now = new Date().toISOString()
  const task: Task = {
    id: `t${nextId++}`,
    title: input.title.trim(),
    description: input.description.trim(),
    status: input.status,
    priority: input.priority,
    dueDate: input.dueDate || null,
    createdAt: now,
    updatedAt: now,
  }
  tasksStore = [task, ...loadTasks()]
  persistTasks()
  return task
}

async function updateTask(id: string, input: TaskInput): Promise<Task> {
  await delay()
  const items = loadTasks()
  const index = items.findIndex((t) => t.id === id)
  if (index === -1) throw new Error("Task not found")
  const updated: Task = {
    ...items[index],
    title: input.title.trim(),
    description: input.description.trim(),
    status: input.status,
    priority: input.priority,
    dueDate: input.dueDate || null,
    updatedAt: new Date().toISOString(),
  }
  const next = [...items]
  next[index] = updated
  tasksStore = next
  persistTasks()
  return updated
}

async function deleteTask(id: string): Promise<void> {
  await delay()
  tasksStore = loadTasks().filter((t) => t.id !== id)
  persistTasks()
}

function parseFilters(params: URLSearchParams): { filters: TaskFilters; page: number } {
  const status = params.get("status")
  const priority = params.get("priority")
  const sort = params.get("sort")
  const pageRaw = Number(params.get("page") || "1")
  return {
    filters: {
      search: params.get("q") ?? "",
      status: status === "todo" || status === "in_progress" || status === "done" ? status : "all",
      priority: priority === "low" || priority === "medium" || priority === "high" ? priority : "all",
      sort: sort === "due_date" || sort === "priority" || sort === "newest" ? sort : "newest",
    },
    page: Number.isFinite(pageRaw) && pageRaw > 0 ? Math.floor(pageRaw) : 1,
  }
}

function toSearchParams(filters: TaskFilters, page: number): URLSearchParams {
  const next = new URLSearchParams()
  if (filters.search.trim()) next.set("q", filters.search.trim())
  if (filters.status !== "all") next.set("status", filters.status)
  if (filters.priority !== "all") next.set("priority", filters.priority)
  if (filters.sort !== "newest") next.set("sort", filters.sort)
  if (page > 1) next.set("page", String(page))
  return next
}

export function TasksPage() {
  const queryClient = useQueryClient()
  const [searchParams, setSearchParams] = useSearchParams()
  const { filters, page } = useMemo(() => parseFilters(searchParams), [searchParams])

  const [searchInput, setSearchInput] = useState(filters.search)
  useEffect(() => {
    setSearchInput(filters.search)
  }, [filters.search])

  // Debounce search -> URL
  useEffect(() => {
    const handle = window.setTimeout(() => {
      if (searchInput !== filters.search) {
        const next = toSearchParams({ ...filters, search: searchInput }, 1)
        setSearchParams(next, { replace: true })
      }
    }, 300)
    return () => window.clearTimeout(handle)
  }, [searchInput, filters, setSearchParams])

  const updateFilters = (patch: Partial<TaskFilters>) => {
    const next = toSearchParams({ ...filters, ...patch }, 1)
    setSearchParams(next, { replace: true })
  }

  const clearFilters = () => {
    setSearchInput("")
    setSearchParams(new URLSearchParams(), { replace: true })
  }

  const goToPage = (nextPage: number) => {
    const next = toSearchParams(filters, nextPage)
    setSearchParams(next, { replace: true })
  }

  const hasActiveFilters =
    filters.search.trim().length > 0 ||
    filters.status !== "all" ||
    filters.priority !== "all" ||
    filters.sort !== "newest"

  const activeFilterCount =
    (filters.status !== "all" ? 1 : 0) +
    (filters.priority !== "all" ? 1 : 0) +
    (filters.sort !== "newest" ? 1 : 0)

  const tasksQuery = useQuery({
    queryKey: ["tasks", filters, page, PAGE_SIZE],
    queryFn: () => listTasks({ filters, page, pageSize: PAGE_SIZE }),
  })

  const summaryQuery = useQuery({
    queryKey: ["task-summary"],
    queryFn: getTaskSummary,
  })

  const refreshAll = async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ["tasks"] }),
      queryClient.invalidateQueries({ queryKey: ["task-summary"] }),
    ])
  }

  // Dialog state
  const [formOpen, setFormOpen] = useState(false)
  const [editingTask, setEditingTask] = useState<Task | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<Task | null>(null)

  const openCreate = () => {
    setEditingTask(null)
    setFormOpen(true)
  }
  const openEdit = (task: Task) => {
    setEditingTask(task)
    setFormOpen(true)
  }

  const createMutation = useMutation({
    mutationFn: (input: TaskInput) => createTask(input),
    onSuccess: async () => {
      await refreshAll()
      setFormOpen(false)
      toast.success("Task created", { description: "Your new task has been added." })
    },
    onError: () => {
      toast.error("Could not create task", { description: "Please try again." })
    },
  })

  const updateMutation = useMutation({
    mutationFn: ({ id, input }: { id: string; input: TaskInput }) => updateTask(id, input),
    onSuccess: async () => {
      await refreshAll()
      setFormOpen(false)
      setEditingTask(null)
      toast.success("Task updated", { description: "Your changes have been saved." })
    },
    onError: () => {
      toast.error("Could not update task", { description: "Please try again." })
    },
  })

  const deleteMutation = useMutation({
    mutationFn: (id: string) => deleteTask(id),
    onSuccess: async () => {
      await refreshAll()
      setDeleteTarget(null)
      toast.success("Task deleted", { description: "The task has been removed." })
    },
    onError: () => {
      toast.error("Could not delete task", { description: "Please try again." })
    },
  })

  const handleFormSubmit = async (values: TaskInput) => {
    if (editingTask) {
      await updateMutation.mutateAsync({ id: editingTask.id, input: values })
    } else {
      await createMutation.mutateAsync(values)
    }
  }

  const list = tasksQuery.data

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="text-sm font-medium text-primary">Workspace</p>
          <h1 className="mt-1 font-heading text-2xl font-semibold tracking-tight text-foreground">
            Tasks
          </h1>
          <p className="mt-1.5 text-sm text-muted-foreground">
            Plan, track, and finish your work in one place.
          </p>
        </div>
        <Button className="h-10 w-full sm:w-auto" onClick={openCreate}>
          <Plus className="size-4" aria-hidden="true" />
          New task
        </Button>
      </div>

      <SummaryCards
        summary={summaryQuery.data}
        isLoading={summaryQuery.isLoading}
        isError={summaryQuery.isError}
        onRetry={() => void summaryQuery.refetch()}
      />

      <TaskFiltersBar
        filters={filters}
        searchInput={searchInput}
        onSearchInputChange={setSearchInput}
        onFiltersChange={updateFilters}
        onClear={clearFilters}
        hasActiveFilters={hasActiveFilters}
        activeFilterCount={activeFilterCount}
      />

      <TaskList
        tasks={list?.items ?? []}
        total={list?.total ?? 0}
        page={list?.page ?? page}
        pageSize={list?.pageSize ?? PAGE_SIZE}
        totalPages={list?.totalPages ?? 1}
        isLoading={tasksQuery.isLoading}
        isError={tasksQuery.isError}
        errorMessage={tasksQuery.error instanceof Error ? tasksQuery.error.message : undefined}
        hasActiveFilters={hasActiveFilters}
        onRetry={() => void tasksQuery.refetch()}
        onCreate={openCreate}
        onClearFilters={clearFilters}
        onEdit={openEdit}
        onDelete={(task) => setDeleteTarget(task)}
        onPageChange={goToPage}
      />

      <TaskFormDialog
        open={formOpen}
        onOpenChange={(open) => {
          setFormOpen(open)
          if (!open) setEditingTask(null)
        }}
        task={editingTask}
        onSubmit={handleFormSubmit}
        isPending={createMutation.isPending || updateMutation.isPending}
      />

      <Dialog open={!!deleteTarget} onOpenChange={(open) => !open && setDeleteTarget(null)}>
        <DialogContent className="sm:max-w-[440px]">
          <DialogHeader>
            <DialogTitle>Delete task</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete{" "}
              <span className="font-medium text-foreground">{deleteTarget?.title}</span>? This action
              can&apos;t be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteTarget(null)} disabled={deleteMutation.isPending}>
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={() => deleteTarget && deleteMutation.mutate(deleteTarget.id)}
              disabled={deleteMutation.isPending}
            >
              {deleteMutation.isPending ? "Deleting..." : "Delete task"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
