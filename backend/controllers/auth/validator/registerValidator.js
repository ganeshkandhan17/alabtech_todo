const { body, validationResult } = require("express-validator");

module.exports = [
	body("name")
		.trim()
		.notEmpty()
		.withMessage("Name is required.")
		.isLength({ max: 150 })
		.withMessage("Name must be 150 characters or less."),
	body("email")
		.trim()
		.notEmpty()
		.toLowerCase()
		.withMessage("Email is required.")
		.isEmail()
		.withMessage("Enter a valid email address.")
		.isLength({ max: 255 })
		.withMessage("Email must be 255 characters or less."),
	body("password")
		.notEmpty()
		.withMessage("Password is required.")
		.isLength({ min: 8, max: 65 })
		.withMessage("Password must be between 8 and 65 characters."),
	body("confirmPassword")
		.notEmpty()
		.withMessage("Please confirm your password.")
		.custom((value, { req }) => {
			if (value !== req.body.password) {
				throw new Error("Passwords do not match.");
			}
			return true;
		}),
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
