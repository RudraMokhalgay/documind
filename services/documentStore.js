const documents = new Map();

// Store document text
function saveDocument(id, text) {
    documents.set(id, text);
}

// Get document text
function getDocument(id) {
    return documents.get(id);
}

// Delete document
function deleteDocument(id) {
    documents.delete(id);
}

module.exports = {
    saveDocument,
    getDocument,
    deleteDocument
};