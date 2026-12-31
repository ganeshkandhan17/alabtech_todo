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
