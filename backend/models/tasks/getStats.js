const { db } = require("../db");
const printError = require("../../utils/methods/common/printError");

// Fetch status counts for the signed-in user's active tasks
module.exports = async ({ userId }) => {
	try {
		const result = await db.query(
			`
			SELECT
				COUNT(*)::int AS total,
				COUNT(*) FILTER (WHERE task_status = 'todo')::int AS todo,
				COUNT(*) FILTER (WHERE task_status = 'in_progress')::int AS in_progress,
				COUNT(*) FILTER (WHERE task_status = 'done')::int AS done,
				COUNT(*) FILTER (
					WHERE due_date IS NOT NULL
					AND due_date < CURRENT_DATE
					AND task_status != 'done'
				)::int AS overdue
			FROM 
				task_details
			WHERE 
				user_id = $1
				AND task_status != 'inactive'
			`,
			[userId],
		);

		return result.rows[0] || null;
	} catch (err) {
		printError(err, "database", "fetching task stats");
		return null;
	}
};
