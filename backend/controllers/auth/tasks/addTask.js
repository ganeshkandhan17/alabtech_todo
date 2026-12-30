const addTask = require("../../../models/tasks/addTask");
const getUniqueId = require("../../../utils/methods/common/getUniqueId");

module.exports = async (req, res) => {
	const { title, description, taskStatus, priority, dueDate } = req.body;
	const { id } = res.user;

	// Generate a unique task ID for the new task
	let taskId = getUniqueId();

	// Insert the new task into the database
	const task = await addTask({
		userId: id,
		taskId,
		title,
		description,
		taskStatus,
		priority,
		dueDate,
	});

	// If the task creation fails, return a 500 error response
	if (!task) {
		return res
			.status(500)
			.json({ message: "Unable to create task. Please try again." });
	}

	// Return a success response with the created task details
	return res
		.status(201)
		.json({ message: "Task created successfully.", taskId });
};
