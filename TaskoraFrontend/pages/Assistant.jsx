import React, { useState, useRef, useEffect } from "react";
import axios from "axios";

const Assistant = () => {
  const [messages, setMessages] = useState([
    {
      sender: "bot",
      text: "👋 Hi! I'm your <strong>AgileAI Assistant</strong>. Ask me anything about your project, code, or ideas!",
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);

  // ✅ Load from environment (never hardcode API key!)
  const GEMINI_API_KEY = import.meta.env.VITE_GEMINI_API_KEY;

  // ✅ Latest Gemini model endpoint (still using Gemini API)
  const GEMINI_API_URL =
    "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=" +
    GEMINI_API_KEY;

  // ✅ Auto-scroll to newest message
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // ✅ Markdown-like formatting for interactive look
  const formatMessage = (text) => {
    let formatted = text
      .replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>") // **bold**
      .replace(/\*(.*?)\*/g, "<em>$1</em>") // *italic*
      .replace(/^### (.*$)/gim, "<h3>$1</h3>") // ### heading
      .replace(/^## (.*$)/gim, "<h2>$1</h2>") // ## heading
      .replace(/^# (.*$)/gim, "<h1>$1</h1>") // # heading
      .replace(/^- (.*$)/gim, "<li>$1</li>") // - list
      .replace(/^\* (.*$)/gim, "<li>$1</li>") // * list
      .replace(/\n/gim, "<br />"); // new lines

    // Wrap <li> in <ul>
    formatted = formatted.replace(/(<li>.*<\/li>)/gims, "<ul>$1</ul>");

    return formatted.trim();
  };

  // ✅ API call
  const getAIResponse = async (query) => {
    try {
      const res = await axios.post(GEMINI_API_URL, {
        contents: [{ parts: [{ text: query }] }],
      });

      const reply =
        res.data?.candidates?.[0]?.content?.parts?.[0]?.text ||
        "🤔 I’m not sure about that — could you rephrase?";
      return reply;
    } catch (error) {
      console.error("AgileAI API Error:", error.response || error.message);

      if (error.response?.status === 404) {
        return "⚠️ Model not found. Make sure the endpoint is correct.";
      }
      if (error.response?.status === 403) {
        return "🚫 Permission error. Ensure your AgileAI API key is active.";
      }
      return "❌ Unable to connect to AgileAI. Please try again later.";
    }
  };

  // ✅ Send message
  const handleSend = async () => {
    if (!input.trim()) return;

    const userMessage = { sender: "user", text: input };
    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setLoading(true);

    try {
      const aiReply = await getAIResponse(input);
      setMessages((prev) => [
        ...prev,
        { sender: "bot", text: formatMessage(aiReply) },
      ]);
    } finally {
      setLoading(false);
    }
  };

  // ✅ Handle Enter key
  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !loading) handleSend();
  };

  return (
    <div className="flex flex-col h-screen bg-gradient-to-b from-gray-50 to-gray-100 text-gray-800">
      {/* Header */}
      <header className="p-6 bg-white border-b border-gray-200 shadow-sm">
        <h1 className="text-3xl font-bold text-blue-600">🤖 AgileAI Assistant</h1>
        <p className="text-gray-600 text-sm mt-1">
          Ask me anything about your project, code, or productivity workflow.
        </p>
      </header>

      {/* Chat Window */}
      <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4 scrollbar-thin scrollbar-thumb-gray-300">
        {messages.map((msg, index) => (
          <div
            key={index}
            className={`flex ${
              msg.sender === "user" ? "justify-end" : "justify-start"
            }`}
          >
            <div
              className={`max-w-xs lg:max-w-md px-4 py-3 rounded-2xl text-sm whitespace-pre-wrap shadow-md prose prose-sm max-w-none ${
                msg.sender === "user"
                  ? "bg-blue-600 text-white rounded-br-none"
                  : "bg-gray-200 text-gray-800 rounded-bl-none"
              }`}
              dangerouslySetInnerHTML={{ __html: msg.text }}
            ></div>
          </div>
        ))}

        {/* Typing Indicator */}
        {loading && (
          <div className="flex justify-start">
            <div className="bg-gray-300 text-gray-800 px-4 py-3 rounded-2xl rounded-bl-none text-sm shadow-md animate-pulse">
              💭 AgileAI is thinking...
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input Bar */}
      <div className="p-4 bg-white border-t border-gray-200 flex items-center gap-3 shadow-lg">
        <input
          type="text"
          placeholder="Type your message..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          disabled={loading}
          className="flex-1 px-4 py-3 bg-gray-100 text-gray-800 rounded-full focus:outline-none focus:ring-2 focus:ring-blue-500 placeholder-gray-500 disabled:opacity-50 disabled:cursor-not-allowed transition"
        />
        <button
          onClick={handleSend}
          disabled={loading || !input.trim()}
          className={`px-6 py-3 rounded-full font-semibold transition-all ${
            loading || !input.trim()
              ? "bg-gray-400 text-gray-600 cursor-not-allowed opacity-60"
              : "bg-blue-600 text-white hover:bg-blue-700 active:scale-95"
          }`}
        >
          {loading ? "⏳" : "Send"}
        </button>
      </div>
    </div>
  );
};

export default Assistant;
