const { body, validationResult } = require("express-validator");

module.exports = [
	body("email")
		.trim()
		.notEmpty()
		.withMessage("Email is required.")
		.isEmail()
		.withMessage("Enter a valid email address."),
	body("password").notEmpty().withMessage("Password is required."),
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
