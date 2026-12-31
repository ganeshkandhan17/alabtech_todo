const { db } = require("../db");
const printError = require("../../utils/methods/common/printError");

// Soft-delete a task by marking it inactive and updating the timestamp
module.exports = async ({ taskId, userId }) => {
	try {
		const result = await db.query(
			`
			UPDATE 
				task_details
			SET 
				task_status = 'inactive',
				updated_at = NOW()
			WHERE 
				id = $1
			AND user_id = $2
			AND task_status != 'inactive'
			`,
			[taskId, userId],
		);

		return result.rowCount === 1;
	} catch (err) {
		printError(err, "database", "deleting task");
		return null;
	}
};
