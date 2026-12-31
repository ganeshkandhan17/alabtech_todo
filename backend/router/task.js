const router = require("express").Router();
const requireAuth = require("../middlewares/requireAuth");
const addTaskValidator = require("../controllers/auth/tasks/validator/addTaskValidator");
const addTask = require("../controllers/auth/tasks/addTask");
const getTasksValidator = require("../controllers/auth/tasks/validator/getTasksValidator");
const getTasks = require("../controllers/auth/tasks/getTasks");

router.use(requireAuth);

router.get("/", getTasksValidator, getTasks);
router.post("/", addTaskValidator, addTask);

module.exports = router;
