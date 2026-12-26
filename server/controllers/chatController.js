const ChatMessage = require("../models/ChatMessage");
const User = require("../models/User");
const ballEvents = require("../events/ballEvents");
const { moderateChatMessage } = require("../services/geminiService");
// Save a new chat message
const sendMessage = async (req, res) => {
    try {
        const { message } = req.body;

        if (
           typeof message !== "string" ||
           !message.trim() ||
           message.trim().length > 500
        ) {
           return res.status(400).json({
               message: "Message must be between 1 and 500 characters"
           });
        }
        // Check message using AI moderation
        const moderationResult = await moderateChatMessage(message);

        if (moderationResult !== "ALLOW") {
            return res.status(400).json({
                message: "Your message was blocked by AI moderation because it violates chat guidelines."
            });
        }
        const user = await User.findById(req.user.userId);

        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }
        const newMessage = await ChatMessage.create({
            userId: req.user.userId,
            username: user.name,
            message: message.trim()
        });
        ballEvents.emit("chatMessage", newMessage);

        return res.status(201).json({
            message: "Chat message sent successfully",
            data: newMessage
        });
        } catch (error) {
            console.error("Send message error:", error.message);

            if (error.name === "ValidationError") {
               return res.status(400).json({
                   message: "Invalid chat message",
                   error: error.message
                });
            }

            return res.status(503).json({
                message: "Chat moderation service is temporarily unavailable. Please try again later."
            });
        }
    };

// Get chat history
const getMessages = async (req, res) => {
    try {
        const messages = await ChatMessage.find()
            .sort({ createdAt: 1 })
            .limit(100);

        return res.status(200).json({
            count: messages.length,
            messages
        });

    } catch (error) {
        return res.status(500).json({
            message: "Server error",
            error: error.message
        });
    }
};

module.exports = {
    sendMessage,
    getMessages
};