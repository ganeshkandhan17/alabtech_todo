const verifyJWTToken = require("../../utils/methods/jwt/verifyJWTToken");
const getUserById = require("../../models/userAccounts/getUserById");
const clearAuthCookies = require("../../utils/methods/common/clearAuthCookies");

module.exports = async (req, res) => {
	const token = req.cookies?.[process.env.AUTH_TOKEN_KEY];
	const payload = token ? verifyJWTToken(token) : false;

	if (!payload || !payload.id) {
		return clearAuthCookies(res).status(401).json({ message: "Unauthorized" });
	}

	const user = await getUserById(payload.id);
	if (!user) {
		return clearAuthCookies(res).status(401).json({ message: "Unauthorized" });
	}

	return res.status(200).json({ user });
};
