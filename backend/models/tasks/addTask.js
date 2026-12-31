const { db } = require("../db");
const printError = require("../../utils/methods/common/printError");

// Insert a new task in task_details and return the created row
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
			INSERT INTO 
				task_details (id, user_id, title, description, task_status, priority, due_date)
			VALUES 
				($1, $2, $3, $4, $5, $6, $7)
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

		// If the insertion is successful, return true; otherwise, return false
		return result.rowCount == 1;
	} catch (err) {
		printError(err, "database", "creating task");
		return null;
	}
};
