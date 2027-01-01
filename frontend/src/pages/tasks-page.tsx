import { useEffect, useState, useRef } from "react";
import {
	Calendar,
	CheckCircle2,
	ChevronDown,
	Circle,
	Clock,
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
	TaskListSkeleton,
} from "@/components/tasks/task-list-states";
import { AddTaskForm } from "@/components/tasks/add-task-form";
import { EditTaskForm } from "@/components/tasks/edit-task-form";

import { cn } from "cn";
import formatCreatedAt from "@/utils/functions/timestamp/formatCreatedAt";
import formatDate from "@/utils/functions/timestamp/formatDate";
import isOverdue from "@/utils/functions/timestamp/isOverdue";
import { useDebounce } from "@/hooks/debouncer";
import { type StatsType, type TaskType, defaultTask } from "@/types/task";
import formatTask from "@/utils/functions/tasks/formatTask";
import formatStats from "@/utils/functions/tasks/formatStats";
import axios from "@/lib/axiosInstance";

export type Dialogs = "addTask" | "editTask" | "deleteTask";
export type Buttons = "addTask" | "editTask" | "deleteTask" | "loadMore";
export type Loadings = "tasks" | "stats";

const LIMIT = Number(import.meta.env.VITE_LIMIT);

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

export function TasksPage() {
	const [searchInput, setSearchInput] = useState("");
	const [searchFilter, setSearchFilter] = useDebounce(searchInput, 300);
	const [statusFilter, setStatusFilter] = useState("all");
	const [priorityFilter, setPriorityFilter] = useState("all");
	const [sortBy, setSortBy] = useState("newest");
	const [dialogOpen, setDialogOpen] = useState<Record<Dialogs, boolean>>({
		addTask: false,
		editTask: false,
		deleteTask: false,
	});
	const [loading, setLoading] = useState<Record<Loadings, boolean>>({
		tasks: true,
		stats: true,
	});
	const [buttonDisabled, setButtonDisabled] = useState<
		Record<Buttons, boolean>
	>({ addTask: false, editTask: false, deleteTask: false, loadMore: false });
	const [addTaskForm, setAddTaskForm] = useState<TaskType>(defaultTask);
	const [editingTask, setEditingTask] = useState<TaskType>(defaultTask);
	const [selectedEditingTask, setSelectedEditingTask] =
		useState<TaskType>(defaultTask);
	const [selectedDeleteTask, setSelectedDeleteTask] =
		useState<TaskType>(defaultTask);
	const [tasks, setTasks] = useState<TaskType[]>([]);
	const [stats, setStats] = useState<StatsType>();
	const [offset, setOffset] = useState(0);
	const [listEnd, setListEnd] = useState(false);
	const initialFetch = useRef<boolean>(true);

	useEffect(() => {
		if (initialFetch.current) return;
		filterChangeReset();
		fetchTasks({ resetOffset: true });
		changeOffset(LIMIT);
	}, [statusFilter, priorityFilter, sortBy, searchFilter]);

	useEffect(() => {
		fetchTasks({ resetOffset: true });
		fetchStats();
		changeOffset(LIMIT);
		initialFetch.current = false;
	}, []);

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
					fetchStats();
					changeDialogOpen("addTask", false);
					setAddTaskForm(defaultTask);
					changeOffset(1);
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

	function fetchTasks({ resetOffset }: { resetOffset?: boolean } = {}) {
		changeButtonDisabled("loadMore", true);

		// Backend call to fetch tasks
		axios
			.get("/api/task", {
				params: {
					offset: resetOffset ? 0 : offset,
					limit: LIMIT,
					priorityFilter,
					statusFilter,
					sortBy,
					searchFilter,
				},
			})
			.then((response) => {
				let { status: responseStatus, data } = response;
				// If the response is successful
				if (responseStatus == 200) {
					let { tasks } = data;
					// If the number of tasks fetched is less than the limit, it means we have reached the end of the list
					if (tasks.length < LIMIT) {
						setListEnd(true);
					}
					let formatted = formatTask(tasks);
					setTasks((prev) => [...prev, ...formatted]);
					changeLoading("tasks", false);
				}
				// If any error occurs
				else if (responseStatus == 400) {
					toast.error("Could not fetch tasks", {
						description: "Please check your request and try again.",
					});
				} else {
					toast.error("Could not fetch tasks", {
						description: "Please try again.",
					});
				}
			})
			.catch(() => {
				toast.error("Could not fetch tasks", {
					description: "Please try again.",
				});
			})
			.finally(() => {
				changeButtonDisabled("loadMore", false);
			});
	}

	function fetchStats() {
		// Backend call to fetch stats
		axios
			.get("/api/task/stats")
			.then((response) => {
				let { status: responseStatus, data } = response;
				// If the response is successful
				if (responseStatus == 200) {
					let { stats } = data;
					let formatted = formatStats(stats);
					setStats(formatted);
				}
				// If any error occurs
				else if (responseStatus == 400) {
					toast.error("Could not fetch stats", {
						description: "Please check your request and try again.",
					});
				} else {
					toast.error("Could not fetch stats", {
						description: "Please try again.",
					});
				}
			})
			.catch(() => {
				toast.error("Could not fetch stats", {
					description: "Please try again.",
				});
			})
			.finally(() => {
				changeLoading("stats", false);
			});
	}

	function deleteTask() {
		changeButtonDisabled("deleteTask", true);
		let { id } = selectedDeleteTask;

		// Backend call to delete task
		axios
			.delete(`/api/task`, { params: { taskId: id } })
			.then((response) => {
				// If task deleted
				if (response.status === 200) {
					changeDialogOpen("deleteTask", false);
					setSelectedDeleteTask(defaultTask);
					setTasks((prevTasks) =>
						prevTasks.filter((t) => t.id !== selectedDeleteTask.id),
					);
					fetchStats();
					changeOffset(-1);
					toast.success("Task deleted", {
						description: "The task has been removed.",
					});
				}
				// If error occurs while deleting task
				else {
					toast.error("Could not delete task", {
						description: "Please try again.",
					});
				}
			})
			.finally(() => changeButtonDisabled("deleteTask", false));
	}

	function editTask() {
		changeButtonDisabled("editTask", true);

		let { id, title, description, status, priority, dueDate } =
			selectedEditingTask;
		let {
			title: newTitle,
			description: newDescription,
			status: newStatus,
			priority: newPriority,
			dueDate: newDueDate,
		} = editingTask;

		// If no changes were made, close the dialog and return
		if (
			title === newTitle &&
			description === newDescription &&
			status === newStatus &&
			priority === newPriority &&
			dueDate === newDueDate
		) {
			changeDialogOpen("editTask", false);
			return;
		}
		// Backend call to edit task
		axios
			.put("/api/task", {
				taskId: id,
				title: newTitle,
				description: newDescription,
				status: newStatus,
				priority: newPriority,
				dueDate: newDueDate,
			})
			.then((response) => {
				if (response.status === 200) {
					changeDialogOpen("editTask", false);
					setSelectedEditingTask(defaultTask);
					setTasks((prevTasks) =>
						prevTasks.map((t) => (t.id === id ? { ...editingTask } : t)),
					);

					toast.success("Task updated", {
						description: "The task has been updated.",
					});
				} else {
					toast.error("Could not update task", {
						description: "Please try again.",
					});
				}
			})
			.finally(() => changeButtonDisabled("editTask", false));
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

	function changeOffset(byValue: number) {
		setOffset((prevOffset) => prevOffset + byValue);
	}

	function changeLoading(loadingType: Loadings, state: boolean) {
		setLoading((prevState) => ({ ...prevState, [loadingType]: state }));
	}

	function clearFilters() {
		setSearchInput("");
		setStatusFilter("all");
		setPriorityFilter("all");
		setSortBy("newest");
		setSearchFilter("");
	}

	function filterChangeReset() {
		setTasks([]);
		setListEnd(false);
		setOffset(0);
		setLoading((prevState) => ({ ...prevState, tasks: true }));
	}

	const hasActiveFilters =
		searchInput.trim().length > 0 ||
		statusFilter !== "all" ||
		priorityFilter !== "all" ||
		sortBy !== "newest";

	const activeFilterCount =
		(statusFilter !== "all" ? 1 : 0) +
		(priorityFilter !== "all" ? 1 : 0) +
		(sortBy !== "newest" ? 1 : 0);

	const total = tasks.length;

	const statsItems = [
		{
			label: "Total tasks",
			value: stats?.total ?? 0,
			icon: ListTodo,
			iconClass: "text-primary bg-primary/10",
		},
		{
			label: "To do",
			value: stats?.todo ?? 0,
			icon: Circle,
			iconClass:
				"text-slate-600 bg-slate-100 dark:text-slate-300 dark:bg-slate-800",
		},
		{
			label: "In progress",
			value: stats?.inProgress ?? 0,
			icon: Timer,
			iconClass:
				"text-amber-700 bg-amber-100 dark:text-amber-300 dark:bg-amber-950/50",
		},
		{
			label: "Done",
			value: stats?.done ?? 0,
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
			<div
				className='grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4'
				role='region'
				aria-label='Task summary'
			>
				{statsItems.map((item) => (
					<Card key={item.label} className='border-border/80 shadow-none'>
						<CardContent className='p-4 sm:p-5'>
							{loading.stats ? (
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
				{!loading.stats && stats && stats.overdue > 0 && (
					<p className='col-span-2 text-xs text-muted-foreground lg:col-span-4'>
						<span className='font-medium text-amber-700 dark:text-amber-300'>
							{stats.overdue} overdue
						</span>{" "}
						task{stats.overdue === 1 ? "" : "s"} need attention.
					</p>
				)}
			</div>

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
							onChange={(e) => {
								setSearchInput(e.target.value);
								changeLoading("tasks", true);
							}}
							maxLength={250}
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
							value={statusFilter}
							onValueChange={(v) => v && setStatusFilter(v)}
						>
							<SelectTrigger
								className='h-10 w-[150px] bg-background'
								aria-label='Filter by status'
							>
								<SelectValue>
									{labelFor(STATUS_ITEMS, statusFilter)}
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
							value={priorityFilter}
							onValueChange={(v) => v && setPriorityFilter(v)}
						>
							<SelectTrigger
								className='h-10 w-[150px] bg-background'
								aria-label='Filter by priority'
							>
								<SelectValue>
									{labelFor(PRIORITY_ITEMS, priorityFilter)}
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

						<Select value={sortBy} onValueChange={(v) => v && setSortBy(v)}>
							<SelectTrigger
								className='h-10 w-[150px] bg-background'
								aria-label='Sort tasks'
							>
								<SelectValue>{labelFor(SORT_ITEMS, sortBy)}</SelectValue>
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
											value={statusFilter}
											onValueChange={(v) => v && setStatusFilter(v)}
										>
											<SelectTrigger
												className='h-10 w-full bg-background'
												aria-label='Filter by status'
											>
												<SelectValue>
													{labelFor(STATUS_ITEMS, statusFilter)}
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
											value={priorityFilter}
											onValueChange={(v) => v && setPriorityFilter(v)}
										>
											<SelectTrigger
												className='h-10 w-full bg-background'
												aria-label='Filter by priority'
											>
												<SelectValue>
													{labelFor(PRIORITY_ITEMS, priorityFilter)}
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
											value={sortBy}
											onValueChange={(v) => v && setSortBy(v)}
										>
											<SelectTrigger
												className='h-10 w-full bg-background'
												aria-label='Sort tasks'
											>
												<SelectValue>
													{labelFor(SORT_ITEMS, sortBy)}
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
								{loading.tasks
									? "Loading tasks..."
									: `${total} task${total === 1 ? "" : "s"}`}
							</p>
						</div>
					</div>
				</div>

				{loading.tasks ? (
					<TaskListSkeleton />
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
										<TableHead className='w-[32%] pl-5'>Task</TableHead>
										<TableHead>Status</TableHead>
										<TableHead>Priority</TableHead>
										<TableHead>Due date</TableHead>
										<TableHead>Created</TableHead>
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
												<TableCell className='text-sm text-muted-foreground'>
													{formatCreatedAt(task.createdAt)}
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
										<div className='mt-1.5 flex items-center gap-1.5 text-xs text-muted-foreground'>
											<Clock className='size-3.5' aria-hidden='true' />
											<span>Created {formatCreatedAt(task.createdAt)}</span>
										</div>
									</div>
								);
							})}
						</div>

						<div className='flex justify-center border-t border-border px-4 py-4 sm:px-5'>
							{listEnd ? (
								<p className='text-sm text-muted-foreground'>
									You've reached the end of the list.
								</p>
							) : (
								<Button
									variant='outline'
									size='sm'
									className='h-9 gap-1.5'
									onClick={() => {
										fetchTasks();
										changeOffset(LIMIT);
									}}
									disabled={buttonDisabled.loadMore}
								>
									{buttonDisabled.loadMore ? (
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
							)}
						</div>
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
				form={editingTask}
				setForm={setEditingTask}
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
							onClick={deleteTask}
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
