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
