const getPasswordHash = require("../../utils/methods/password/getPasswordHash");
const getJWTToken = require("../../utils/methods/jwt/getJWTToken");
const isUserExist = require("../../models/userAccounts/isUserExist");
const createUser = require("../../models/auth/register");
const getUserId = require("../../utils/methods/common/getUserId");

const COOKIE_NAME = process.env.AUTH_TOKEN_KEY;
const LOGGED_IN_COOKIE = process.env.IS_LOGGED_IN_KEY;

module.exports = async (req, res) => {
	const { name, email, password } = req.body;

	// Check if user already exists
	const exists = await isUserExist(email);
	// If user exists
	if (exists) {
		return res
			.status(409)
			.json({ message: "An account with this email already exists." });
	}

	// Generate password hash
	const passwordHash = await getPasswordHash(password);
	if (!passwordHash) {
		return res
			.status(500)
			.json({ message: "Unable to create account. Please try again." });
	}

	// Generate user ID
	let id = getUserId(email);

	// Create user
	const user = await createUser({
		id,
		name,
		email,
		passwordHash,
	});

	// If user creation failed
	if (!user) {
		return res
			.status(500)
			.json({ message: "Unable to create account. Please try again." });
	}

	// Generate JWT token
	const token = getJWTToken({ id: user.id, email: user.email }, "120D");

	// Set cookie and return response
	return res
		.status(201)
		.cookie(COOKIE_NAME, token, {
			httpOnly: true,
			sameSite: "lax",
			secure: process.env.COOKIE_SECURE === "true",
			maxAge: 6 * 30 * 24 * 60 * 60 * 1000,
		})
		.cookie(LOGGED_IN_COOKIE, "true", {
			httpOnly: false,
			sameSite: "lax",
			secure: process.env.COOKIE_SECURE === "true",
			maxAge: 6 * 30 * 24 * 60 * 60 * 1000,
		})
		.json({
			status: "success",
			message: "Account created successfully.",
		});
};
