const passwordCompare = require("../../utils/methods/password/passwordCompare");
const getJWTToken = require("../../utils/methods/jwt/getJWTToken");
const getPasswordHash = require("../../models/userAccounts/getPasswordHash");

const COOKIE_NAME = process.env.AUTH_TOKEN_KEY;
const LOGGED_IN_COOKIE = process.env.IS_LOGGED_IN_KEY;

module.exports = async (req, res) => {
	const { email, password } = req.body;
	const record = await getPasswordHash(email);

	// If no record found or user is not active
	if (!record || record.user_status !== "active") {
		return res.status(401).json({ message: "Invalid email or password." });
	}

	// Compare provided password with stored hash
	const isMatch = await passwordCompare(password, record.password_hash);
	if (!isMatch) {
		return res.status(401).json({ message: "Invalid email or password." });
	}

	const { id, name } = record;
	// Generate JWT token
	const token = getJWTToken({ id, email }, "120D");

	// Set cookie and return response
	return res
		.status(200)
		.cookie(COOKIE_NAME, token, {
			httpOnly: true,
			sameSite: "lax",
			secure: process.env.COOKIE_SECURE === "true",
			maxAge: 7 * 24 * 60 * 60 * 1000,
		})
		.cookie(LOGGED_IN_COOKIE, "true", {
			httpOnly: false,
			sameSite: "lax",
			secure: process.env.COOKIE_SECURE === "true",
			maxAge: 7 * 24 * 60 * 60 * 1000,
		})
		.json({ user: { name, email }, token });
};
