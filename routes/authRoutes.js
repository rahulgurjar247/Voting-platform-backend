const express = require("express");
const router = express.Router();

const {
  registerUser,
  loginUser,
  getAllVoters,
  deleteVoter,
  updatePassword
} = require("../controllers/authController");

const protect = require("../middleware/authMiddleware");
const { isAdmin } = require("../middleware/adminMiddleware");

router.post("/register", registerUser);
router.post("/login", loginUser);

// Admin-only voter management routes
router.get("/voters", protect, isAdmin, getAllVoters);
router.delete("/voters/:id", protect, isAdmin, deleteVoter);

// Password update route for any authenticated user
router.put("/update-password", protect, updatePassword);

module.exports = router;