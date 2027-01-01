export interface TaskDBType {
	id: string;
	title: string;
	description: string;
	task_status: string;
	priority: string;
	due_date: string;
	created_at: string;
	updated_at: string;
}

export interface TaskType {
	id: string;
	title: string;
	description: string;
	status: string;
	priority: string;
	dueDate: string;
	createdAt: string;
	updatedAt: string;
}

export interface StatsDBType {
	total: number;
	todo: number;
	in_progress: number;
	done: number;
	overdue: number;
}

export interface StatsType {
	total: number;
	todo: number;
	inProgress: number;
	done: number;
	overdue: number;
}

export let defaultTask: TaskType = {
	id: "",
	title: "",
	description: "",
	status: "todo",
	priority: "low",
	dueDate: "",
	createdAt: "",
	updatedAt: "",
};
