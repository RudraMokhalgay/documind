
const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:5000";

export const uploadDocument = async (file) => {
  const formData = new FormData();
  formData.append("file", file);

  const response = await fetch(`${API_BASE_URL}/api/upload`, {
    method: "POST",
    body: formData,
  });

  if (!response.ok) {
    throw new Error("Document upload failed");
  }

  return await response.json();
};

export const askQuestion = async (
  documentId,
  question,
  language = "English"
) => {
  const response = await fetch(`${API_BASE_URL}/api/ask`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      documentId,
      question,
      language,
    }),
  });

  if (!response.ok) {
    throw new Error("Unable to get AI response");
  }

  return await response.json();
};

export const getDocumentInsights = async (documentId) => {
  const response = await fetch(
    `${API_BASE_URL}/api/insights`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ documentId }),
    }
  );

  if (!response.ok) {
    throw new Error("Unable to fetch document insights");
  }

  return await response.json();
};
