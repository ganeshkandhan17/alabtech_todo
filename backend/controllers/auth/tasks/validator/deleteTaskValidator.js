const { query, validationResult } = require("express-validator");

module.exports = [
	query("taskId")
		.trim()
		.notEmpty()
		.withMessage("Task id is required.")
		.isUUID()
		.withMessage("Task id must be a valid UUID."),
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
