export type TaskStatus = "todo" | "in_progress" | "done"
export type TaskPriority = "low" | "medium" | "high"

export interface User {
  id: string
  name: string
  email: string
}

export interface Task {
  id: string
  title: string
  description: string
  status: TaskStatus
  priority: TaskPriority
  dueDate: string | null
  createdAt: string
  updatedAt: string
}

export interface TaskInput {
  title: string
  description: string
  status: TaskStatus
  priority: TaskPriority
  dueDate: string
}

export interface TaskFilters {
  search: string
  status: "all" | TaskStatus
  priority: "all" | TaskPriority
  sort: "newest" | "due_date" | "priority"
}

export interface TaskSummary {
  total: number
  todo: number
  inProgress: number
  done: number
  overdue: number
}

export interface PaginatedTasks {
  items: Task[]
  total: number
  page: number
  pageSize: number
  totalPages: number
}
