const bcrypt = require("bcrypt");
const printError = require("../common/printError");

module.exports = (password) => {
	// Return password hash
	return bcrypt
		.genSalt(10)
		.then((salt) => bcrypt.hash(password, salt))
		.then((data) => {
			return data;
		})
		.catch((err) => {
			printError(err, "bcrypt", "generating password hash");
			return null;
		});
};
