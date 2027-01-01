module.exports = (res) => {
	const options = {
		sameSite: "lax",
		secure: process.env.COOKIE_SECURE === "true",
	};

	return res
		.clearCookie(process.env.AUTH_TOKEN_KEY, { ...options, httpOnly: true })
		.clearCookie(process.env.IS_LOGGED_IN_KEY, { ...options, httpOnly: false });
};
