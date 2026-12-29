const getIndianTime = require("./getIndianTime");

module.exports = (err, path, reason) => {
	console.error(
		`${getIndianTime()}\t${new Date().toISOString()}\tError occurs in ${
			path || ""
		} while ${reason || ""}: \n ${err ? err : ""} \n ${
			err.stack ? err.stack : ""
		}`,
	);
	return err;
};
