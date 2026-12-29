let { formatInTimeZone } = require("date-fns-tz");

// Return current time stamp with format
module.exports = () => {
	let timeStamp = new Date();
	return formatInTimeZone(timeStamp, "Asia/Kolkata", "dd-MM-yyy hh:mm:ss aa");
};
