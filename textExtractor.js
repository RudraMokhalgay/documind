const pdfParse = require("pdf-parse");

async function extractText(file) {

    // Check if uploaded file is PDF
    if (file.mimetype === "application/pdf") {

        const result = await pdfParse(file.buffer);

        return result.text;
    }

    // Check if uploaded file is TXT
    if (file.mimetype === "text/plain") {

        return file.buffer.toString("utf-8");
    }

    throw new Error("Unsupported file type");
}

module.exports = extractText;