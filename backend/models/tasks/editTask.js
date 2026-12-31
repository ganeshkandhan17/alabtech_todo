const { db } = require("../db");
const printError = require("../../utils/methods/common/printError");

// Update an existing task in task_details
module.exports = async ({
	id,
	userId,
	title,
	description,
	status,
	priority,
	dueDate,
}) => {
	try {
		let result = await db.query(
			`
			UPDATE 
				task_details
			SET
				title = $3,
				description = $4,
				task_status = $5,
				priority = $6,
				due_date = $7,
				updated_at = NOW()
			WHERE 
				id = $1
			AND user_id = $2
			AND task_status != 'inactive'
			`,
			[
				id,
				userId,
				title,
				description || null,
				status ?? "todo",
				priority ?? "medium",
				dueDate || null,
			],
		);

		// If the update is successful, return true; otherwise, return false
		return result.rowCount == 1;
	} catch (err) {
		printError(err, "database", "updating task");
		return null;
	}
};
