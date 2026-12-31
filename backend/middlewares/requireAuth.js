const verifyJWTToken = require("../utils/methods/jwt/verifyJWTToken");

module.exports = (req, res, next) => {
	const token = req.cookies?.authToken || req.cookies?.token;

	//  Check if the token exists and verify it
	const payload = token ? verifyJWTToken(token) : false;

	// If the token is invalid or missing, return an unauthorized response
	if (!payload) {
		return res.status(401).json({ message: "Unauthorized" });
	}

	// Attach the payload to the request object for further use in the route handlers
	req.user = payload;

	// Proceed to the next middleware or route handler
	next();
};
