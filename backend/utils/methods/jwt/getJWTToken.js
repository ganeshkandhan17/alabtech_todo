const jwt = require("jsonwebtoken");
const JWT_SECRET_KEY = process.env.JWT_SECRET_KEY;

module.exports = (payload, expires) => {
	// If JWT expire time period is mentioned return token with expire
	if (expires) {
		return jwt.sign(payload, JWT_SECRET_KEY, { expiresIn: expires });
	}
	// Return token without expire time
	else {
		return jwt.sign(payload, JWT_SECRET_KEY);
	}
};
