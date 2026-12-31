const addTask = require("../../../models/tasks/addTask");
const getUniqueId = require("../../../utils/methods/common/getUniqueId");

module.exports = async (req, res) => {
	const { id: userId } = req.user;
	const { title, description, status, priority, dueDate } = req.body;

	// Generate a unique task ID for the new task
	const taskId = getUniqueId();

	// Insert the new task into the database
	const task = await addTask({
		id: taskId,
		userId,
		title,
		description,
		status,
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
