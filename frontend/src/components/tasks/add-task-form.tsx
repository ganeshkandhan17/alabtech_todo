import type { Dispatch, SetStateAction } from "react";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from "@/components/ui/dialog";
import {
	Sheet,
	SheetContent,
	SheetDescription,
	SheetHeader,
	SheetTitle,
} from "@/components/ui/sheet";
import {
	Select,
	SelectContent,
	SelectGroup,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";
import { useIsMobile } from "@/hooks/use-is-mobile";
import type { Buttons, Dialogs } from "@/pages/tasks-page";
import type { TaskType } from "@/types/task";

const STATUS_OPTIONS = [
	{ value: "todo", label: "To do" },
	{ value: "in_progress", label: "In progress" },
	{ value: "done", label: "Done" },
] as const;

const PRIORITY_OPTIONS = [
	{ value: "low", label: "Low" },
	{ value: "medium", label: "Medium" },
	{ value: "high", label: "High" },
] as const;

function labelFor(
	options: readonly { value: string; label: string }[],
	value: string,
) {
	return options.find((o) => o.value === value)?.label ?? value;
}

interface AddTaskFormProps {
	dialogOpen: Record<Dialogs, boolean>;
	changeDialogOpen: (dialog: Dialogs, state: boolean) => void;
	onSubmit: () => void;
	buttonDisabled: Record<Buttons, boolean>;
	form: TaskType;
	setForm: Dispatch<SetStateAction<TaskType>>;
}

export function AddTaskForm({
	dialogOpen,
	changeDialogOpen,
	onSubmit,
	buttonDisabled,
	form,
	setForm,
}: AddTaskFormProps) {
	const isMobile = useIsMobile();

	const formBody = (
		<form
			id='add-task-form'
			onSubmit={(event) => {
				event.preventDefault();
				onSubmit();
			}}
			className='space-y-5'
		>
			<div className='space-y-2'>
				<Label htmlFor='add-task-title'>
					Title <span className='text-destructive'>*</span>
				</Label>
				<Input
					id='add-task-title'
					placeholder='What needs to be done?'
					required
					maxLength={120}
					className='h-10'
					value={form.title}
					onChange={(e) =>
						setForm((prev) => ({ ...prev, title: e.target.value }))
					}
				/>
			</div>

			<div className='space-y-2'>
				<Label htmlFor='add-task-description'>Description</Label>
				<Textarea
					id='add-task-description'
					placeholder='Add a few details (optional)'
					rows={4}
					maxLength={500}
					className='resize-y'
					value={form.description}
					onChange={(e) =>
						setForm((prev) => ({ ...prev, description: e.target.value }))
					}
				/>
			</div>

			<div className='grid gap-5 sm:grid-cols-2'>
				<div className='space-y-2'>
					<Label htmlFor='add-task-status'>Status</Label>
					<Select
						value={form.status}
						onValueChange={(v) =>
							v && setForm((prev) => ({ ...prev, status: v }))
						}
					>
						<SelectTrigger
							id='add-task-status'
							className='h-10 w-full bg-background'
							aria-label='Task status'
						>
							<SelectValue>{labelFor(STATUS_OPTIONS, form.status)}</SelectValue>
						</SelectTrigger>
						<SelectContent>
							<SelectGroup>
								{STATUS_OPTIONS.map((opt) => (
									<SelectItem key={opt.value} value={opt.value}>
										{opt.label}
									</SelectItem>
								))}
							</SelectGroup>
						</SelectContent>
					</Select>
				</div>

				<div className='space-y-2'>
					<Label htmlFor='add-task-priority'>Priority</Label>
					<Select
						value={form.priority}
						onValueChange={(v) =>
							v &&
							setForm((prev) => ({
								...prev,
								priority: v,
							}))
						}
					>
						<SelectTrigger
							id='add-task-priority'
							className='h-10 w-full bg-background'
							aria-label='Task priority'
						>
							<SelectValue>
								{labelFor(PRIORITY_OPTIONS, form.priority)}
							</SelectValue>
						</SelectTrigger>
						<SelectContent>
							<SelectGroup>
								{PRIORITY_OPTIONS.map((opt) => (
									<SelectItem key={opt.value} value={opt.value}>
										{opt.label}
									</SelectItem>
								))}
							</SelectGroup>
						</SelectContent>
					</Select>
				</div>
			</div>

			<div className='space-y-2'>
				<Label htmlFor='add-task-due-date'>Due date</Label>
				<Input
					id='add-task-due-date'
					type='date'
					className='h-10'
					value={form.dueDate}
					onChange={(e) =>
						setForm((prev) => ({ ...prev, dueDate: e.target.value }))
					}
				/>
			</div>
		</form>
	);

	const footer = (
		<div className='flex flex-col-reverse gap-2 sm:flex-row sm:justify-end'>
			<Button
				type='button'
				variant='outline'
				className='h-10'
				onClick={() => changeDialogOpen("addTask", false)}
				disabled={buttonDisabled.addTask}
			>
				Cancel
			</Button>
			<Button
				type='submit'
				form='add-task-form'
				className='h-10'
				disabled={buttonDisabled.addTask}
			>
				{buttonDisabled.addTask ? (
					<>
						<Loader2 className='size-4 animate-spin' aria-hidden='true' />
						Creating...
					</>
				) : (
					"Create task"
				)}
			</Button>
		</div>
	);

	if (isMobile) {
		return (
			<Sheet
				open={dialogOpen.addTask}
				onOpenChange={(next) => changeDialogOpen("addTask", next)}
			>
				<SheetContent
					side='bottom'
					showCloseButton={false}
					className='h-[100dvh] max-h-[100dvh] rounded-none p-0'
				>
					<div className='flex h-full flex-col'>
						<SheetHeader className='border-b border-border px-4 py-4 text-left'>
							<SheetTitle>New task</SheetTitle>
							<SheetDescription>Add a new task to your list.</SheetDescription>
						</SheetHeader>
						<div className='flex-1 overflow-y-auto px-4 py-5'>{formBody}</div>
						<div className='border-t border-border bg-background p-4 pb-[calc(1rem+env(safe-area-inset-bottom))]'>
							{footer}
						</div>
					</div>
				</SheetContent>
			</Sheet>
		);
	}

	return (
		<Dialog
			open={dialogOpen.addTask}
			onOpenChange={(next) => changeDialogOpen("addTask", next)}
		>
			<DialogContent className='sm:max-w-[560px]'>
				<DialogHeader>
					<DialogTitle>New task</DialogTitle>
					<DialogDescription>Add a new task to your list.</DialogDescription>
				</DialogHeader>
				{formBody}
				<DialogFooter>{footer}</DialogFooter>
			</DialogContent>
		</Dialog>
	);
}
