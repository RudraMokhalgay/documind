
import React, { useRef, useState } from "react";
import { uploadDocument } from "../services/api";
import "../styles/Upload.css";

function DocumentUpload({ onUploadSuccess }) {
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const fileInputRef = useRef(null);

  // Validate selected file
  const handleFile = (selectedFile) => {
    setError("");
    setSuccess("");

    if (!selectedFile) return;

    const extension = selectedFile.name
      .split(".")
      .pop()
      .toLowerCase();

    if (!["pdf", "txt"].includes(extension)) {
      setError("Only PDF and TXT files are allowed.");
      return;
    }

    if (selectedFile.size > 10 * 1024 * 1024) {
      setError("File size must be less than 10 MB.");
      return;
    }

    setFile(selectedFile);
  };

  // Drag and drop
  const handleDrop = (e) => {
    e.preventDefault();
    setDragging(false);

    const selectedFile = e.dataTransfer.files[0];
    handleFile(selectedFile);
  };

  // Upload document
  const handleUpload = async () => {
    if (!file) return;

    setLoading(true);
    setError("");
    setSuccess("");

    try {
      const data = await uploadDocument(file);

      setSuccess("Document uploaded successfully!");

      onUploadSuccess(data);

      setFile(null);

      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }

    } catch (err) {
      setError(err.message || "Upload failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="upload-container">

      <div
        className={`upload-box ${dragging ? "dragging" : ""}`}
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
      >
        <div className="upload-icon">📄</div>

        <h3>Upload Your Document</h3>

        <p>Drag and drop your PDF or TXT file here</p>

        <button
          type="button"
          onClick={() => fileInputRef.current.click()}
          disabled={loading}
        >
          Browse Files
        </button>

        <input
          ref={fileInputRef}
          type="file"
          accept=".pdf,.txt"
          hidden
          onChange={(e) => {
            handleFile(e.target.files[0]);
            e.target.value = "";
          }}
        />

        <small>Supported formats: PDF, TXT | Max size: 10 MB</small>
      </div>

      {file && (
        <div className="selected-file">
          <span>📎 {file.name}</span>

          <span>
            {(file.size / 1024).toFixed(2)} KB
          </span>

          <button
            type="button"
            onClick={() => setFile(null)}
            disabled={loading}
          >
            Remove
          </button>
        </div>
      )}

      {error && <p className="error-message">{error}</p>}

      {success && <p className="success-message">{success}</p>}

      <button
        className="upload-button"
        onClick={handleUpload}
        disabled={!file || loading}
      >
        {loading ? "Uploading..." : "Upload Document"}
      </button>

    </div>
  );
}

export default DocumentUpload;
