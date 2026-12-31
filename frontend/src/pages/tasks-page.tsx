import { useEffect, useState } from "react";

import {
	AlertCircle,
	Calendar,
	CheckCircle2,
	ChevronDown,
	Circle,
	ListTodo,
	Loader2,
	MoreHorizontal,
	Pencil,
	Plus,
	Search,
	SlidersHorizontal,
	Timer,
	Trash2,
	X,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
	Select,
	SelectContent,
	SelectGroup,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";
import {
	Sheet,
	SheetContent,
	SheetDescription,
	SheetHeader,
	SheetTitle,
	SheetTrigger,
} from "@/components/ui/sheet";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuSeparator,
	DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
} from "@/components/ui/table";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from "@/components/ui/dialog";
import { TaskStatusBadge } from "@/components/tasks/task-status-badge";
import { TaskPriorityBadge } from "@/components/tasks/task-priority-badge";
import {
	TaskListEmpty,
	TaskListError,
	TaskListSkeleton,
} from "@/components/tasks/task-list-states";
import { AddTaskForm } from "@/components/tasks/add-task-form";
import { EditTaskForm } from "@/components/tasks/edit-task-form";
import { INITIAL_TASKS } from "@/lib/mock-data";
import { cn, formatDate, isOverdue } from "@/lib/utils";
import type { PaginatedTasks, TaskFilters, TaskSummary } from "@/types";
import { type TaskType, defaultTask } from "@/types/task";
import axios from "@/lib/axiosInstance";

export type Dialogs = "addTask" | "editTask" | "deleteTask";
export type Buttons = "addTask" | "editTask" | "deleteTask";

const PAGE_SIZE = 8;
const LATENCY_MS = 350;

const STATUS_ITEMS = [
	{ value: "all", label: "All statuses" },
	{ value: "todo", label: "To do" },
	{ value: "in_progress", label: "In progress" },
	{ value: "done", label: "Done" },
] as const;

const PRIORITY_ITEMS = [
	{ value: "all", label: "All priorities" },
	{ value: "high", label: "High" },
	{ value: "medium", label: "Medium" },
	{ value: "low", label: "Low" },
] as const;

const SORT_ITEMS = [
	{ value: "newest", label: "Newest first" },
	{ value: "due_date", label: "Due date" },
	{ value: "priority", label: "Priority" },
] as const;

function labelFor(
	items: readonly { value: string; label: string }[],
	value: string,
) {
	return items.find((i) => i.value === value)?.label ?? value;
}

type PaginatedTaskTypes = Omit<PaginatedTasks, "items"> & { items: TaskType[] };

let tasksStore: TaskType[] | null = null;

function delay(ms = LATENCY_MS): Promise<void> {
	return new Promise((resolve) => window.setTimeout(resolve, ms));
}

function loadTasks(): TaskType[] {
	if (!tasksStore) {
		tasksStore = INITIAL_TASKS.map((task) => ({
			...task,
			dueDate: task.dueDate ?? "",
		}));
	}
	return tasksStore;
}

async function listTasks(params: {
	page: number;
	pageSize: number;
}): Promise<PaginatedTaskTypes> {
	await delay();
	const { page, pageSize } = params;
	const items = loadTasks();

	const total = items.length;
	const totalPages = Math.max(1, Math.ceil(total / pageSize));
	const safePage = Math.min(Math.max(1, page), totalPages);
	const start = (safePage - 1) * pageSize;
	return {
		items: items.slice(start, start + pageSize),
		total,
		page: safePage,
		pageSize,
		totalPages,
	};
}

async function getTaskSummary(): Promise<TaskSummary> {
	await delay(250);
	const items = loadTasks();
	return {
		total: items.length,
		todo: items.filter((t) => t.status === "todo").length,
		inProgress: items.filter((t) => t.status === "in_progress").length,
		done: items.filter((t) => t.status === "done").length,
		overdue: items.filter((t) => isOverdue(t.dueDate, t.status)).length,
	};
}

async function updateTask(id: string, input: TaskType): Promise<TaskType> {
	await delay();
	const items = loadTasks();
	const index = items.findIndex((t) => t.id === id);
	if (index === -1) throw new Error("Task not found");
	const updated: TaskType = {
		...items[index],
		title: input.title.trim(),
		description: input.description.trim(),
		status: input.status,
		priority: input.priority,
		dueDate: input.dueDate,
		updatedAt: new Date().toISOString(),
	};
	const next = [...items];
	next[index] = updated;
	tasksStore = next;
	return updated;
}

