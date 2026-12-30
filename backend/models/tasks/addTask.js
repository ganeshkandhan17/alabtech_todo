const { db } = require("../db");
const printError = require("../../utils/methods/common/printError");

// Insert a new task in task_details and return the created row
module.exports = async ({
	userId,
	taskId,
	title,
	description,
	taskStatus,
	priority,
	dueDate,
}) => {
	try {
		let result = await db.query(
			`
			INSERT INTO 
				task_details (id, user_id, title, description, task_status, priority, due_date)
			VALUES 
				($1, $2, $3, $4, $5, $6, $7)
			RETURNING 
				id, user_id, title, description, task_status, priority, due_date, created_at, updated_at
			`,
			[
				taskId,
				userId,
				title,
				description ?? null,
				taskStatus ?? "pending",
				priority ?? "medium",
				dueDate ?? null,
			],
		);

		// If the insertion is successful, return true; otherwise, return false
		return result.rowCount == 1;
	} catch (err) {
		printError(err, "database", "creating task");
		return null;
	}
};
