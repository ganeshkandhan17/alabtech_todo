const router = require("express").Router();
const requireAuth = require("../middlewares/requireAuth");
const addTaskValidator = require("../controllers/auth/tasks/validator/addTaskValidator");
const addTask = require("../controllers/auth/tasks/addTask");
const getTasksValidator = require("../controllers/auth/tasks/validator/getTasksValidator");
const getTasks = require("../controllers/auth/tasks/getTasks");
const getStats = require("../controllers/auth/tasks/getStats");
const deleteTaskValidator = require("../controllers/auth/tasks/validator/deleteTaskValidator");
const deleteTask = require("../controllers/auth/tasks/deleteTask");
const editTaskValidator = require("../controllers/auth/tasks/validator/editTaskValidator");
const editTask = require("../controllers/auth/tasks/editTask");

router.use(requireAuth);

router.get("/stats", getStats);
router.get("/", getTasksValidator, getTasks);
router.post("/", addTaskValidator, addTask);
router.put("/", editTaskValidator, editTask);
router.delete("/", deleteTaskValidator, deleteTask);

module.exports = router;
