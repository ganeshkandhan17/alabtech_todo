const getTasks = require("../../../models/tasks/getTasks");

module.exports = async (req, res) => {
	const { id: userId } = req.user;
	let {
		limit = 10,
		offset = 0,
		searchFilter = "",
		statusFilter = "all",
		priorityFilter = "all",
		sortBy = "newest",
	} = req.query;

	// Fetch tasks for database
	const tasks = await getTasks({
		userId,
		limit,
		offset,
		searchFilter,
		statusFilter,
		priorityFilter,
		sortBy,
	});

	// If the task fetching fails
	if (!tasks) {
		return res
			.status(500)
			.json({ message: "Unable to fetch tasks. Please try again." });
	}

	// If fetched successfully
	return res.status(200).json({
		message: "Tasks fetched successfully.",
		tasks,
	});
};
