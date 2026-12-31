const deleteTask = require("../../../models/tasks/deleteTask");

module.exports = async (req, res) => {
	const { id: userId } = req.user;
	const { taskId } = req.query;

	// Changing the task status to 'inactive' in the database
	const result = await deleteTask({ taskId, userId });

	// If update fails
	if (!result) {
		return res
			.status(500)
			.json({ message: "Unable to delete task. Please try again." });
	}

	// If update is successful
	return res.status(200).json({ message: "Task deleted successfully." });
};
