const getStats = require("../../../models/tasks/getStats");

module.exports = async (req, res) => {
	const { id: userId } = req.user;

	const stats = await getStats({ userId });

	if (!stats) {
		return res
			.status(500)
			.json({ message: "Unable to fetch task stats. Please try again." });
	}

	return res.status(200).json({
		message: "Task stats fetched successfully.",
		stats,
	});
};
