const getEpoch = require("../common/getEpoch");
const getUniqueId = require("../common/getUniqueId");
const { createHash } = require("crypto");

// Create and return hash
module.exports = (email) => {
	let parameter = email + getEpoch() + getUniqueId();
	return createHash("sha512").update(parameter).digest("hex");
};
