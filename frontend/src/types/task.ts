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
