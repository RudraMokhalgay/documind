
import { useEffect, useRef, useState } from "react";
import "./App.css";

const SpeechRecognition =
  window.SpeechRecognition || window.webkitSpeechRecognition;

const languageCodes = {
  English: "en-IN",
  Hindi: "hi-IN",
  Telugu: "te-IN"
};

function App() {
  const [selectedFile, setSelectedFile] = useState(null);
  const [question, setQuestion] = useState("");
  const [language, setLanguage] = useState("English");
  const [incognito, setIncognito] = useState(false);
  const [listening, setListening] = useState(false);
  const [messages, setMessages] = useState([
    {
      role: "ai",
      text: "Hello! Welcome to DocuMind. Upload a document and ask me questions."
    }
  ]);
  

  const [history, setHistory] = useState(() => {
    try {
      const savedHistory = localStorage.getItem("documind-history");
      return savedHistory ? JSON.parse(savedHistory) : [];
    } catch (error) {
      console.error("Error loading chat history:", error);
      return [];
    }
  });

  useEffect(() => {
    if (!incognito) {
      localStorage.setItem(
        "documind-history",
        JSON.stringify(history)
      );
    }
  }, [history, incognito]);

  const [activeView, setActiveView] = useState("chat");
  const [speechStatus, setSpeechStatus] = useState("");

  const fileInputRef = useRef(null);
  const recognitionRef = useRef(null);

  // Load previous chat history
  // useEffect(() => {
  //   if (!incognito) {
  //     const savedHistory = localStorage.getItem("documind-history");

  //     if (savedHistory) {
  //       try {
  //         setHistory(JSON.parse(savedHistory));
  //       } catch {
  //         setHistory([]);
  //       }
  //     }
  //   }
  // }, []);

  // Save chat history unless Incognito Mode is enabled
  useEffect(() => {
    if (!incognito) {
      localStorage.setItem(
        "documind-history",
        JSON.stringify(history)
      );
    }
  }, [history, incognito]);

  // Stop microphone when component closes
  useEffect(() => {
    return () => {
      recognitionRef.current?.stop();
      window.speechSynthesis?.cancel();
    };
  }, []);

  // Upload and validate document
  const handleFileChange = (event) => {
    const file = event.target.files[0];

    if (!file) return;

    const extension = file.name
      .substring(file.name.lastIndexOf("."))
      .toLowerCase();

    const validExtensions = [".pdf", ".txt"];
    const validTypes = ["application/pdf", "text/plain"];

    if (
      !validExtensions.includes(extension) ||
      !validTypes.includes(file.type)
    ) {
      alert("Please select a valid PDF or TXT file.");
      event.target.value = "";
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      alert("File size must not exceed 10 MB.");
      event.target.value = "";
      return;
    }

    setSelectedFile(file);
    setActiveView("chat");
  };

  // Send a chat message
  
  const handleSend = () => {
    if (!question.trim()) {
      alert("Please enter a question.");
      return;
    }

    const userMessage = {
      role: "user",
      text: question.trim()
    };

    let aiMessage;

    if (selectedFile) {
      aiMessage = {
        role: "ai",
        text: `Your question about "${selectedFile.name}" has been received! Document-based AI answers will be available after connecting the backend.`
      };
    } else {
      aiMessage = {
        role: "ai",
        text: `Hello! You asked: "${question.trim()}". I can answer general questions without a document. Once the AI backend is connected, I'll provide intelligent answers to your questions.`
      };
    }

    const updatedMessages = [
      ...messages,
      userMessage,
      aiMessage
    ];

    setMessages(updatedMessages);
    setQuestion("");

    if (!incognito) {
      setHistory((previous) => [
        ...previous,
        {
          id: Date.now(),
          title: userMessage.text,
          messages: updatedMessages,
          date: new Date().toLocaleString()
        }
      ]);
    }
  };


  // Start or stop microphone
  const handleVoiceInput = () => {
    if (!SpeechRecognition) {
      alert(
        "Speech recognition is not supported in this browser. Please try Google Chrome."
      );
      return;
    }

    if (listening) {
      recognitionRef.current?.stop();
      setListening(false);
      return;
    }

    const recognition = new SpeechRecognition();

    recognition.lang = languageCodes[language] || "en-IN";
    recognition.continuous = false;
    recognition.interimResults = true;

    recognition.onstart = () => {
      setListening(true);
      setSpeechStatus("Listening... Speak now.");
    };

    recognition.onresult = (event) => {
      let transcript = "";

      for (
        let i = event.resultIndex;
        i < event.results.length;
        i++
      ) {
        transcript += event.results[i][0].transcript;
      }

      setQuestion(transcript);
    };

    recognition.onerror = (event) => {
      setSpeechStatus("Microphone error: " + event.error);
      setListening(false);
    };

    recognition.onend = () => {
      setListening(false);
      setSpeechStatus("");
    };

    recognitionRef.current = recognition;

    try {
      recognition.start();
    } catch (error) {
      setListening(false);
      setSpeechStatus("Could not start microphone.");
    }
  };

  // Speak the latest AI response
  const speakAnswer = () => {
    const lastAIMessage = [...messages]
      .reverse()
      .find((message) => message.role === "ai");

    if (!lastAIMessage) {
      alert("There is no AI response to read.");
      return;
    }

    window.speechSynthesis.cancel();

    const speech = new SpeechSynthesisUtterance(
      lastAIMessage.text
    );

    speech.lang = languageCodes[language] || "en-IN";
    speech.rate = 1;
    speech.pitch = 1;

    speech.onstart = () => setSpeechStatus("Speaking...");
    speech.onend = () => setSpeechStatus("");
    speech.onerror = () => setSpeechStatus("Speech playback error.");

    window.speechSynthesis.speak(speech);
  };

  const pauseSpeech = () => {
    window.speechSynthesis.pause();
    setSpeechStatus("Speech paused.");
  };

  const resumeSpeech = () => {
    window.speechSynthesis.resume();
    setSpeechStatus("Speaking...");
  };

  const stopSpeech = () => {
    window.speechSynthesis.cancel();
    setSpeechStatus("");
  };

  // Start a new conversation
  const handleNewChat = () => {
    window.speechSynthesis.cancel();
    recognitionRef.current?.stop();

    setMessages([
      {
        role: "ai",
        text: "Hello! Upload a document and ask me questions."
      }
    ]);

    setQuestion("");
    setSelectedFile(null);
    setListening(false);
    setActiveView("chat");

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  // Open an older conversation
  const openHistory = (chat) => {
    setMessages(chat.messages);
    setActiveView("chat");
    setSelectedFile(null);
  };

  return (
    <div className="app">

      {/* SIDEBAR */}
      
      <aside className="sidebar">
        <h2 className="logo">DocuMind</h2>

        <button className="new-chat" onClick={handleNewChat}>
          + New Chat
        </button>

        <div className="sidebar-menu">
          <p>Workspace </p>

          <button onClick={() => setActiveView("documents")}>
            📄 Documents
          </button>

          <button onClick={() => setActiveView("settings")}>
            ⚙️ Settings
          </button>
        </div>

        {/* CHAT HISTORY IN SIDEBAR */}
        {/* <div className="history-sidebar">
          <p className="history-title">YOUR CHATS</p>

          {incognito ? (
            <p className="empty-history">
              History is disabled in Incognito Mode.
            </p>
          ) : history.length === 0 ? (
            <p className="empty-history">
              No conversations yet.
            </p>
          ) : (
            history.slice().reverse().map((chat) => (
              <button
                className="history-sidebar-item"
                key={chat.id}
                onClick={() => openHistory(chat)}
                title={chat.title}
              >
                💬 {chat.title}
              </button>
            ))
          )}
        </div> */}

        <div className="history-sidebar">
          <h3>Recent Chats</h3>

          {incognito ? (
            <p className="empty-history">
              History is hidden in Incognito mode.
            </p>
          ) : history.length > 0 ? (
            history.slice().reverse().map((chat) => (
              <button
                key={chat.id}
                className="history-sidebar-item"
                onClick={() => openHistory(chat)}
              >
                {chat.title}
              </button>
            ))
          ) : (
            <p className="empty-history">
              No previous chats yet.
            </p>
          )}
        </div>

        <div className="sidebar-bottom">
          <p>Language</p>

          <select
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
          >
            <option value="English">English</option>
            <option value="Hindi">Hindi</option>
            <option value="Telugu">Telugu</option>
          </select>

          <label className="incognito-label">
            <input
              type="checkbox"
              checked={incognito}
              onChange={(e) => setIncognito(e.target.checked)}
            />
            Incognito Mode
          </label>
        </div>
      </aside>


      {/* MAIN CONTENT */}
      <main className="main-content">

        <header className="topbar">
          <h3>AI Document Assistant</h3>
          <span>{incognito ? "🔒 Private Session" : "● Online"}</span>
        </header>

        {activeView === "history" ? (
          <section className="chat-section">
            <h2>Chat History</h2>

            {incognito ? (
              <p>Chat history is disabled in Incognito Mode.</p>
            ) : history.length === 0 ? (
              <p>No previous conversations found.</p>
            ) : (
              history.map((chat) => (
                <button
                  className="history-item"
                  key={chat.id}
                  onClick={() => openHistory(chat)}
                >
                  {chat.title}
                  <small>{chat.date}</small>
                </button>
              ))
            )}
          </section>
        ) : activeView === "documents" ? (
          <section className="chat-section">
            <h2>Uploaded Documents</h2>
            {selectedFile ? (
              <p>📄 {selectedFile.name}</p>
            ) : (
              <p>No document selected. Upload a document to get started.</p>
            )}
            <button
              className="upload-button"
              onClick={() => fileInputRef.current?.click()}
            >
              Browse Files
            </button>
          </section>
        ) : activeView === "settings" ? (
          <section className="chat-section">
            <h2>Settings</h2>
            <p>Choose your preferred language from the sidebar.</p>
            <p>Incognito Mode: {incognito ? "Enabled" : "Disabled"}</p>
            <button className="upload-button" onClick={handleNewChat}>
              Start New Chat
            </button>
          </section>
        ) : (
          <>
            <section className="welcome">
              <h1>Welcome to DocuMind 👋</h1>
              <p>
                Upload your documents and get intelligent answers instantly.
              </p>
            </section>

            {/* UPLOAD */}
            

            {/* CHAT */}
            <section className="chat-section">
              <div className="chat-heading">
                <h2>Ask Your Document</h2>
                <p>Start a conversation with your document.</p>
              </div>

              <div className="chat-messages">
                {messages.map((message, index) => (
                  <div
                    key={index}
                    className={
                      message.role === "user"
                        ? "user-message"
                        : "ai-message"
                    }
                  >
                    {message.text}

                    {message.role === "ai" && (
                      <div className="voice-controls">
                        <button onClick={speakAnswer} title="Play">
                          ▶ Play
                        </button>
                        <button onClick={pauseSpeech} title="Pause">
                          ⏸ Pause
                        </button>
                        <button onClick={resumeSpeech} title="Resume">
                          ▶ Resume
                        </button>
                        <button onClick={stopSpeech} title="Stop">
                          ⏹ Stop
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>

              
              <div className="chat-input">

                {/* Hidden file input */}
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".pdf,.txt,application/pdf,text/plain"
                  hidden
                  onChange={handleFileChange}
                />

                {/* Browse file button */}
                <button
                  className="attach-button"
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  title="Upload PDF or TXT"
                >
                  📎
                </button>

                {/* Question input */}
                <input
                  type="text"
                  placeholder="Ask anything..."
                  value={question}
                  onChange={(e) => setQuestion(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") handleSend();
                  }}
                />

                
                
              {/* Microphone button */}
              <button
                className={listening ? "whatsapp-mic listening" : "whatsapp-mic"}
                onClick={handleVoiceInput}
                title="Speak your question"
              >
                <svg
                  viewBox="0 0 24 24"
                  width="23"
                  height="23"
                  fill="currentColor"
                >
                  <path d="M12 14a3 3 0 0 0 3-3V5a3 3 0 0 0-6 0v6a3 3 0 0 0 3 3zm5-3a5 5 0 0 1-10 0H5a7 7 0 0 0 6 6.93V21h2v-3.07A7 7 0 0 0 19 11h-2z"/>
                </svg>
              </button>

              {/* Send button */}
              <button
                className="whatsapp-send"
                onClick={handleSend}
                title="Send message"
              >
                <svg
                  viewBox="0 0 24 24"
                  width="22"
                  height="22"
                  fill="currentColor"
                >
                  <path d="M2.01 21 23 12 2.01 3 2 10l15 2-15 2z"/>
                </svg>
              </button>


              </div>

              {/* Selected document display */}
              {selectedFile && (
                <div className="selected-file">
                  📄 {selectedFile.name}
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedFile(null);
                      if (fileInputRef.current) {
                        fileInputRef.current.value = "";
                      }
                    }}
                    title="Remove file"
                  >
                    ✕
                  </button>
                </div>
              )}


              {speechStatus && (
                <p className="speech-status">{speechStatus}</p>
              )}
            </section>
          </>
        )}
      </main>
    </div>
  );
}

export default App;
