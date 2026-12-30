module.exports = (req, res, next) => {
	const token = req.cookies?.authToken;

	//  Check if the token exists and verify it
	const payload = token ? verifyJWTToken(token) : false;

	// If the token is invalid or missing, return an unauthorized response
	if (!payload) {
		return res.status(401).json({ message: "Unauthorized" });
	}

	// Attach the payload to the request object for further use in the route handlers
	res.user = payload || null;

	// Proceed to the next middleware or route handler
	next();
};
