const getIndianTime = require("../utils/methods/common/getIndianTime");

module.exports = (req, _res, next) => {
	const forwarded = req.headers["x-forwarded-for"];
	const ip = forwarded
		? forwarded.split(",")[0].trim()
		: req.socket.remoteAddress;

	let url = req.url;
	url = url.split("?")[0];

	console.log(
		`${getIndianTime()}\t${new Date().toISOString()}\t${req.method}\t${url}\t${ip}`,
	);
	next();
};
