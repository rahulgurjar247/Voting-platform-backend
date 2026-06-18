const express = require("express");
const router = express.Router();
const {
  createPoll,
  getPolls,
  getPollById,
  deletePoll,
  castVote,
  updatePoll,
} = require("../controllers/pollController");
const protect = require("../middleware/authMiddleware");
const { isAdmin } = require("../middleware/adminMiddleware");
const upload = require("../config/upload");

// /api/polls
router.route("/").get(getPolls).post(protect, isAdmin, upload.any(), createPoll);
router.route("/:id").get(getPollById).delete(protect, isAdmin, deletePoll).put(protect, isAdmin, updatePoll);
router.route("/:id/vote").post(protect, castVote);

module.exports = router;
