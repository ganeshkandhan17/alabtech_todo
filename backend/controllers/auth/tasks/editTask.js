const editTask = require("../../../models/tasks/editTask");

module.exports = async (req, res) => {
	const { id: userId } = req.user;
	const { title, description, status, priority, dueDate, taskId } = req.body;

	// Update the task in the database
	const task = await editTask({
		id: taskId,
		userId,
		title,
		description,
		status,
		priority,
		dueDate,
	});

	if (!task) {
		return res.status(404).json({ message: "Failed to update task" });
	}

	// Return a success response
	return res
		.status(200)
		.json({ message: "Task updated successfully.", taskId });
};
