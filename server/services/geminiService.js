const { GoogleGenAI } = require("@google/genai");

const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY
});

// 1. Generate AI cricket commentary
const generateCommentary = async (prompt) => {
    try {
        const response = await ai.models.generateContent({
            model: "gemini-3.5-flash-lite",
            contents: prompt
        });

        return response.text;

    } catch (error) {
        console.error("Gemini API error:", error.message);
        throw error;
    }
};

// 2. Moderate fan chat messages using AI
const moderateChatMessage = async (message) => {
    try {
        const response = await ai.models.generateContent({
            model: "gemini-3.5-flash-lite",
            contents: `
                You are an AI chat moderator for a cricket fan community.

                Check the following message for:
                - Hate speech
                - Harassment or bullying
                - Threats or violent abuse
                - Sexually explicit content
                - Serious personal attacks

                Return ONLY one word:
                ALLOW if the message is acceptable.
                BLOCK if the message violates these rules.

                Message: ${message}
            `
        });

        return response.text.trim().toUpperCase();

    } catch (error) {
        console.error("Chat moderation error:", error.message);
        throw error;
    }
};

// Export both AI functions
module.exports = {
    generateCommentary,
    moderateChatMessage
};
