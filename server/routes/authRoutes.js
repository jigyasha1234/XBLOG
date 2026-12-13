const router = require("express").Router();
const { register, login, googleLogin } = require("../controllers/authController");
const upload = require("../middleware/upload");

router.post("/register", upload.single("avatar"), register);
router.post("/login", login);
router.post("/google", googleLogin);

module.exports = router;