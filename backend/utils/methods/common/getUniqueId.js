const uuid = require("uuid");

function getUniqueId() {
	// Return unique ID
	return uuid.v4();
}
module.exports = getUniqueId;
