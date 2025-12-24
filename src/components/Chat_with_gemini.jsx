import { GoogleGenerativeAI } from "@google/generative-ai";
import { Html } from "@react-three/drei";
import { useCallback, useEffect, useRef, useState } from "react";

// Check if API key is available
if (!import.meta.env.VITE_GEMINI_API_KEY) {
  console.error(
    "Gemini API key is missing! Make sure VITE_GEMINI_API_KEY is set in your .env file."
  );
}

// Initialize the Gemini AI
const genAI = new GoogleGenerativeAI(import.meta.env.VITE_GEMINI_API_KEY);

const Chat = () => {
  const [position, setPosition] = useState({ x: 20, y: 20 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [isMinimized, setIsMinimized] = useState(false);
  const [isMaximized, setIsMaximized] = useState(false);
  const [isVisible, setIsVisible] = useState(true);
  const [messages, setMessages] = useState([]);
  const [inputValue, setInputValue] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [lastMessage, setLastMessage] = useState("Last message: Hi there!");
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    const updateSize = () => {
      if (isMaximized) {
        setPosition({ x: window.innerWidth / 4, y: 0 });
      }
    };
    updateSize();
    window.addEventListener("resize", updateSize);
    return () => window.removeEventListener("resize", updateSize);
  }, [isMaximized]);

  const handleMouseDown = useCallback(
    (e) => {
      if (isMaximized) return;
      e.preventDefault();
      e.stopPropagation();
      setIsDragging(true);
      setDragStart({
        x: e.clientX - position.x,
        y: e.clientY - position.y,
      });
    },
    [position, isMaximized]
  );

  const handleMouseMove = useCallback(
    (e) => {
      if (isDragging && !isMaximized) {
        e.preventDefault();
        e.stopPropagation();
        setPosition({
          x: e.clientX - dragStart.x,
          y: e.clientY - dragStart.y,
        });
      }
    },
    [isDragging, dragStart, isMaximized]
  );

  const handleMouseUp = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  }, []);

  const handleSendMessage = async () => {
    if (inputValue.trim() === "" || isLoading) return;

    const userMessage = inputValue.trim();
    setInputValue("");
    setMessages((prev) => [...prev, { text: userMessage, isUser: true }]);
    setIsLoading(true);

    try {
      const model = genAI.getGenerativeModel({
        model: "gemini-pro",
        generationConfig: {
          temperature: 0.7,
          maxOutputTokens: 2048,
        },
      });

      // Create a prompt that includes context about being an AI teaching assistant
      const prompt = `As an AI teaching assistant in a virtual classroom, ${userMessage}`;

      // Generate content with the prompt
      const result = await model.generateContent({
        contents: [
          {
            parts: [{ text: prompt }],
          },
        ],
      });

      const responseText = result.response.text();
      console.log("Gemini Response:", responseText); // Debug log

      if (responseText) {
        setMessages((prev) => [...prev, { text: responseText, isUser: false }]);
        setLastMessage(`Last message: ${responseText.substring(0, 50)}...`);
      } else {
        throw new Error("Empty response from Gemini");
      }
    } catch (error) {
      console.error("Detailed Error:", {
        message: error.message,
        name: error.name,
        stack: error.stack,
        details: error.details,
      });
      setMessages((prev) => [
        ...prev,
        {
          text:
            "Sorry, I encountered an error. Please try again. Error details: " +
            error.message,
          isUser: false,
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  if (!isVisible) {
    return (
      <Html position={[-5, -10, -50]} transform={false}>
        <button
          onClick={() => {
            setIsVisible(true);
            setIsMinimized(false);
            setIsMaximized(false);
          }}
          style={{
            position: "fixed",
            bottom: "20px",
            right: "20px",
            padding: "12px 24px",
            backgroundColor: "#2196F3",
            color: "white",
            border: "none",
            borderRadius: "24px",
            cursor: "pointer",
            boxShadow: "0 2px 8px rgba(0,0,0,0.2)",
            transition: "all 0.2s ease",
            zIndex: 1000,
            fontSize: "14px",
            fontWeight: "500",
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.transform = "scale(1.05)";
            e.currentTarget.style.backgroundColor = "#1976D2";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = "scale(1)";
            e.currentTarget.style.backgroundColor = "#2196F3";
          }}
        >
          Chat Now
        </button>
      </Html>
    );
  }

  return (
    <Html position={[-5, -10, -50]} transform={false}>
      <div
        className="chat-window"
        style={{
          transform: `translate(${position.x}px, ${position.y}px)`,
          cursor: isDragging ? "grabbing" : isMaximized ? "default" : "grab",
          position: "fixed",
          backgroundColor: "rgba(255, 255, 255, 0.95)",
          padding: isMinimized ? "10px 20px" : "15px",
          borderRadius: isMinimized ? "50px" : "16px",
          boxShadow: isDragging
            ? "0 8px 32px rgba(0,0,0,0.15)"
            : "0 4px 20px rgba(0,0,0,0.1)",
          userSelect: "none",
          touchAction: "none",
          zIndex: 1000,
          width: isMaximized ? "45vw" : isMinimized ? "auto" : "280px",
          height: isMaximized ? "100vh" : "auto",
          transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
          border: "1px solid rgba(0,0,0,0.1)",
          backdropFilter: "blur(10px)",
          overflow: "hidden",
          right: isMaximized ? "0" : "auto",
          top: isMaximized ? "0" : "auto",
        }}
        onMouseDown={!isMinimized ? handleMouseDown : undefined}
        onMouseMove={!isMinimized ? handleMouseMove : undefined}
        onMouseUp={!isMinimized ? handleMouseUp : undefined}
        onMouseLeave={!isMinimized ? handleMouseUp : undefined}
      >
        {/* Window Controls */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            marginBottom: isMinimized ? 0 : "10px",
            padding: "5px",
            borderBottom: isMinimized ? "none" : "1px solid rgba(0,0,0,0.1)",
          }}
        >
          <div
            onClick={(e) => {
              e.stopPropagation();
              setIsVisible(false);
            }}
            style={{
              width: "12px",
              height: "12px",
              borderRadius: "50%",
              backgroundColor: "#ff5f57",
              marginRight: "8px",
              cursor: "pointer",
              transition: "all 0.2s ease",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: "10px",
              color: "transparent",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = "scale(1.1)";
              e.currentTarget.style.color = "#881a1a";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = "scale(1)";
              e.currentTarget.style.color = "transparent";
            }}
            title="Close"
          >
            ✕
          </div>
          <div
            onClick={(e) => {
              e.stopPropagation();
              setIsMinimized(!isMinimized);
              if (isMaximized) setIsMaximized(false);
            }}
            style={{
              width: "12px",
              height: "12px",
              borderRadius: "50%",
              backgroundColor: "#ffbd2e",
              marginRight: "8px",
              cursor: "pointer",
              transition: "all 0.2s ease",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: "10px",
              color: "transparent",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = "scale(1.1)";
              e.currentTarget.style.color = "#704d14";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = "scale(1)";
              e.currentTarget.style.color = "transparent";
            }}
            title="Minimize"
          >
            −
          </div>
          <div
            onClick={(e) => {
              e.stopPropagation();
              setIsMaximized(!isMaximized);
              if (isMinimized) setIsMinimized(false);
            }}
            style={{
              width: "12px",
              height: "12px",
              borderRadius: "50%",
              backgroundColor: "#28c941",
              cursor: "pointer",
              transition: "all 0.2s ease",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: "10px",
              color: "transparent",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = "scale(1.1)";
              e.currentTarget.style.color = "#165820";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = "scale(1)";
              e.currentTarget.style.color = "transparent";
            }}
            title="Maximize"
          >
            +
          </div>
        </div>

        {isMinimized ? (
          <div
            style={{
              padding: "0 10px",
              whiteSpace: "nowrap",
              overflow: "hidden",
              textOverflow: "ellipsis",
              fontSize: "14px",
              color: "#666",
            }}
          >
            {lastMessage}
          </div>
        ) : (
          <>
            <div
              className="chat-messages"
              style={{
                height: isMaximized ? "calc(100vh - 120px)" : "300px",
                overflowY: "auto",
                marginBottom: "10px",
                padding: "10px",
                backgroundColor: "rgba(0,0,0,0.03)",
                borderRadius: "8px",
                display: "flex",
                flexDirection: "column",
                gap: "8px",
              }}
            >
              {messages.map((msg, index) => (
                <div
                  key={index}
                  style={{
                    alignSelf: msg.isUser ? "flex-end" : "flex-start",
                    maxWidth: "80%",
                    backgroundColor: msg.isUser ? "#007bff" : "#ffffff",
                    color: msg.isUser ? "#ffffff" : "#000000",
                    padding: "10px 15px",
                    borderRadius: "15px",
                    boxShadow: "0 1px 2px rgba(0,0,0,0.1)",
                    whiteSpace: "pre-wrap",
                    wordBreak: "break-word",
                  }}
                >
                  {msg.text}
                </div>
              ))}
              {isLoading && (
                <div
                  style={{
                    alignSelf: "flex-start",
                    backgroundColor: "#ffffff",
                    color: "#666666",
                    padding: "10px 15px",
                    borderRadius: "15px",
                    boxShadow: "0 1px 2px rgba(0,0,0,0.1)",
                  }}
                >
                  <div className="typing-indicator">
                    Thinking<span>.</span>
                    <span>.</span>
                    <span>.</span>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>
            <div
              className="chat-input"
              style={{
                display: "flex",
                gap: "8px",
                padding: isMaximized ? "10px" : "0",
              }}
              onMouseDown={(e) => e.stopPropagation()}
              onClick={(e) => e.stopPropagation()}
            >
              <input
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyPress={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    handleSendMessage();
                  }
                }}
                placeholder="Type your message..."
                onMouseDown={(e) => e.stopPropagation()}
                onClick={(e) => e.stopPropagation()}
                style={{
                  flex: 1,
                  padding: "8px 12px",
                  border: "1px solid rgba(0,0,0,0.1)",
                  borderRadius: "20px",
                  outline: "none",
                  fontSize: "14px",
                  transition: "all 0.2s ease",
                }}
              />
              <button
                onClick={handleSendMessage}
                disabled={isLoading || inputValue.trim() === ""}
                onMouseDown={(e) => e.stopPropagation()}
                style={{
                  background:
                    isLoading || inputValue.trim() === ""
                      ? "linear-gradient(45deg, #9e9e9e, #bdbdbd)"
                      : "linear-gradient(45deg, #2196F3, #00BCD4)",
                  border: "none",
                  borderRadius: "50%",
                  width: "36px",
                  height: "36px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: "white",
                  cursor:
                    isLoading || inputValue.trim() === ""
                      ? "not-allowed"
                      : "pointer",
                  transition: "all 0.2s ease",
                  boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
                }}
                onMouseEnter={(e) => {
                  if (!isLoading && inputValue.trim() !== "") {
                    e.currentTarget.style.transform = "scale(1.05)";
                    e.currentTarget.style.boxShadow =
                      "0 4px 12px rgba(0,0,0,0.2)";
                  }
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = "scale(1)";
                  e.currentTarget.style.boxShadow = "0 2px 8px rgba(0,0,0,0.1)";
                }}
              >
                ➤
              </button>
            </div>
          </>
        )}
      </div>
    </Html>
  );
};

export default Chat;
