import { useEffect, useState } from "react"
import { useForm, useWatch } from "react-hook-form"
import { z } from "zod"
import { zodResolver } from "@hookform/resolvers/zod"
import { Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import type { Task, TaskInput } from "@/types"

const schema = z.object({
  title: z.string().trim().min(1, "Title is required.").max(120, "Title must be 120 characters or less."),
  description: z.string().trim().max(500, "Description must be 500 characters or less."),
  status: z.enum(["todo", "in_progress", "done"]),
  priority: z.enum(["low", "medium", "high"]),
  dueDate: z.string(),
})

type FormValues = z.infer<typeof schema>

interface TaskFormDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  task?: Task | null
  onSubmit: (values: TaskInput) => Promise<void>
  isPending: boolean
}

function useIsMobile() {
  const [isMobile, setIsMobile] = useState(() => typeof window !== "undefined" && window.matchMedia("(max-width: 767px)").matches)
  useEffect(() => {
    const mql = window.matchMedia("(max-width: 767px)")
    const onChange = (e: MediaQueryListEvent) => setIsMobile(e.matches)
    mql.addEventListener("change", onChange)
    return () => mql.removeEventListener("change", onChange)
  }, [])
  return isMobile
}

const STATUS_OPTIONS = [
  { value: "todo", label: "To do" },
  { value: "in_progress", label: "In progress" },
  { value: "done", label: "Done" },
] as const

const PRIORITY_OPTIONS = [
  { value: "low", label: "Low" },
  { value: "medium", label: "Medium" },
  { value: "high", label: "High" },
] as const

function labelFor(options: readonly { value: string; label: string }[], value: string) {
  return options.find((o) => o.value === value)?.label ?? value
}

export function TaskFormDialog({ open, onOpenChange, task, onSubmit, isPending }: TaskFormDialogProps) {
  const isMobile = useIsMobile()
  const isEdit = !!task

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      title: "",
      description: "",
      status: "todo",
      priority: "medium",
      dueDate: "",
    },
  })

  const { register, handleSubmit, control, reset, formState: { errors, isDirty } } = form
  const status = useWatch({ control, name: "status" })
  const priority = useWatch({ control, name: "priority" })

  useEffect(() => {
    if (open) {
      reset({
        title: task?.title ?? "",
        description: task?.description ?? "",
        status: task?.status ?? "todo",
        priority: task?.priority ?? "medium",
        dueDate: task?.dueDate ?? "",
      })
    }
  }, [open, task, reset])

  const requestClose = () => {
    if (isPending) return
    if (isDirty && !window.confirm("Discard unsaved changes?")) return
    onOpenChange(false)
  }

  const handleOpenChange = (next: boolean) => {
    if (!next) {
      requestClose()
      return
    }
    onOpenChange(true)
  }

  const submit = handleSubmit(async (values) => {
    await onSubmit(values)
  })

  const formBody = (
    <form id="task-form" onSubmit={submit} className="space-y-5">
      <div className="space-y-2">
        <Label htmlFor="task-title">
          Title <span className="text-destructive">*</span>
        </Label>
        <Input
          id="task-title"
          placeholder="What needs to be done?"
          aria-invalid={!!errors.title}
          aria-describedby={errors.title ? "task-title-error" : undefined}
          className="h-10"
          {...register("title")}
        />
        {errors.title && <p id="task-title-error" className="text-xs text-destructive" role="alert">{errors.title.message}</p>}
      </div>

      <div className="space-y-2">
        <Label htmlFor="task-description">Description</Label>
        <Textarea
          id="task-description"
          placeholder="Add a few details (optional)"
          rows={4}
          aria-invalid={!!errors.description}
          aria-describedby={errors.description ? "task-description-error" : undefined}
          className="resize-y"
          {...register("description")}
        />
        {errors.description && <p id="task-description-error" className="text-xs text-destructive" role="alert">{errors.description.message}</p>}
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="task-status">Status</Label>
          <Select value={status} onValueChange={(v) => v && form.setValue("status", v as FormValues["status"], { shouldDirty: true, shouldValidate: true })}>
            <SelectTrigger id="task-status" className="h-10 w-full bg-background" aria-label="Task status">
              <SelectValue>{labelFor(STATUS_OPTIONS, status)}</SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                {STATUS_OPTIONS.map((opt) => (
                  <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="task-priority">Priority</Label>
          <Select value={priority} onValueChange={(v) => v && form.setValue("priority", v as FormValues["priority"], { shouldDirty: true, shouldValidate: true })}>
            <SelectTrigger id="task-priority" className="h-10 w-full bg-background" aria-label="Task priority">
              <SelectValue>{labelFor(PRIORITY_OPTIONS, priority)}</SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                {PRIORITY_OPTIONS.map((opt) => (
                  <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="task-due-date">Due date</Label>
        <Input
          id="task-due-date"
          type="date"
          className="h-10"
          aria-invalid={!!errors.dueDate}
          aria-describedby={errors.dueDate ? "task-due-date-error" : undefined}
          {...register("dueDate")}
        />
        {errors.dueDate && <p id="task-due-date-error" className="text-xs text-destructive" role="alert">{errors.dueDate.message}</p>}
      </div>
    </form>
  )

  const footer = (
    <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
      <Button type="button" variant="outline" className="h-10" onClick={requestClose} disabled={isPending}>
        Cancel
      </Button>
      <Button type="submit" form="task-form" className="h-10" disabled={isPending}>
        {isPending ? (
          <>
            <Loader2 className="size-4 animate-spin" aria-hidden="true" />
            {isEdit ? "Saving..." : "Creating..."}
          </>
        ) : isEdit ? "Save changes" : "Create task"}
      </Button>
    </div>
  )

  if (isMobile) {
    return (
      <Sheet open={open} onOpenChange={handleOpenChange}>
        <SheetContent side="bottom" showCloseButton={false} className="h-[100dvh] max-h-[100dvh] rounded-none p-0">
          <div className="flex h-full flex-col">
            <SheetHeader className="border-b border-border px-4 py-4 text-left">
              <SheetTitle>{isEdit ? "Edit task" : "New task"}</SheetTitle>
              <SheetDescription>
                {isEdit ? "Update the details for this task." : "Add a new task to your list."}
              </SheetDescription>
            </SheetHeader>
            <div className="flex-1 overflow-y-auto px-4 py-5">{formBody}</div>
            <div className="border-t border-border bg-background p-4 pb-[calc(1rem+env(safe-area-inset-bottom))]">
              {footer}
            </div>
          </div>
        </SheetContent>
      </Sheet>
    )
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-[560px]">
        <DialogHeader>
          <DialogTitle>{isEdit ? "Edit task" : "New task"}</DialogTitle>
          <DialogDescription>
            {isEdit ? "Update the details for this task." : "Add a new task to your list."}
          </DialogDescription>
        </DialogHeader>
        {formBody}
        <DialogFooter>{footer}</DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
