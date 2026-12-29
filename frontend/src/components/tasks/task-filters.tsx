import { Search, SlidersHorizontal, X } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import type { TaskFilters } from "@/types"

interface TaskFiltersBarProps {
  filters: TaskFilters
  searchInput: string
  onSearchInputChange: (value: string) => void
  onFiltersChange: (patch: Partial<TaskFilters>) => void
  onClear: () => void
  hasActiveFilters: boolean
  activeFilterCount: number
}

const STATUS_ITEMS = [
  { value: "all", label: "All statuses" },
  { value: "todo", label: "To do" },
  { value: "in_progress", label: "In progress" },
  { value: "done", label: "Done" },
] as const

const PRIORITY_ITEMS = [
  { value: "all", label: "All priorities" },
  { value: "high", label: "High" },
  { value: "medium", label: "Medium" },
  { value: "low", label: "Low" },
] as const

const SORT_ITEMS = [
  { value: "newest", label: "Newest first" },
  { value: "due_date", label: "Due date" },
  { value: "priority", label: "Priority" },
] as const

function labelFor(items: readonly { value: string; label: string }[], value: string) {
  return items.find((i) => i.value === value)?.label ?? value
}

export function TaskFiltersBar({
  filters,
  searchInput,
  onSearchInputChange,
  onFiltersChange,
  onClear,
  hasActiveFilters,
  activeFilterCount,
}: TaskFiltersBarProps) {
  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
          <Input
            value={searchInput}
            onChange={(e) => onSearchInputChange(e.target.value)}
            placeholder="Search tasks..."
            aria-label="Search tasks"
            className="h-10 pl-9 pr-9"
          />
          {searchInput && (
            <button
              type="button"
              onClick={() => onSearchInputChange("")}
              className="absolute right-1 top-1/2 inline-flex size-8 -translate-y-1/2 items-center justify-center rounded-md text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
              aria-label="Clear search"
            >
              <X className="size-4" aria-hidden="true" />
            </button>
          )}
        </div>

        {/* Desktop filters */}
        <div className="hidden items-center gap-2 md:flex">
          <Select value={filters.status} onValueChange={(v) => v && onFiltersChange({ status: v as TaskFilters["status"] })}>
            <SelectTrigger className="h-10 w-[150px] bg-background" aria-label="Filter by status">
              <SelectValue>{labelFor(STATUS_ITEMS, filters.status)}</SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                {STATUS_ITEMS.map((item) => (
                  <SelectItem key={item.value} value={item.value}>{item.label}</SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>

          <Select value={filters.priority} onValueChange={(v) => v && onFiltersChange({ priority: v as TaskFilters["priority"] })}>
            <SelectTrigger className="h-10 w-[150px] bg-background" aria-label="Filter by priority">
              <SelectValue>{labelFor(PRIORITY_ITEMS, filters.priority)}</SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                {PRIORITY_ITEMS.map((item) => (
                  <SelectItem key={item.value} value={item.value}>{item.label}</SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>

          <Select value={filters.sort} onValueChange={(v) => v && onFiltersChange({ sort: v as TaskFilters["sort"] })}>
            <SelectTrigger className="h-10 w-[150px] bg-background" aria-label="Sort tasks">
              <SelectValue>{labelFor(SORT_ITEMS, filters.sort)}</SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                {SORT_ITEMS.map((item) => (
                  <SelectItem key={item.value} value={item.value}>{item.label}</SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>

          {hasActiveFilters && (
            <Button variant="ghost" size="sm" onClick={onClear} className="h-10 text-muted-foreground">
              <X className="size-4" aria-hidden="true" />
              Clear
            </Button>
          )}
        </div>

        {/* Mobile filters */}
        <div className="flex items-center gap-2 md:hidden">
          <Sheet>
            <SheetTrigger
              render={
                <Button variant="outline" className="h-10 flex-1 justify-between">
                  <span className="flex items-center gap-2">
                    <SlidersHorizontal className="size-4" aria-hidden="true" />
                    Filters
                  </span>
                  {activeFilterCount > 0 && (
                    <span className="inline-flex size-5 items-center justify-center rounded-full bg-primary text-[11px] font-medium text-primary-foreground">
                      {activeFilterCount}
                    </span>
                  )}
                </Button>
              }
            />
            <SheetContent side="bottom" className="max-h-[85vh] rounded-t-2xl">
              <SheetHeader className="pb-0">
                <SheetTitle>Filters</SheetTitle>
                <SheetDescription>Narrow down your task list.</SheetDescription>
              </SheetHeader>
              <div className="space-y-5 overflow-y-auto px-4 pb-2">
                <div className="space-y-2">
                  <Label>Status</Label>
                  <Select value={filters.status} onValueChange={(v) => v && onFiltersChange({ status: v as TaskFilters["status"] })}>
                    <SelectTrigger className="h-10 w-full bg-background" aria-label="Filter by status">
                      <SelectValue>{labelFor(STATUS_ITEMS, filters.status)}</SelectValue>
                    </SelectTrigger>
                    <SelectContent>
                      <SelectGroup>
                        {STATUS_ITEMS.map((item) => (
                          <SelectItem key={item.value} value={item.value}>{item.label}</SelectItem>
                        ))}
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Priority</Label>
                  <Select value={filters.priority} onValueChange={(v) => v && onFiltersChange({ priority: v as TaskFilters["priority"] })}>
                    <SelectTrigger className="h-10 w-full bg-background" aria-label="Filter by priority">
                      <SelectValue>{labelFor(PRIORITY_ITEMS, filters.priority)}</SelectValue>
                    </SelectTrigger>
                    <SelectContent>
                      <SelectGroup>
                        {PRIORITY_ITEMS.map((item) => (
                          <SelectItem key={item.value} value={item.value}>{item.label}</SelectItem>
                        ))}
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Sort by</Label>
                  <Select value={filters.sort} onValueChange={(v) => v && onFiltersChange({ sort: v as TaskFilters["sort"] })}>
                    <SelectTrigger className="h-10 w-full bg-background" aria-label="Sort tasks">
                      <SelectValue>{labelFor(SORT_ITEMS, filters.sort)}</SelectValue>
                    </SelectTrigger>
                    <SelectContent>
                      <SelectGroup>
                        {SORT_ITEMS.map((item) => (
                          <SelectItem key={item.value} value={item.value}>{item.label}</SelectItem>
                        ))}
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="flex gap-3 border-t border-border p-4">
                <Button variant="outline" className="h-10 flex-1" onClick={onClear} disabled={!hasActiveFilters}>
                  Clear filters
                </Button>
              </div>
            </SheetContent>
          </Sheet>

          {hasActiveFilters && (
            <Button variant="ghost" size="icon" className="size-10 shrink-0 text-muted-foreground" onClick={onClear} aria-label="Clear filters">
              <X className="size-4" aria-hidden="true" />
            </Button>
          )}
        </div>
      </div>
    </div>
  )
}
