import { GoogleGenerativeAI } from "@google/generative-ai";
import { Html } from "@react-three/drei";
import { useCallback, useEffect, useRef, useState } from "react";

const Chat = () => {
  // Initialize Gemini AI client
  if (!import.meta.env.VITE_GEMINI_API_KEY) {
    console.error("Missing Gemini API key in .env file");
    throw new Error("Gemini API key is required");
  }

  const genAI = new GoogleGenerativeAI(import.meta.env.VITE_GEMINI_API_KEY);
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
      const maxRetries = 3;
      let retryCount = 0;
      let lastError = null;
      let responseText = null;

      while (retryCount < maxRetries) {
        try {
          // Get the generative model and start chat
          const model = genAI.getGenerativeModel({ model: "gemini-1.0-pro" });

          // Start a chat
          const chat = model.startChat({
            history: [
              {
                role: "user",
                parts:
                  "You are a helpful AI teaching assistant in a virtual classroom environment. Be informative, engaging, and supportive.",
              },
              {
                role: "assistant",
                parts:
                  "I understand that I am an AI teaching assistant in a virtual classroom. I will be informative, engaging, and supportive in our interactions.",
              },
            ],
            generationConfig: {
              temperature: 0.7,
              maxOutputTokens: 150,
            },
          });

          // Generate the response
          const result = await chat.sendMessage(userMessage);
          const response = await result.response;
          responseText = response.text;
          break; // Success, exit retry loop
        } catch (err) {
          lastError = err;
          console.error(`Attempt ${retryCount + 1} failed:`, err.message);

          if (err.status === 429) {
            // Rate limit error - wait and retry
            const waitTime = Math.pow(2, retryCount) * 1000;
            await new Promise((resolve) => setTimeout(resolve, waitTime));
            retryCount++;
            continue;
          }
          // If it's not a rate limit error, throw it immediately
          throw err;
        }
      }

      if (lastError && !responseText) {
        throw lastError;
      }

      console.log("Response from OpenAI:", responseText);
      setMessages((prev) => [...prev, { text: responseText, isUser: false }]);
      setLastMessage(`Last message: ${responseText.substring(0, 50)}...`);
      console.error("Error details:", error);
      let errorMessage = "Sorry, I encountered an error. Please try again.";

      if (error.status === 429) {
        errorMessage +=
          " (Rate limit exceeded. Please wait a moment before trying again.)";
      } else if (error.message) {
        errorMessage += " Error: " + error.message;
      }

      setMessages((prev) => [
        ...prev,
        {
          text: errorMessage,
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
