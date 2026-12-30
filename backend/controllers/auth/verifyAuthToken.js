const verifyJWTToken = require("../../utils/methods/jwt/verifyJWTToken");
const getUserById = require("../../models/userAccounts/getUserById");

module.exports = async (req, res) => {
	const token = req.cookies?.authToken || req.cookies?.token;
	const payload = token ? verifyJWTToken(token) : false;
	
	if (!payload || !payload.id) {
		return res.status(401).json({ message: "Unauthorized" });
	}

	const user = await getUserById(payload.id);
	if (!user) {
		return res.status(401).json({ message: "Unauthorized" });
	}

	return res.status(200).json({ user });
};
