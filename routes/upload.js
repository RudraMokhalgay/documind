
const express = require("express");
const multer = require("multer");
const { saveDocument } = require("../services/documentStore");
const { randomUUID } = require("crypto");
const extractText = require("../textExtractor");

const router = express.Router();

const storage = multer.memoryStorage();

const upload = multer({
    storage: storage,
    limits: {
        fileSize: 5 * 1024 * 1024
    }
});

router.post("/", upload.single("file"), async (req, res) => {

    try {

        if (!req.file) {
            return res.status(400).json({
                message: "Please upload a file"
            });
        }

        const allowedTypes = [
            "application/pdf",
            "text/plain"
        ];

        if (!allowedTypes.includes(req.file.mimetype)) {
            return res.status(400).json({
                message: "Only PDF and TXT files are allowed"
            });
        }

        // Extract text from uploaded file
        const extractedText = await extractText(req.file);

        if (!extractedText.trim()) {
            return res.status(400).json({
                message: "No readable text found in the file"
            });
        }

       const documentId = randomUUID();

// Save extracted text
saveDocument(documentId, extractedText);

res.status(200).json({
    message: "File uploaded and text extracted successfully",
    documentId: documentId,
    filename: req.file.originalname
});

    } catch (error) {

        console.log(error);

        res.status(500).json({
            message: "Error extracting text"
        });
    }

});

module.exports = router;