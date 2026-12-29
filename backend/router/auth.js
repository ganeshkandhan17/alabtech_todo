const router = require("express").Router();
const registerValidator = require("../controllers/auth/validator/registerValidator");
const loginValidator = require("../controllers/auth/validator/loginValidator");
const register = require("../controllers/auth/register");
const login = require("../controllers/auth/login");

router.post("/register", registerValidator, register);
router.post("/login", loginValidator, login);

module.exports = router;
