
import { useState } from "react";
import "./App.css";

function App() {
  const [messages, setMessages] = useState([]);
  const [question, setQuestion] = useState("");
  const [fileName, setFileName] = useState("");
  const [uploadStatus, setUploadStatus] = useState("");
  const [loading, setLoading] = useState(false);

  // Upload PDF or TXT
  async function uploadDocument(e) {
    const file = e.target.files[0];

    if (!file) return;

    setFileName(file.name);
    setUploadStatus("Uploading...");
    setLoading(true);

    const formData = new FormData();

    formData.append("document", file);

    try {
      const response = await fetch(
        "http://localhost:4000/upload",
        {
          method: "POST",
          body: formData
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message);
      }

      setUploadStatus("Uploaded successfully!");

    } catch (error) {
      console.log(error);
      setUploadStatus(error.message);
    } finally {
      setLoading(false);
      e.target.value = "";
    }
  }

  // Send message
  function sendMessage() {
    if (!question.trim()) return;

    const newMessage = {
      role: "user",
      text: question
    };

    setMessages((prev) => [...prev, newMessage]);

    setQuestion("");
  }

  // Voice input
  function startVoice() {
    const SpeechRecognition =
      window.SpeechRecognition ||
      window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      alert("Your browser does not support voice recognition.");
      return;
    }

    const recognition = new SpeechRecognition();

    recognition.lang = "en-IN";
    recognition.interimResults = false;

    recognition.onresult = (event) => {
      const voiceText = event.results[0][0].transcript;

      setQuestion((prev) =>
        prev ? prev + " " + voiceText : voiceText
      );
    };

    recognition.onerror = () => {
      alert("Voice recognition failed. Please try again.");
    };

    recognition.start();
  }

  // Speak AI response
  function speakMessage(text) {
    window.speechSynthesis.cancel();

    const speech = new SpeechSynthesisUtterance(text);

    speech.lang = "en-IN";

    window.speechSynthesis.speak(speech);
  }

  // Stop speaking
  function stopSpeaking() {
    window.speechSynthesis.cancel();
  }

  // Start new chat
  function newChat() {
    setMessages([]);
    setQuestion("");
    window.speechSynthesis.cancel();
  }

  return (
    <div className="app">

      {/* Sidebar */}
      <aside className="sidebar">

        <h2>DocuAI</h2>

        <button className="new-chat" onClick={newChat}>
          + New Chat
        </button>

        <h4>Documents</h4>

        <label className="upload">
          📁 Upload PDF / TXT

          <input
            type="file"
            accept=".pdf,.txt"
            onChange={uploadDocument}
          />
        </label>

        {fileName && (
          <div className="file-info">
            <p>📄 {fileName}</p>
            <small>{uploadStatus}</small>
          </div>
        )}

        {loading && <p className="loading">Uploading...</p>}

        <h4 className="recent-title">Recent Chats</h4>

        <p>Resume Analysis</p>
        <p>Meeting Summary</p>

      </aside>

      {/* Main Chat */}
      <main className="chat-container">

        <header className="chat-header">
          <h3>Document Assistant</h3>
          <span>Ask anything about your document</span>
        </header>

        {/* Messages */}
        <div className="messages">

          {messages.length === 0 && (
            <div className="welcome">
              <h1>How can I help you?</h1>
              <p>Upload a document and start asking questions.</p>

              <div className="suggestions">
                <div>Summarize my document</div>
                <div>Find important information</div>
                <div>Extract action items</div>
              </div>
            </div>
          )}

          {messages.map((msg, index) => (
            <div
              key={index}
              className={`message ${msg.role}`}
            >

              <p>{msg.text}</p>

              {msg.role === "assistant" && (
                <div className="speech-buttons">
                  <button
                    onClick={() => speakMessage(msg.text)}
                  >
                    🔊 Listen
                  </button>

                  <button onClick={stopSpeaking}>
                    ⏹ Stop
                  </button>
                </div>
              )}

            </div>
          ))}

        </div>

        {/* Input area */}
        <div className="input-area">

          <input
            type="text"
            placeholder="Ask something about your document..."
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") sendMessage();
            }}
          />

          <button
            className="mic-button"
            onClick={startVoice}
            title="Speak your question"
          >
            🎤
          </button>

          <button
            className="send-button"
            onClick={sendMessage}
          >
            ➤
          </button>

        </div>

      </main>
    </div>
  );
}

export default App;
