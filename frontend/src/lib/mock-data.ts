import type { Task, User } from "@/types"

export const DEMO_USER: User = {
  id: "u1",
  name: "Alex Morgan",
  email: "alex@taskflow.app",
}

export const DEMO_CREDENTIALS = {
  email: "alex@taskflow.app",
  password: "password123",
}

const today = new Date()
const isoDate = (offsetDays: number): string => {
  const d = new Date(today)
  d.setDate(d.getDate() + offsetDays)
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, "0")
  const day = String(d.getDate()).padStart(2, "0")
  return `${y}-${m}-${day}`
}

export const INITIAL_TASKS: Task[] = [
  {
    id: "t1",
    title: "Prepare Q2 product roadmap",
    description:
      "Draft the roadmap outline, align milestones with stakeholders, and confirm scope for the Q2 planning review.",
    status: "in_progress",
    priority: "high",
    dueDate: isoDate(2),
    createdAt: "2026-12-10T09:00:00Z",
    updatedAt: "2026-12-28T14:20:00Z",
  },
  {
    id: "t2",
    title: "Review onboarding feedback",
    description:
      "Summarize themes from the latest onboarding interviews and flag the top friction points.",
    status: "todo",
    priority: "medium",
    dueDate: isoDate(5),
    createdAt: "2026-12-18T11:30:00Z",
    updatedAt: "2026-12-18T11:30:00Z",
  },
  {
    id: "t3",
    title: "Update billing FAQ copy",
    description:
      "Refresh the FAQ answers to reflect the new invoicing schedule and payment methods.",
    status: "done",
    priority: "low",
    dueDate: isoDate(-3),
    createdAt: "2026-12-12T08:15:00Z",
    updatedAt: "2026-12-26T16:00:00Z",
  },
  {
    id: "t4",
    title: "Fix mobile navigation overlap",
    description:
      "Resolve the header overlap reported on small screens and verify the fix at 360px.",
    status: "in_progress",
    priority: "high",
    dueDate: isoDate(-1),
    createdAt: "2026-12-20T10:45:00Z",
    updatedAt: "2026-12-29T07:10:00Z",
  },
  {
    id: "t5",
    title: "Write release notes for v1.4",
    description:
      "Document the key improvements, fixes, and any follow-up actions for the v1.4 release.",
    status: "todo",
    priority: "medium",
    dueDate: isoDate(7),
    createdAt: "2026-12-22T13:00:00Z",
    updatedAt: "2026-12-22T13:00:00Z",
  },
  {
    id: "t6",
    title: "Confirm analytics event names",
    description:
      "Audit event naming consistency across the dashboard and publish the final tracking spec.",
    status: "todo",
    priority: "low",
    dueDate: isoDate(10),
    createdAt: "2026-12-23T09:40:00Z",
    updatedAt: "2026-12-23T09:40:00Z",
  },
  {
    id: "t7",
    title: "Design empty-state illustrations brief",
    description:
      "Prepare a short brief for the empty-state visuals with tone, content, and size guidelines.",
    status: "done",
    priority: "medium",
    dueDate: isoDate(-6),
    createdAt: "2026-12-05T15:20:00Z",
    updatedAt: "2026-12-19T12:00:00Z",
  },
  {
    id: "t8",
    title: "Audit accessibility on task form",
    description:
      "Check labels, focus order, error announcements, and keyboard behavior across the form flow.",
    status: "todo",
    priority: "high",
    dueDate: isoDate(1),
    createdAt: "2026-12-27T08:00:00Z",
    updatedAt: "2026-12-27T08:00:00Z",
  },
  {
    id: "t9",
    title: "Clean up stale feature flags",
    description:
      "Remove flags that have been fully rolled out and update the configuration documentation.",
    status: "in_progress",
    priority: "low",
    dueDate: isoDate(14),
    createdAt: "2026-12-15T10:10:00Z",
    updatedAt: "2026-12-28T09:30:00Z",
  },
  {
    id: "t10",
    title: "Prepare customer success handoff notes",
    description:
      "Compile open account notes and next steps for the customer success handoff meeting.",
    status: "done",
    priority: "high",
    dueDate: isoDate(-2),
    createdAt: "2026-12-08T07:50:00Z",
    updatedAt: "2026-12-24T17:45:00Z",
  },
  {
    id: "t11",
    title: "Polish settings page spacing",
    description:
      "Align spacing and typography on the settings page with the updated design tokens.",
    status: "todo",
    priority: "low",
    dueDate: null,
    createdAt: "2026-12-28T12:30:00Z",
    updatedAt: "2026-12-28T12:30:00Z",
  },
  {
    id: "t12",
    title: "Back up project documentation",
    description:
      "Export the latest project docs and verify the archive is complete and accessible.",
    status: "done",
    priority: "medium",
    dueDate: isoDate(-10),
    createdAt: "2026-12-01T09:00:00Z",
    updatedAt: "2026-12-14T11:00:00Z",
  },
]
