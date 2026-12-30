const { db } = require("../db");
const printError = require("../../utils/methods/common/printError");

// Fetch user record including password hash for login verification
module.exports = async (email) => {
	try {
		let result = await db.query(
			`
			SELECT 
				*
			FROM 
				user_accounts
			WHERE 
				email = $1
			AND user_status != 'inactive'
			LIMIT 1
			`,
			[email],
		);
		return result.rows[0] || null;
	} catch (err) {
		printError(err, "database", "fetching password hash");
		return null;
	}
};
