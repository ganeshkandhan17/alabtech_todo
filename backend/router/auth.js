const router = require("express").Router();
const registerValidator = require("../controllers/auth/validator/registerValidator");
const loginValidator = require("../controllers/auth/validator/loginValidator");
const register = require("../controllers/auth/register");
const login = require("../controllers/auth/login");
const verifyAuthToken = require("../controllers/auth/verifyAuthToken");
const logout = require("../controllers/auth/logout");

router.post("/register", registerValidator, register);
router.post("/login", loginValidator, login);
router.get("/verify", verifyAuthToken);
router.post("/logout", logout);

module.exports = router;
