const express = require("express");
const router = express.Router();

const { getCommentary } = require("../controllers/aiController");
const { protect } = require("../middleware/authMiddleware");

router.post("/commentary", protect, getCommentary);

module.exports = router;