async function deleteTask(id: string): Promise<void> {
	await delay();
	tasksStore = loadTasks().filter((t) => t.id !== id);
}

export function TasksPage() {
	const [page, setPage] = useState(1);
	const [filters, setFilters] = useState<TaskFilters>({
		search: "",
		status: "all",
		priority: "all",
		sort: "newest",
	});
	const [searchInput, setSearchInput] = useState("");

	useEffect(() => {
		const handle = window.setTimeout(() => {
			setFilters((prev) => ({ ...prev, search: searchInput }));
		}, 300);
		return () => window.clearTimeout(handle);
	}, [searchInput]);

	const updateFilters = (patch: Partial<TaskFilters>) => {
		setFilters((prev) => ({ ...prev, ...patch }));
	};

	const clearFilters = () => {
		setSearchInput("");
		setFilters({ search: "", status: "all", priority: "all", sort: "newest" });
	};

	const hasActiveFilters =
		filters.search.trim().length > 0 ||
		filters.status !== "all" ||
		filters.priority !== "all" ||
		filters.sort !== "newest";

	const activeFilterCount =
		(filters.status !== "all" ? 1 : 0) +
		(filters.priority !== "all" ? 1 : 0) +
		(filters.sort !== "newest" ? 1 : 0);

	const [dialogOpen, setDialogOpen] = useState<Record<Dialogs, boolean>>({
		addTask: false,
		editTask: false,
		deleteTask: false,
	});
	const [buttonDisabled, setButtonDisabled] = useState<
		Record<Buttons, boolean>
	>({ addTask: false, editTask: false, deleteTask: false });
	const [addTaskForm, setAddTaskForm] = useState<TaskType>(defaultTask);
	const [editingTask, setEditingTask] = useState<TaskType>(defaultTask);
	const [selectedEditingTask, setSelectedEditingTask] =
		useState<TaskType>(defaultTask);
	const [selectedDeleteTask, setSelectedDeleteTask] =
		useState<TaskType>(defaultTask);
	const [tasks, setTasks] = useState<TaskType[]>([]);
	const [list, setList] = useState<PaginatedTaskTypes | null>(null);
	const [listLoading, setListLoading] = useState(true);
	const [listError, setListError] = useState<string | null>(null);
	const [summary, setSummary] = useState<TaskSummary>();
	const [summaryLoading, setSummaryLoading] = useState(true);
	const [summaryError, setSummaryError] = useState(false);
	const [reload, setReload] = useState(0);
	const [isLoadingMore, setIsLoadingMore] = useState(false);

	const refreshAll = () => {
		setPage(1);
		setReload((count) => count + 1);
	};

	useEffect(() => {
		let active = true;
		setListError(null);
		if (page === 1) {
			setListLoading(true);
		} else {
			setIsLoadingMore(true);
		}
		listTasks({ page, pageSize: PAGE_SIZE })
			.then((data) => {
				if (!active) return;
				if (page > 1) {
					setList((prev) =>
						prev
							? {
									...data,
									items: [...prev.items, ...data.items],
								}
							: data,
					);
				} else {
					setList(data);
				}
			})
			.catch((err: unknown) => {
				if (!active) return;
				if (page > 1) {
					toast.error("Could not load more tasks.", {
						description: "Please try again.",
					});
				} else {
					setListError(
						err instanceof Error ? err.message : "Unable to load tasks.",
					);
				}
			})
			.finally(() => {
				if (active) {
					setListLoading(false);
					setIsLoadingMore(false);
				}
			});
		return () => {
			active = false;
		};
	}, [page, reload]);

	useEffect(() => {
		let active = true;
		setSummaryLoading(true);
		setSummaryError(false);
		getTaskSummary()
			.then((data) => {
				if (active) setSummary(data);
			})
			.catch(() => {
				if (active) setSummaryError(true);
			})
			.finally(() => {
				if (active) setSummaryLoading(false);
			});
		return () => {
			active = false;
		};
	}, [reload]);

	function createTask() {
		changeButtonDisabled("addTask", true);
		let { title, description, status, priority, dueDate } = addTaskForm;

		// backend call to create task
		axios
			.post("/api/task", { title, description, status, priority, dueDate })
			.then((response) => {
				let { status: responseStatus, data } = response;
				if (responseStatus == 201) {
					let { taskId = "" } = data;

					let newTask: TaskType = {
						id: taskId,
						title,
						description,
						status,
						priority,
						dueDate,
						createdAt: new Date().toISOString(),
						updatedAt: new Date().toISOString(),
					};
					setTasks((prevTasks) => [...prevTasks, newTask]);
					toast.success("Task created", {
						description: "Your task has been created.",
					});
					changeDialogOpen("addTask", false);
					setAddTaskForm(defaultTask);
					refreshAll();
				} else if (responseStatus == 400) {
					toast.error("Could not create task", {
						description: "Please check your input and try again.",
					});
				} else {
					toast.error("Could not create task", {
						description: "Please check your input and try again.",
					});
				}
			})
			.catch(() => {
				toast.error("Could not create task", {
					description: "Please try again.",
				});
			})
			.finally(() => changeButtonDisabled("addTask", false));
	}

	function changeDialogOpen(dialog: Dialogs, state: boolean) {
		setDialogOpen((prevState) => ({ ...prevState, [dialog]: state }));
	}

	function changeButtonDisabled(button: Buttons, state: boolean) {
		setButtonDisabled((prevState) => ({ ...prevState, [button]: state }));
	}

	function handleEditClick(task: TaskType) {
		setEditingTask(task);
		setSelectedEditingTask(task);
		changeDialogOpen("editTask", true);
	}

	function handleDeleteClick(task: TaskType) {
		setSelectedDeleteTask(task);
		changeDialogOpen("deleteTask", true);
	}

	function editTask() {
		if (!editingTask.id || !selectedEditingTask.id) return;
		changeButtonDisabled("editTask", true);
		updateTask(selectedEditingTask.id, addTaskForm)
			.then(() => {
				changeDialogOpen("editTask", false);
				setEditingTask(defaultTask);
				setSelectedEditingTask(defaultTask);
				refreshAll();
				toast.success("Task updated", {
					description: "Your changes have been saved.",
				});
			})
			.catch(() => {
				toast.error("Could not update task", {
					description: "Please try again.",
				});
			})
			.finally(() => changeButtonDisabled("editTask", false));
	}

	function deleteSelectedTask() {
		if (!selectedDeleteTask.id) return;
		changeButtonDisabled("deleteTask", true);
		deleteTask(selectedDeleteTask.id)
			.then(() => {
				changeDialogOpen("deleteTask", false);
				setSelectedDeleteTask(defaultTask);
				setTasks((prevTasks) => prevTasks.filter((t) => t.id !== selectedDeleteTask.id));
				refreshAll();
				toast.success("Task deleted", {
					description: "The task has been removed.",
				});
			})
			.catch(() => {
				toast.error("Could not delete task", {
					description: "Please try again.",
				});
			})
			.finally(() => changeButtonDisabled("deleteTask", false));
	}

	const total = list?.total ?? 0;
	const hasMore = (list?.page ?? page) < (list?.totalPages ?? 1);

	const summaryItems = [
		{
			label: "Total tasks",
			value: summary?.total ?? 0,
			icon: ListTodo,
			iconClass: "text-primary bg-primary/10",
		},
		{
			label: "To do",
			value: summary?.todo ?? 0,
			icon: Circle,
			iconClass:
				"text-slate-600 bg-slate-100 dark:text-slate-300 dark:bg-slate-800",
		},
		{
			label: "In progress",
			value: summary?.inProgress ?? 0,
			icon: Timer,
			iconClass:
				"text-amber-700 bg-amber-100 dark:text-amber-300 dark:bg-amber-950/50",
		},
		{
			label: "Done",
			value: summary?.done ?? 0,
			icon: CheckCircle2,
			iconClass:
				"text-emerald-700 bg-emerald-100 dark:text-emerald-300 dark:bg-emerald-950/50",
		},
	];

	return (
		<div className='space-y-6'>
			<div className='flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between'>
				<div>
					<p className='text-sm font-medium text-primary'>Workspace</p>
					<h1 className='mt-1 font-heading text-2xl font-semibold tracking-tight text-foreground'>
						Tasks
					</h1>
					<p className='mt-1.5 text-sm text-muted-foreground'>
						Plan, track, and finish your work in one place.
					</p>
				</div>
				<Button
					className='h-10 w-full sm:w-auto'
					onClick={() => changeDialogOpen("addTask", true)}
				>
					<Plus className='size-4' aria-hidden='true' />
					New task
				</Button>
			</div>

			{/* Summary cards */}
			{summaryError ? (
				<div className='rounded-xl border border-destructive/20 bg-destructive/5 p-4'>
					<div className='flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between'>
						<div className='flex items-start gap-3'>
							<AlertCircle
								className='mt-0.5 size-4 text-destructive'
								aria-hidden='true'
							/>
							<div>
								<p className='text-sm font-medium text-foreground'>
									Couldn't load summary
								</p>
								<p className='text-sm text-muted-foreground'>
									The task list is still available below.
								</p>
							</div>
						</div>
						<Button
							variant='outline'
							size='sm'
							onClick={refreshAll}
							className='w-fit'
						>
							Retry
						</Button>
					</div>
				</div>
			) : (
				<div
					className='grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4'
					role='region'
					aria-label='Task summary'
				>
					{summaryItems.map((item) => (
						<Card key={item.label} className='border-border/80 shadow-none'>
							<CardContent className='p-4 sm:p-5'>
								{summaryLoading ? (
									<div className='space-y-3'>
										<div className='flex items-center justify-between gap-3'>
											<Skeleton className='h-4 w-20' />
											<Skeleton className='size-8 rounded-lg' />
										</div>
										<Skeleton className='h-8 w-12' />
									</div>
								) : (
									<div className='flex items-start justify-between gap-3'>
										<div className='min-w-0'>
											<p className='text-sm text-muted-foreground'>
												{item.label}
											</p>
											<p className='mt-2 font-heading text-2xl font-semibold tracking-tight text-foreground'>
												{item.value}
											</p>
										</div>
										<div
											className={`flex size-9 shrink-0 items-center justify-center rounded-lg ${item.iconClass}`}
										>
											<item.icon className='size-4' aria-hidden='true' />
										</div>
									</div>
								)}
							</CardContent>
						</Card>
					))}
					{!summaryLoading && summary && summary.overdue > 0 && (
						<p className='col-span-2 text-xs text-muted-foreground lg:col-span-4'>
							<span className='font-medium text-amber-700 dark:text-amber-300'>
								{summary.overdue} overdue
							</span>{" "}
							task{summary.overdue === 1 ? "" : "s"} need attention.
						</p>
					)}
				</div>
			)}

			{/* Filters bar */}
			<div className='flex flex-col gap-3'>
				<div className='flex flex-col gap-3 sm:flex-row sm:items-center'>
					<div className='relative flex-1'>
						<Search
							className='pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground'
							aria-hidden='true'
						/>
						<Input
							value={searchInput}
							onChange={(e) => setSearchInput(e.target.value)}
							placeholder='Search tasks...'
							aria-label='Search tasks'
							className='h-10 pl-9 pr-9'
						/>
						{searchInput && (
							<button
								type='button'
								onClick={() => setSearchInput("")}
								className='absolute right-1 top-1/2 inline-flex size-8 -translate-y-1/2 items-center justify-center rounded-md text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50'
								aria-label='Clear search'
							>
								<X className='size-4' aria-hidden='true' />
							</button>
						)}
					</div>

					{/* Desktop filters */}
					<div className='hidden items-center gap-2 md:flex'>
						<Select
							value={filters.status}
							onValueChange={(v) =>
								v && updateFilters({ status: v as TaskFilters["status"] })
							}
						>
							<SelectTrigger
								className='h-10 w-[150px] bg-background'
								aria-label='Filter by status'
							>
								<SelectValue>
									{labelFor(STATUS_ITEMS, filters.status)}
								</SelectValue>
							</SelectTrigger>
							<SelectContent>
								<SelectGroup>
									{STATUS_ITEMS.map((item) => (
										<SelectItem key={item.value} value={item.value}>
											{item.label}
										</SelectItem>
									))}
								</SelectGroup>
							</SelectContent>
						</Select>

						<Select
							value={filters.priority}
							onValueChange={(v) =>
								v && updateFilters({ priority: v as TaskFilters["priority"] })
							}
						>
							<SelectTrigger
								className='h-10 w-[150px] bg-background'
								aria-label='Filter by priority'
							>
								<SelectValue>
									{labelFor(PRIORITY_ITEMS, filters.priority)}
								</SelectValue>
							</SelectTrigger>
							<SelectContent>
								<SelectGroup>
									{PRIORITY_ITEMS.map((item) => (
										<SelectItem key={item.value} value={item.value}>
											{item.label}
										</SelectItem>
									))}
								</SelectGroup>
							</SelectContent>
						</Select>

						<Select
							value={filters.sort}
							onValueChange={(v) =>
								v && updateFilters({ sort: v as TaskFilters["sort"] })
							}
						>
							<SelectTrigger
								className='h-10 w-[150px] bg-background'
								aria-label='Sort tasks'
							>
								<SelectValue>{labelFor(SORT_ITEMS, filters.sort)}</SelectValue>
							</SelectTrigger>
							<SelectContent>
								<SelectGroup>
									{SORT_ITEMS.map((item) => (
										<SelectItem key={item.value} value={item.value}>
											{item.label}
										</SelectItem>
									))}
								</SelectGroup>
							</SelectContent>
						</Select>

						{hasActiveFilters && (
							<Button
								variant='ghost'
								size='sm'
								onClick={clearFilters}
								className='h-10 text-muted-foreground'
							>
								<X className='size-4' aria-hidden='true' />
								Clear
							</Button>
						)}
					</div>

					{/* Mobile filters */}
					<div className='flex items-center gap-2 md:hidden'>
						<Sheet>
							<SheetTrigger
								render={
									<Button
										variant='outline'
										className='h-10 flex-1 justify-between'
									>
										<span className='flex items-center gap-2'>
											<SlidersHorizontal
												className='size-4'
												aria-hidden='true'
											/>
											Filters
										</span>
										{activeFilterCount > 0 && (
											<span className='inline-flex size-5 items-center justify-center rounded-full bg-primary text-[11px] font-medium text-primary-foreground'>
												{activeFilterCount}
											</span>
										)}
									</Button>
								}
							/>
							<SheetContent
								side='bottom'
								className='max-h-[85vh] rounded-t-2xl'
							>
								<SheetHeader className='pb-0'>
									<SheetTitle>Filters</SheetTitle>
									<SheetDescription>
										Narrow down your task list.
									</SheetDescription>
								</SheetHeader>
								<div className='space-y-5 overflow-y-auto px-4 pb-2'>
									<div className='space-y-2'>
										<Label>Status</Label>
										<Select
											value={filters.status}
											onValueChange={(v) =>
												v &&
												updateFilters({ status: v as TaskFilters["status"] })
											}
										>
											<SelectTrigger
												className='h-10 w-full bg-background'
												aria-label='Filter by status'
											>
												<SelectValue>
													{labelFor(STATUS_ITEMS, filters.status)}
												</SelectValue>
											</SelectTrigger>
											<SelectContent>
												<SelectGroup>
													{STATUS_ITEMS.map((item) => (
														<SelectItem key={item.value} value={item.value}>
															{item.label}
														</SelectItem>
													))}
												</SelectGroup>
											</SelectContent>
										</Select>
									</div>
									<div className='space-y-2'>
										<Label>Priority</Label>
										<Select
											value={filters.priority}
											onValueChange={(v) =>
												v &&
												updateFilters({
													priority: v as TaskFilters["priority"],
												})
											}
										>
											<SelectTrigger
												className='h-10 w-full bg-background'
												aria-label='Filter by priority'
											>
												<SelectValue>
													{labelFor(PRIORITY_ITEMS, filters.priority)}
												</SelectValue>
											</SelectTrigger>
											<SelectContent>
												<SelectGroup>
													{PRIORITY_ITEMS.map((item) => (
														<SelectItem key={item.value} value={item.value}>
															{item.label}
														</SelectItem>
													))}
												</SelectGroup>
											</SelectContent>
										</Select>
									</div>
									<div className='space-y-2'>
										<Label>Sort by</Label>
										<Select
											value={filters.sort}
											onValueChange={(v) =>
												v && updateFilters({ sort: v as TaskFilters["sort"] })
											}
										>
											<SelectTrigger
												className='h-10 w-full bg-background'
												aria-label='Sort tasks'
											>
												<SelectValue>
													{labelFor(SORT_ITEMS, filters.sort)}
												</SelectValue>
											</SelectTrigger>
											<SelectContent>
												<SelectGroup>
													{SORT_ITEMS.map((item) => (
														<SelectItem key={item.value} value={item.value}>
															{item.label}
														</SelectItem>
													))}
												</SelectGroup>
											</SelectContent>
										</Select>
									</div>
								</div>
								<div className='flex gap-3 border-t border-border p-4'>
									<Button
										variant='outline'
										className='h-10 flex-1'
										onClick={clearFilters}
										disabled={!hasActiveFilters}
									>
										Clear filters
									</Button>
								</div>
							</SheetContent>
						</Sheet>

						{hasActiveFilters && (
							<Button
								variant='ghost'
								size='icon'
								className='size-10 shrink-0 text-muted-foreground'
								onClick={clearFilters}
								aria-label='Clear filters'
							>
								<X className='size-4' aria-hidden='true' />
							</Button>
						)}
					</div>
				</div>
			</div>

			{/* Task list */}
			<Card className='overflow-hidden border-border/80 py-0 shadow-none'>
				<div className='border-b border-border px-4 py-4 sm:px-5'>
					<div className='flex items-center justify-between gap-3'>
						<div>
							<h2 className='font-heading text-base font-semibold text-foreground'>
								Tasks
							</h2>
							<p className='mt-0.5 text-sm text-muted-foreground'>
								{listLoading
									? "Loading tasks..."
									: `${total} task${total === 1 ? "" : "s"}`}
							</p>
						</div>
					</div>
				</div>

				{listLoading ? (
					<TaskListSkeleton />
				) : listError ? (
					<TaskListError
						message={listError ?? undefined}
						onRetry={refreshAll}
					/>
				) : tasks.length === 0 ? (
					<TaskListEmpty
						type={hasActiveFilters ? "no-results" : "no-tasks"}
						onCreate={() => changeDialogOpen("addTask", true)}
						onClearFilters={clearFilters}
					/>
				) : (
					<>
						{/* Desktop table */}
						<div className='hidden md:block'>
							<Table>
								<TableHeader>
									<TableRow className='hover:bg-transparent'>
										<TableHead className='w-[42%] pl-5'>Task</TableHead>
										<TableHead>Status</TableHead>
										<TableHead>Priority</TableHead>
										<TableHead>Due date</TableHead>
										<TableHead className='w-[56px] pr-5'>
											<span className='sr-only'>Actions</span>
										</TableHead>
									</TableRow>
								</TableHeader>
								<TableBody>
									{tasks.map((task) => {
										const overdue = isOverdue(task.dueDate, task.status);
										return (
											<TableRow key={task.id} className='group'>
												<TableCell className='pl-5'>
													<div className='min-w-0 max-w-[420px]'>
														<p className='truncate font-medium text-foreground'>
															{task.title}
														</p>
														{task.description && (
															<p className='mt-0.5 truncate text-sm text-muted-foreground'>
																{task.description}
															</p>
														)}
													</div>
												</TableCell>
												<TableCell>
													<TaskStatusBadge status={task.status} />
												</TableCell>
												<TableCell>
													<TaskPriorityBadge priority={task.priority} />
												</TableCell>
												<TableCell>
													<span
														className={cn(
															"text-sm",
															overdue
																? "font-medium text-amber-700 dark:text-amber-300"
																: "text-muted-foreground",
														)}
													>
														{formatDate(task.dueDate)}
														{overdue && (
															<span className='ml-1.5 text-xs font-normal'>
																(Overdue)
															</span>
														)}
													</span>
												</TableCell>
												<TableCell className='pr-5 text-right'>
													<DropdownMenu>
														<DropdownMenuTrigger
															render={
																<Button
																	variant='ghost'
																	size='icon'
																	className='size-8 text-muted-foreground hover:text-foreground'
																	aria-label={`Actions for ${task.title}`}
																>
																	<MoreHorizontal
																		className='size-4'
																		aria-hidden='true'
																	/>
																</Button>
															}
														/>
														<DropdownMenuContent align='end' className='w-40'>
															<DropdownMenuItem
																onClick={() => handleEditClick(task)}
															>
																<Pencil className='size-4' aria-hidden='true' />
																Edit
															</DropdownMenuItem>
															<DropdownMenuSeparator />
															<DropdownMenuItem
																variant='destructive'
																onClick={() => handleDeleteClick(task)}
															>
																<Trash2 className='size-4' aria-hidden='true' />
																Delete
															</DropdownMenuItem>
														</DropdownMenuContent>
													</DropdownMenu>
												</TableCell>
											</TableRow>
										);
									})}
								</TableBody>
							</Table>
						</div>

						{/* Mobile cards */}
						<div className='space-y-3 p-4 md:hidden'>
							{tasks.map((task) => {
								const overdue = isOverdue(task.dueDate, task.status);
								return (
									<div
										key={task.id}
										className='rounded-xl border border-border bg-card p-4'
									>
										<div className='flex items-start justify-between gap-3'>
											<div className='min-w-0 flex-1'>
												<p className='truncate font-medium text-foreground'>
													{task.title}
												</p>
												{task.description && (
													<p className='mt-1 line-clamp-2 text-sm leading-5 text-muted-foreground'>
														{task.description}
													</p>
												)}
											</div>
											<div className='-mr-1 -mt-1 shrink-0'>
												<DropdownMenu>
													<DropdownMenuTrigger
														render={
															<Button
																variant='ghost'
																size='icon'
																className='size-8 text-muted-foreground hover:text-foreground'
																aria-label={`Actions for ${task.title}`}
															>
																<MoreHorizontal
																	className='size-4'
																	aria-hidden='true'
																/>
															</Button>
														}
													/>
													<DropdownMenuContent align='end' className='w-40'>
														<DropdownMenuItem
															onClick={() => handleEditClick(task)}
														>
															<Pencil className='size-4' aria-hidden='true' />
															Edit
														</DropdownMenuItem>
														<DropdownMenuSeparator />
														<DropdownMenuItem
															variant='destructive'
															onClick={() => handleDeleteClick(task)}
														>
															<Trash2 className='size-4' aria-hidden='true' />
															Delete
														</DropdownMenuItem>
													</DropdownMenuContent>
												</DropdownMenu>
											</div>
										</div>
										<div className='mt-3 flex flex-wrap items-center gap-2'>
											<TaskStatusBadge status={task.status} />
											<TaskPriorityBadge priority={task.priority} />
										</div>
										<div className='mt-3 flex items-center gap-1.5 text-xs text-muted-foreground'>
											<Calendar className='size-3.5' aria-hidden='true' />
											<span
												className={cn(
													overdue &&
														"font-medium text-amber-700 dark:text-amber-300",
												)}
											>
												{task.dueDate
													? `Due ${formatDate(task.dueDate)}`
													: "No due date"}
												{overdue && " · Overdue"}
											</span>
										</div>
									</div>
								);
							})}
						</div>

						{hasMore && (
							<div className='flex justify-center border-t border-border px-4 py-4 sm:px-5'>
								<Button
									variant='outline'
									size='sm'
									className='h-9 gap-1.5'
									onClick={() => setPage((p) => p + 1)}
									disabled={isLoadingMore}
								>
									{isLoadingMore ? (
										<>
											<Loader2
												className='size-4 animate-spin'
												aria-hidden='true'
											/>
											Loading...
										</>
									) : (
										<>
											Load more
											<ChevronDown className='size-4' aria-hidden='true' />
										</>
									)}
								</Button>
							</div>
						)}
					</>
				)}
			</Card>

			<AddTaskForm
				dialogOpen={dialogOpen}
				changeDialogOpen={changeDialogOpen}
				onSubmit={createTask}
				buttonDisabled={buttonDisabled}
				form={addTaskForm}
				setForm={setAddTaskForm}
			/>

			<EditTaskForm
				dialogOpen={dialogOpen}
				changeDialogOpen={changeDialogOpen}
				onSubmit={editTask}
				buttonDisabled={buttonDisabled}
				form={addTaskForm}
				setForm={setAddTaskForm}
			/>

			<Dialog
				open={dialogOpen.deleteTask}
				onOpenChange={(open) => {
					changeDialogOpen("deleteTask", open);
					if (!open) setSelectedDeleteTask(defaultTask);
				}}
			>
				<DialogContent className='sm:max-w-[440px]'>
					<DialogHeader>
						<DialogTitle>Delete task</DialogTitle>
						<DialogDescription>
							Are you sure you want to delete{" "}
							<span className='font-medium text-foreground'>
								{selectedDeleteTask?.title}
							</span>
							? This action can't be undone.
						</DialogDescription>
					</DialogHeader>
					<DialogFooter>
						<Button
							variant='outline'
							onClick={() => changeDialogOpen("deleteTask", false)}
							disabled={buttonDisabled.deleteTask}
						>
							Cancel
						</Button>
						<Button
							variant='destructive'
							onClick={deleteSelectedTask}
							disabled={buttonDisabled.deleteTask}
						>
							{buttonDisabled.deleteTask ? "Deleting..." : "Delete task"}
						</Button>
					</DialogFooter>
				</DialogContent>
			</Dialog>
		</div>
	);
}
