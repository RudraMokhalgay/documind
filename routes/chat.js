const express = require("express");
const askGemini = require("../gemini");

const { getDocument } = require("../services/documentStore");

const router = express.Router();

router.post("/", async (req, res) => {

    try {

        const { documentId, question } = req.body;

        // Check whether document ID and question are provided
        if (!documentId || !question) {
            return res.status(400).json({
                message: "Document ID and question are required"
            });
        }

        // Get document text from storage
        const documentText = getDocument(documentId);

        if (!documentText) {
            return res.status(404).json({
                message: "Document not found. Please upload again."
            });
        }

        // Send document text and question to Gemini
        const answer = await askGemini(documentText, question);

        res.status(200).json({
            message: "Answer generated successfully",
            answer: answer
        });

    } catch (error) {
    console.log("CHAT ERROR:", error);

    res.status(500).json({
        message: "Something went wrong",
        error: error.message
    });
}

});

module.exports = router;