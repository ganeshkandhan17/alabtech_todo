const clearAuthCookies = require("../../utils/methods/common/clearAuthCookies");

module.exports = (req, res) => {
	return clearAuthCookies(res)
		.status(200)
		.json({ message: "Logged out successfully." });
};
