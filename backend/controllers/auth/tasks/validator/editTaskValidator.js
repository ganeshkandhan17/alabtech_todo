const { body, query, validationResult } = require("express-validator");

module.exports = [
	body("taskId")
		.trim()
		.notEmpty()
		.withMessage("Task id is required.")
		.isUUID()
		.withMessage("Task id must be a valid UUID."),
	body("title")
		.trim()
		.notEmpty()
		.withMessage("Title is required.")
		.isLength({ max: 255 })
		.withMessage("Title must be 255 characters or less."),
	body("description")
		.optional({ values: "falsy" })
		.trim()
		.isString()
		.withMessage("Description must be a string."),
	body("status")
		.optional({ values: "falsy" })
		.isIn(["todo", "in_progress", "done"])
		.withMessage("Invalid task status."),
	body("priority")
		.optional({ values: "falsy" })
		.isIn(["low", "medium", "high"])
		.withMessage("Invalid priority."),
	body("dueDate")
		.optional({ values: "falsy" })
		.isISO8601()
		.withMessage("Due date must be a valid date."),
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
