const { GoogleGenAI } = require("@google/genai");
require("dotenv").config();

const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY
});

async function askGemini(documentText, question) {

    const prompt = `
    You are DocuMind, an AI document assistant.

    Answer the user's question using only the document content below.

    If the answer is not available in the document,
    clearly say that the information is not available.

    DOCUMENT:
    ${documentText}

    USER QUESTION:
    ${question}
    `;

   const response = await ai.models.generateContent({
    model: "gemini-3.5-flash-lite",
    contents: prompt
});

    return response.text;
}

module.exports = askGemini;