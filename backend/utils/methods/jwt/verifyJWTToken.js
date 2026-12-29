const jwt = require("jsonwebtoken");
const JWT_SECRET_KEY = process.env.JWT_SECRET_KEY;
const printError = require("../common/printError");

module.exports = (token) => {
	try {
		return jwt.verify(token, JWT_SECRET_KEY, (err, payload) => {
			// Return false if not verified
			if (err) {
				return false;
			} else {
				// Return decoded data if verified successful
				return payload;
			}
		});
	} catch (err) {
		printError(err, "JWT Verify", "JWT Verification");
		return false;
	}
};
