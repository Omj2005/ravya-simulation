import { Html } from "@react-three/drei";
import { useCallback, useEffect, useState } from "react";

const Chat = () => {
  // Animation duration in milliseconds
  const ANIMATION_DURATION = 300;
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [isMinimized, setIsMinimized] = useState(false);
  const [isMaximized, setIsMaximized] = useState(false);
  const [isVisible, setIsVisible] = useState(true);
  const [lastMessage, setLastMessage] = useState("No recent messages");

  useEffect(() => {
    const updateSize = () => {
      if (isMaximized) {
        setPosition({ x: window.innerWidth / 4, y: 0 });
      }
    };
    window.addEventListener("resize", updateSize);
    return () => window.removeEventListener("resize", updateSize);
  }, [isMaximized]);

  const handleMouseDown = useCallback(
    (e) => {
      e.preventDefault();
      e.stopPropagation();
      setIsDragging(true);
      setDragStart({
        x: e.clientX - position.x,
        y: e.clientY - position.y,
      });
    },
    [position]
  );

  const handleMouseMove = useCallback(
    (e) => {
      if (isDragging) {
        e.preventDefault();
        e.stopPropagation();
        setPosition({
          x: e.clientX - dragStart.x,
          y: e.clientY - dragStart.y,
        });
      }
    },
    [isDragging, dragStart]
  );

  const handleMouseUp = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  }, []);

  if (!isVisible) {
    return (
      <Html position={[-5, -10, -50]} transform={false}>
        <button
          onClick={() => setIsVisible(true)}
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
            transition: "transform 0.2s ease",
            zIndex: 1000,
          }}
          onMouseEnter={(e) =>
            (e.currentTarget.style.transform = "scale(1.05)")
          }
          onMouseLeave={(e) => (e.currentTarget.style.transform = "scale(1)")}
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
          cursor: isDragging ? "grabbing" : "grab",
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
        }}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            marginBottom: isMinimized ? 0 : "10px",
            padding: "5px",
            borderBottom: isMinimized ? "none" : "1px solid rgba(0,0,0,0.1)",
            cursor: "grab",
          }}
        >
          <div
            onClick={(e) => {
              e.stopPropagation();
              setIsVisible(false);
            }}
            style={{
              width: "8px",
              height: "8px",
              borderRadius: "50%",
              backgroundColor: "#ff5f57",
              marginRight: "6px",
              cursor: "pointer",
              transition: "transform 0.2s ease",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = "scale(1.2)";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = "scale(1)";
            }}
            title="Close"
          />
          <div
            onClick={(e) => {
              e.stopPropagation();
              setIsMinimized(!isMinimized);
            }}
            style={{
              width: "8px",
              height: "8px",
              borderRadius: "50%",
              backgroundColor: "#ffbd2e",
              marginRight: "6px",
              cursor: "pointer",
              transition: "transform 0.2s ease",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = "scale(1.2)";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = "scale(1)";
            }}
            title="Minimize"
          />
          <div
            onClick={(e) => {
              e.stopPropagation();
              setIsMaximized(!isMaximized);
              if (!isMaximized) {
                setPosition({ x: window.innerWidth / 4, y: 0 });
              }
            }}
            style={{
              width: "8px",
              height: "8px",
              borderRadius: "50%",
              backgroundColor: "#28c941",
              cursor: "pointer",
              transition: "transform 0.2s ease",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = "scale(1.2)";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = "scale(1)";
            }}
            title="Maximize"
          />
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
                height: isMaximized ? "calc(100vh - 120px)" : "200px",
                overflowY: "auto",
                marginBottom: "10px",
                padding: "10px",
                backgroundColor: "rgba(0,0,0,0.03)",
                borderRadius: "8px",
              }}
            />
            <div
              className="chat-input"
              style={{
                display: "flex",
                gap: "8px",
              }}
            >
              <input
                type="text"
                placeholder="Type your message..."
                onMouseDown={(e) => e.stopPropagation()}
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
                onMouseDown={(e) => e.stopPropagation()}
                style={{
                  background: "linear-gradient(45deg, #2196F3, #00BCD4)",
                  border: "none",
                  borderRadius: "50%",
                  width: "36px",
                  height: "36px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: "white",
                  cursor: "pointer",
                  transition: "all 0.2s ease",
                  boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = "scale(1.05)";
                  e.currentTarget.style.boxShadow =
                    "0 4px 12px rgba(0,0,0,0.2)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = "scale(1)";
                  e.currentTarget.style.boxShadow = "0 2px 8px rgba(0,0,0,0.1)";
                }}
              >
                🎤
              </button>
            </div>
          </>
        )}
      </div>
    </Html>
  );
};

export default Chat;
