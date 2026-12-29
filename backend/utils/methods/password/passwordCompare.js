const bcrypt = require("bcrypt");
const printError = require("../common/printError");

module.exports = async (password, hash) => {
	// Return true if password match, false if password not match
	try {
		return (isMatch = await bcrypt.compare(password, hash));
	} catch (err) {
		printError(err, "bcrypt", "password check");
		return false;
	}
};
