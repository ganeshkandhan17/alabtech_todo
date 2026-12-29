import type {
  PaginatedTasks,
  Task,
  TaskFilters,
  TaskInput,
  TaskSummary,
} from "@/types"
import { INITIAL_TASKS } from "./mock-data"
import { isOverdue } from "./utils"

const STORAGE_KEY = "taskflow.tasks.v1"
const LATENCY_MS = 350

let tasksStore: Task[] | null = null
let nextId = 100

function delay(ms = LATENCY_MS): Promise<void> {
  return new Promise((resolve) => window.setTimeout(resolve, ms))
}

function loadTasks(): Task[] {
  if (tasksStore) return tasksStore
  if (typeof window !== "undefined") {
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
  }
  tasksStore = [...INITIAL_TASKS]
  persistTasks()
  return tasksStore
}

function persistTasks(): void {
  if (typeof window !== "undefined" && tasksStore) {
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
  // newest
  return copy.sort((a, b) => b.createdAt.localeCompare(a.createdAt))
}

export async function listTasks(params: {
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
  if (filters.status !== "all") {
    items = items.filter((t) => t.status === filters.status)
  }
  if (filters.priority !== "all") {
    items = items.filter((t) => t.priority === filters.priority)
  }

  items = sortTasks(items, filters.sort)

  const total = items.length
  const totalPages = Math.max(1, Math.ceil(total / pageSize))
  const safePage = Math.min(Math.max(1, page), totalPages)
  const start = (safePage - 1) * pageSize
  const paged = items.slice(start, start + pageSize)

  return {
    items: paged,
    total,
    page: safePage,
    pageSize,
    totalPages,
  }
}

export async function getTaskSummary(): Promise<TaskSummary> {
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

export async function createTask(input: TaskInput): Promise<Task> {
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
  const items = loadTasks()
  tasksStore = [task, ...items]
  persistTasks()
  return task
}

export async function updateTask(id: string, input: TaskInput): Promise<Task> {
  await delay()
  const items = loadTasks()
  const index = items.findIndex((t) => t.id === id)
  if (index === -1) throw new Error("Task not found")
  const existing = items[index]
  const updated: Task = {
    ...existing,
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

export async function deleteTask(id: string): Promise<void> {
  await delay()
  const items = loadTasks()
  tasksStore = items.filter((t) => t.id !== id)
  persistTasks()
}

export function resetDemoData(): void {
  tasksStore = [...INITIAL_TASKS]
  persistTasks()
}
