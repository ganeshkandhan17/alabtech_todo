const { db } = require("../db");
const printError = require("../../utils/methods/common/printError");

module.exports = async ({
	userId,
	limit,
	offset,
	searchFilter = "",
	statusFilter = "all",
	priorityFilter = "all",
	sortBy = "newest",
}) => {
	try {

		let params = [userId, limit, offset];
		let paramsLength = params.length;
		let condition = "";
		let orderBy = "created_at DESC, id DESC";

		// Search filter
		if (searchFilter) {
			condition += ` AND (title ILIKE $${++paramsLength} OR description ILIKE $${paramsLength})`;
			params.push(`%${searchFilter}%`);
		}

		// Status filter
		if (statusFilter && statusFilter !== "all") {
			condition += ` AND task_status = $${++paramsLength}`;
			params.push(statusFilter);
		}

		// Priority filter
		if (priorityFilter && priorityFilter !== "all") {
			condition += ` AND priority = $${++paramsLength}`;
			params.push(priorityFilter);
		}

		// Sort
		if (sortBy === "due_date") {
			orderBy = "due_date ASC NULLS LAST, created_at DESC, id DESC";
		} else if (sortBy === "priority") {
			orderBy = `CASE priority
				WHEN 'high' THEN 1
				WHEN 'medium' THEN 2
				WHEN 'low' THEN 3
				ELSE 4
			END ASC, created_at DESC, id DESC`;
		}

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
				${condition}
			ORDER BY 
				${orderBy}
			LIMIT $2 OFFSET $3
			`,
			params,
		);

		return tasksResult.rows;
	} catch (err) {
		printError(err, "database", "fetching tasks");
		return null;
	}
};
