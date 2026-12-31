const { query, validationResult } = require("express-validator");

module.exports = [
	query("limit")
		.optional()
		.isInt({ min: 1, max: 100 })
		.withMessage("Limit must be an integer between 1 and 100."),
	query("offset")
		.optional()
		.isInt({ min: 0 })
		.withMessage("Offset must be a non-negative integer."),
	query("searchFilter")
		.optional({ values: "falsy" })
		.trim()
		.isString()
		.isLength({ max: 255 })
		.withMessage("Search must be 255 characters or less."),
	query("statusFilter")
		.optional({ values: "falsy" })
		.isIn(["all", "todo", "in_progress", "done"])
		.withMessage("Invalid status filter."),
	query("priorityFilter")
		.optional({ values: "falsy" })
		.isIn(["all", "low", "medium", "high"])
		.withMessage("Invalid priority filter."),
	query("sortBy")
		.optional({ values: "falsy" })
		.isIn(["newest", "due_date", "priority"])
		.withMessage("Invalid sort option."),
	(req, res, next) => {
		const errors = validationResult(req);
		if (!errors.isEmpty()) {
			return res.status(400).json({
				message: "Validation failed.",
				errors: errors.array().map((error) => ({
					field: error.path,
					message: error.msg,
				})),
			});
		}
		return next();
	},
];
