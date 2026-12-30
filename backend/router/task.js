const router = require("express").Router();
const requireAuth = require("../middlewares/requireAuth");
const addTaskValidator = require("../controllers/auth/tasks/validator/addTaskValidator");
const addTask = require("../controllers/auth/tasks/addTask");

router.use(requireAuth);

router.post("/addTask", addTaskValidator, addTask);

module.exports = router;
