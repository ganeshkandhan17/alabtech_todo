const { db } = require("../db");
const printError = require("../../utils/methods/common/printError");

module.exports = async ({ userId, limit, offset }) => {
	try {
		// Fetch tasks for the given user with pagination
		const tasksResult = await db.query(
			`
			SELECT
				id,
				title,
				description,
				task_status,
				priority,
				due_date,
				created_at,
				updated_at
			FROM 
				task_details
			WHERE 
				user_id = $1
				AND task_status != 'inactive'
			ORDER BY 
				created_at DESC, id DESC
			LIMIT $2 OFFSET $3
			`,
			[userId, limit, offset],
		);

		return tasksResult.rows;
	} catch (err) {
		printError(err, "database", "fetching tasks");
		return null;
	}
};
