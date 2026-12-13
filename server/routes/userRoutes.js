const router = require("express").Router();
const { getMe, getAllUsers, updateMe } = require("../controllers/userController");
const { protect, authorize } = require("../middleware/auth");

router.get("/me", protect, getMe);
router.get("/", protect, authorize("admin"), getAllUsers);
router.put("/me", protect, updateMe);

module.exports = router;