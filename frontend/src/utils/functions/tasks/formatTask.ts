import type { TaskDBType, TaskType } from "@/types/task";

export default function formatTask(tasks: TaskDBType[]): TaskType[] {
	let formatted = tasks.map((task) => {
		let {
			id = "",
			title = "",
			description = "",
			task_status = "",
			priority = "",
			due_date = "",
			created_at = "",
			updated_at = "",
		} = task || {};

		return {
			id: id,
			title: title,
			description: description,
			status: task_status,
			priority: priority,
			dueDate: due_date,
			createdAt: created_at,
			updatedAt: updated_at,
		};
	});

	return formatted;
}
