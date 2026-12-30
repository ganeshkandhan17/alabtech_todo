const { db } = require("../db");
const printError = require("../../utils/methods/common/printError");

// Fetch name and email from user_accounts using the id from the JWT payload
module.exports = async (id) => {
	try {
		let result = await db.query(
			`
			SELECT 
				name, email
			FROM 
				user_accounts
			WHERE 
				id = $1
			AND user_status != 'inactive'
			LIMIT 1
			`,
			[id],
		);
		return result.rows[0] || null;
	} catch (err) {
		printError(err, "database", "fetching user by id");
		return null;
	}
};
