const dotEnv = require("dotenv");
dotEnv.config({ quiet: true });

const express = require("express");
const cors = require("cors");
const cookieParser = require("cookie-parser");
const auth = require("./router/auth");
const task = require("./router/task");
const printError = require("./utils/methods/common/printError");
const requestLogger = require("./middlewares/requestLogger");

const app = express();

app.use(requestLogger);
app.use(
	cors({
		origin: process.env.CLIENT_ORIGIN || "http://localhost:5173",
		credentials: true,
	}),
);
app.use(cookieParser());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

const PORT = process.env.PORT || 5000;

app.get("/", (req, res) => {
	res.send("Hello World!");
});

// Auth APIs
app.use("/api/auth", auth);

// Task APIs
app.use("/api/task", task);

process.on("uncaughtException", (err) => {
	printError(err, "process", "handling uncaught exception");
});

process.on("unhandledRejection", (reason) => {
	const err = reason instanceof Error ? reason : new Error(String(reason));
	printError(err, "process", "handling unhandled rejection");
});

app.listen(PORT, () => {
	console.log(`Server is running on port ${PORT}`);
});
