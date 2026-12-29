const { db } = require("../../models/db");
const printError = require("../../utils/methods/common/printError");
const getUserId = require("../../utils/methods/common/getUserId");

// Create a new user in user_accounts and return the safe user fields
module.exports = async ({ id, name, email, passwordHash }) => {
	try {
		let result = await db.query(
			`
			INSERT INTO 
				user_accounts (id, email, name, password_hash)
			VALUES 
				($1, $2, $3, $4)			
			`,
			[id, email, name, passwordHash],
		);

		return result.rowCount === 1;
	} catch (err) {
		printError(err, "database", "creating user");
		return null;
	}
};
