const express = require("express");
const router = express.Router();

const {
    sendMessage,
    getMessages
} = require("../controllers/chatController");

const { protect } = require("../middleware/authMiddleware");

// Send a chat message
router.post("/", protect, sendMessage);

// Get chat history
router.get("/", protect, getMessages);

module.exports = router;