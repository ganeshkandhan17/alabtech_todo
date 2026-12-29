const { db } = require("../db");
const printError = require("../../utils/methods/common/printError");

// Check whether an active account already exists for the email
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
			`,
			[email],
		);
		// Return true if account exists, false if account does not exist
		return result.rowCount >= 1;
	} catch (err) {
		printError(err, "database", "checking email existence");
		return true;
	}
};
