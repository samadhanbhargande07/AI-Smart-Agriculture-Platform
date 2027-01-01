
import React, { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

import chatbotBg from "../assets/chatbot-bg.jpg";

// =========================================================
// API URL
// =========================================================

const API_URL = "http://127.0.0.1:8000/api/chatbot";

// =========================================================
// CHATBOT
// =========================================================

export default function Chatbot() {

  const navigate = useNavigate();

  // =======================================================
  // STATES
  // =======================================================

  const [messages, setMessages] = useState([
    {
      role: "assistant",
      content:
        "Hello! I'm an AI Agriculture Expert. How can I assist you with your agriculture-related questions today? You can ask me about crops, soil, fertilizers, diseases, irrigation, farming or agriculture projects.",
    },
  ]);

  const [input, setInput] = useState("");

  const [selectedImage, setSelectedImage] = useState(null);

  const [imagePreview, setImagePreview] = useState(null);

  const [loading, setLoading] = useState(false);

  const chatEndRef = useRef(null);

  const fileInputRef = useRef(null);

  // =======================================================
  // AUTO SCROLL
  // =======================================================

  useEffect(() => {

    chatEndRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "end",
    });

  }, [messages, loading]);

  // =======================================================
  // IMAGE SELECT
  // =======================================================

  const handleImageSelect = (e) => {

    const file = e.target.files?.[0];

    if (!file) {
      return;
    }

    if (!file.type.startsWith("image/")) {

      alert("Please select an image file.");

      return;
    }

    // Maximum 10 MB
    if (file.size > 10 * 1024 * 1024) {

      alert("Image size must be less than 10 MB.");

      return;
    }

    setSelectedImage(file);

    const preview = URL.createObjectURL(file);

    setImagePreview(preview);
  };

  // =======================================================
  // REMOVE IMAGE
  // =======================================================

  const removeImage = () => {

    if (imagePreview) {

      URL.revokeObjectURL(imagePreview);
    }

    setSelectedImage(null);

    setImagePreview(null);

    if (fileInputRef.current) {

      fileInputRef.current.value = "";
    }
  };

  // =======================================================
  // CLEAN RESPONSE
  // =======================================================

  const cleanResponse = (text) => {

    if (!text) {

      return "Sorry, I couldn't generate a response.";
    }

    let answer = String(text);

    // Remove thinking tags
    answer = answer.replace(
      /<think>[\s\S]*?<\/think>/gi,
      ""
    );

    // Remove unwanted internal sections
    answer = answer.replace(
      /\*\*Draft Response.*?\*\*:?/gi,
      ""
    );

    answer = answer.replace(
      /\*\*Analyze User Input.*?\*\*:?/gi,
      ""
    );

    answer = answer.replace(
      /\*\*Identify Key Information Needed.*?\*\*:?/gi,
      ""
    );

    answer = answer.replace(
      /\*\*Reasoning.*?\*\*:?/gi,
      ""
    );

    answer = answer.trim();

    return (
      answer ||
      "Please ask me an agriculture-related question."
    );
  };

  // =======================================================
  // SEND MESSAGE
  // =======================================================

  const sendMessage = async () => {

    const text = input.trim();

    // Nothing to send
    if (!text && !selectedImage) {

      return;
    }

    // Prevent duplicate requests
    if (loading) {

      return;
    }

    // =====================================================
    // USER MESSAGE
    // =====================================================

    const userMessage = {

      role: "user",

      content:
        text || "Please analyze this image.",

      image: imagePreview,
    };

    // Add current message
    const updatedMessages = [
      ...messages,
      userMessage,
    ];

    setMessages(updatedMessages);

    setInput("");

    setLoading(true);

    try {

      // ===================================================
      // CONVERSATION HISTORY
      // ===================================================

      const history = updatedMessages.map(
        (msg) => ({
          role: msg.role,
          content: msg.content,
        })
      );

      let response;

      // ===================================================
      // IMAGE REQUEST
      // ===================================================

      if (selectedImage) {

        const formData = new FormData();

        formData.append(
          "message",
          text
        );

        formData.append(
          "history",
          JSON.stringify(history)
        );

        formData.append(
          "image",
          selectedImage
        );

        console.log(
          "Sending image request to:",
          API_URL
        );

        response = await axios.post(
          API_URL,
          formData,
          {
            timeout: 120000,
          }
        );
      }

      // ===================================================
      // TEXT REQUEST
      // ===================================================

      else {

        console.log(
          "Sending text request to:",
          API_URL
        );

        response = await axios.post(
          API_URL,
          {
            message: text,

            history: history,
          },
          {
            headers: {
              "Content-Type": "application/json",
            },

            timeout: 120000,
          }
        );
      }

      // ===================================================
      // DEBUG RESPONSE
      // ===================================================

      console.log(
        "AI SERVER RESPONSE:",
        response.data
      );

      // ===================================================
      // CHECK SUCCESS
      // ===================================================

      if (!response.data?.success) {

        throw new Error(
          response.data?.reply ||
          "AI server returned an error."
        );
      }

      // ===================================================
      // GET AI RESPONSE
      // ===================================================

      const aiText =
        response.data?.reply ||
        response.data?.response ||
        response.data?.answer ||
        response.data?.message ||
        response.data?.result ||
        "";

      const cleaned = cleanResponse(
        aiText
      );

      // ===================================================
      // ADD AI MESSAGE
      // ===================================================

      setMessages((prev) => [

        ...prev,

        {
          role: "assistant",

          content: cleaned,
        },

      ]);

    }

    // =====================================================
    // ERROR
    // =====================================================

    catch (error) {

      console.error(
        "================================"
      );

      console.error(
        "CHATBOT ERROR:",
        error
      );

      console.error(
        "================================"
      );

      let errorMessage =
        "Unable to connect with AI server.";

      // ===================================================
      // SERVER RESPONSE ERROR
      // ===================================================

      if (error.response) {

        console.error(
          "STATUS:",
          error.response.status
        );

        console.error(
          "DATA:",
          error.response.data
        );

        if (
          error.response.status === 404
        ) {

          errorMessage =
            "Chatbot API not found. Please check /api/chatbot route.";
        }

        else if (
          error.response.status === 422
        ) {

          errorMessage =
            "Server rejected the request. Please check the request format.";
        }

        else if (
          error.response.status === 500
        ) {

          errorMessage =
            error.response.data?.reply ||
            "AI server error. Check the FastAPI terminal.";
        }

        else {

          errorMessage =
            `AI server returned error ${error.response.status}.`;
        }
      }

      // ===================================================
      // NO RESPONSE
      // ===================================================

      else if (error.request) {

        errorMessage =
          "Cannot connect to FastAPI server. Please start the backend on port 8000.";
      }

      // ===================================================
      // OTHER ERROR
      // ===================================================

      else if (error.message) {

        errorMessage =
          error.message;
      }

      // ===================================================
      // SHOW ERROR IN CHAT
      // ===================================================

      setMessages((prev) => [

        ...prev,

        {
          role: "assistant",

          content: errorMessage,
        },

      ]);

    }

    // =====================================================
    // FINALLY
    // =====================================================

    finally {

      setLoading(false);

      removeImage();
    }
  };

  // =======================================================
  // ENTER KEY
  // =======================================================

  const handleKeyDown = (e) => {

    if (
      e.key === "Enter" &&
      !e.shiftKey
    ) {

      e.preventDefault();

      sendMessage();
    }
  };

  // =======================================================
  // CLEAR CHAT
  // =======================================================

  const clearChat = () => {

    setMessages([

      {
        role: "assistant",

        content:
          "Hello! I'm an AI Agriculture Expert. How can I assist you with your agriculture-related questions today?",
      },

    ]);

    setInput("");

    removeImage();
  };

  // =======================================================
  // FORMAT TEXT
  // =======================================================

  const formatText = (text) => {

    if (!text) {

      return null;
    }

    const lines = String(text).split(
      "\n"
    );

    return lines.map(
      (line, index) => (

        <React.Fragment key={index}>

          {line}

          {index < lines.length - 1 && (
            <br />
          )}

        </React.Fragment>
      )
    );
  };

  // =======================================================
  // UI
  // =======================================================

  return (

    <div
      style={{
        minHeight: "100vh",

        width: "100%",

        backgroundImage: `url(${chatbotBg})`,

        backgroundSize: "cover",

        backgroundPosition: "center",

        backgroundAttachment: "fixed",

        backgroundRepeat: "no-repeat",

        display: "flex",

        alignItems: "center",

        justifyContent: "center",

        padding: "30px",

        boxSizing: "border-box",

        overflow: "hidden",
      }}
    >

      {/* =================================================
          MAIN CHATBOT
      ================================================= */}

      <div
        style={{
          width: "min(1120px, 95vw)",

          height: "calc(100vh - 60px)",

          maxHeight: "850px",

          display: "flex",

          flexDirection: "column",

          background:
            "rgba(2, 30, 20, 0.94)",

          border:
            "1px solid rgba(80, 200, 120, 0.35)",

          borderRadius: "24px",

          overflow: "hidden",

          boxShadow:
            "0 25px 70px rgba(0,0,0,0.55)",

          backdropFilter: "blur(8px)",
        }}
      >

        {/* =============================================
            HEADER
        ============================================= */}

        <div
          style={{
            minHeight: "105px",

            background:
              "linear-gradient(135deg, #08752e, #075b29)",

            display: "flex",

            alignItems: "center",

            justifyContent: "space-between",

            padding: "18px 28px",

            boxSizing: "border-box",

            borderBottom:
              "1px solid rgba(255,255,255,0.15)",

            flexShrink: 0,
          }}
        >

          {/* DASHBOARD */}

          <button
            onClick={() =>
              navigate("/dashboard")
            }

            style={{
              border: "none",

              background:
                "rgba(255,255,255,0.13)",

              color: "white",

              padding: "13px 20px",

              borderRadius: "12px",

              fontSize: "16px",

              fontWeight: "600",

              cursor: "pointer",
            }}
          >
            ← Dashboard
          </button>


          {/* TITLE */}

          <div
            style={{
              display: "flex",

              alignItems: "center",

              gap: "14px",
            }}
          >

            <div
              style={{
                width: "58px",

                height: "58px",

                borderRadius: "50%",

                background:
                  "linear-gradient(135deg,#43d35c,#159447)",

                display: "flex",

                alignItems: "center",

                justifyContent: "center",

                fontSize: "30px",

                boxShadow:
                  "0 5px 20px rgba(0,0,0,0.25)",
              }}
            >
              🤖
            </div>


            <div>

              <h1
                style={{
                  margin: 0,

                  color: "white",

                  fontSize: "30px",

                  fontWeight: "700",
                }}
              >
                AI Agriculture Chatbot
              </h1>


              <p
                style={{
                  margin: "5px 0 0",

                  color:
                    "rgba(255,255,255,0.85)",

                  fontSize: "15px",
                }}
              >
                Ask Anything About Farming
              </p>

            </div>

          </div>


          {/* CLEAR */}

          <button
            onClick={clearChat}

            style={{
              border: "none",

              background: "#ef4444",

              color: "white",

              padding: "13px 20px",

              borderRadius: "12px",

              fontSize: "15px",

              fontWeight: "600",

              cursor: "pointer",
            }}
          >
            🗑 Clear
          </button>

        </div>


        {/* =============================================
            CHAT AREA
        ============================================= */}

        <div
          style={{
            flex: 1,

            minHeight: 0,

            overflowY: "auto",

            overflowX: "hidden",

            padding: "28px",

            boxSizing: "border-box",

            scrollBehavior: "smooth",

            scrollbarWidth: "thin",

            scrollbarColor:
              "#20a94b #062b1d",
          }}
        >

          {/* MESSAGES */}

          {messages.map(
            (msg, index) => (

              <div
                key={index}

                style={{
                  display: "flex",

                  justifyContent:
                    msg.role === "user"
                      ? "flex-end"
                      : "flex-start",

                  alignItems: "flex-end",

                  gap: "10px",

                  marginBottom: "22px",
                }}
              >

                {/* AI ICON */}

                {msg.role ===
                  "assistant" && (

                  <div
                    style={{
                      width: "44px",

                      height: "44px",

                      minWidth: "44px",

                      borderRadius: "50%",

                      background: "#22a447",

                      display: "flex",

                      alignItems: "center",

                      justifyContent: "center",

                      fontSize: "22px",
                    }}
                  >
                    🤖
                  </div>
                )}


                {/* MESSAGE */}

                <div
                  style={{
                    maxWidth:
                      msg.role === "user"
                        ? "70%"
                        : "78%",

                    padding:
                      "15px 18px",

                    borderRadius:
                      msg.role === "user"
                        ? "18px 18px 4px 18px"
                        : "4px 18px 18px 18px",

                    background:
                      msg.role === "user"
                        ? "linear-gradient(135deg,#39b94a,#2c9f3b)"
                        : "rgba(26,72,48,0.92)",

                    border:
                      "1px solid rgba(100,220,130,0.22)",

                    color: "white",

                    fontSize: "16px",

                    lineHeight: "1.65",

                    wordBreak: "break-word",
                  }}
                >

                  {/* LABEL */}

                  <div
                    style={{
                      fontSize: "13px",

                      fontWeight: "700",

                      color:
                        msg.role === "user"
                          ? "white"
                          : "#7be58d",

                      marginBottom: "5px",
                    }}
                  >
                    {msg.role === "user"
                      ? "You"
                      : "AI Agriculture Assistant"}
                  </div>


                  {/* IMAGE */}

                  {msg.image && (

                    <img
                      src={msg.image}

                      alt="Uploaded"

                      style={{
                        display: "block",

                        maxWidth: "280px",

                        maxHeight: "220px",

                        objectFit: "cover",

                        borderRadius: "10px",

                        marginBottom: "10px",
                      }}
                    />

                  )}


                  {/* TEXT */}

                  <div>

                    {formatText(
                      msg.content
                    )}

                  </div>

                </div>


                {/* USER ICON */}

                {msg.role === "user" && (

                  <div
                    style={{
                      width: "44px",

                      height: "44px",

                      minWidth: "44px",

                      borderRadius: "50%",

                      background: "#087ee8",

                      display: "flex",

                      alignItems: "center",

                      justifyContent: "center",

                      fontSize: "21px",
                    }}
                  >
                    👤
                  </div>

                )}

              </div>

            )
          )}


          {/* ==========================================
              LOADING
          ========================================== */}

          {loading && (

            <div
              style={{
                display: "flex",

                alignItems: "flex-end",

                gap: "10px",

                marginBottom: "20px",
              }}
            >

              <div
                style={{
                  width: "44px",

                  height: "44px",

                  borderRadius: "50%",

                  background: "#22a447",

                  display: "flex",

                  alignItems: "center",

                  justifyContent: "center",
                }}
              >
                🤖
              </div>


              <div
                style={{
                  background:
                    "rgba(26,72,48,0.92)",

                  padding:
                    "15px 20px",

                  borderRadius:
                    "5px 18px 18px 18px",

                  color: "#9ee8ad",
                }}
              >
                AI is thinking...
              </div>

            </div>

          )}


          <div ref={chatEndRef} />

        </div>


        {/* =============================================
            IMAGE PREVIEW
        ============================================= */}

        {imagePreview && (

          <div
            style={{
              background: "#073522",

              padding:
                "10px 20px",

              borderTop:
                "1px solid rgba(255,255,255,0.1)",

              display: "flex",

              alignItems: "center",

              gap: "12px",

              flexShrink: 0,
            }}
          >

            <img
              src={imagePreview}

              alt="Preview"

              style={{
                width: "70px",

                height: "60px",

                objectFit: "cover",

                borderRadius: "8px",
              }}
            />


            <span
              style={{
                color: "white",

                flex: 1,

                fontSize: "14px",
              }}
            >
              {selectedImage?.name}
            </span>


            <button
              onClick={removeImage}

              style={{
                border: "none",

                background: "#dc3545",

                color: "white",

                borderRadius: "8px",

                padding: "8px 12px",

                cursor: "pointer",
              }}
            >
              ✕
            </button>

          </div>

        )}


        {/* =============================================
            INPUT AREA
        ============================================= */}

        <div
          style={{
            minHeight: "88px",

            padding: "16px 20px",

            display: "flex",

            alignItems: "center",

            gap: "12px",

            background: "#063522",

            borderTop:
              "1px solid rgba(255,255,255,0.13)",

            boxSizing: "border-box",

            flexShrink: 0,
          }}
        >

          {/* FILE INPUT */}

          <input
            ref={fileInputRef}

            type="file"

            accept="image/*"

            onChange={
              handleImageSelect
            }

            style={{
              display: "none",
            }}
          />


          {/* ATTACH */}

          <button
            onClick={() =>
              fileInputRef.current?.click()
            }

            title="Attach image"

            disabled={loading}

            style={{
              width: "56px",

              height: "56px",

              minWidth: "56px",

              border: "none",

              borderRadius: "12px",

              background: loading
                ? "#315f42"
                : "#1d9d45",

              color: "white",

              fontSize: "25px",

              cursor: loading
                ? "not-allowed"
                : "pointer",
            }}
          >
            📎
          </button>


          {/* TEXT INPUT */}

          <textarea
            value={input}

            onChange={(e) =>
              setInput(
                e.target.value
              )
            }

            onKeyDown={handleKeyDown}

            placeholder="Ask AI about Crops, Disease, Weather..."

            rows={1}

            disabled={loading}

            style={{
              flex: 1,

              minWidth: 0,

              height: "56px",

              resize: "none",

              border: "none",

              outline: "none",

              borderRadius: "13px",

              padding:
                "16px 18px",

              fontSize: "16px",

              boxSizing:
                "border-box",

              background: "white",

              color: "#222",

              fontFamily:
                "inherit",
            }}
          />


          {/* SEND */}

          <button
            onClick={sendMessage}

            disabled={
              loading ||
              (!input.trim() &&
                !selectedImage)
            }

            title="Send"

            style={{
              width: "56px",

              height: "56px",

              minWidth: "56px",

              border: "none",

              borderRadius: "12px",

              background:
                loading ||
                (!input.trim() &&
                  !selectedImage)
                  ? "#315f42"
                  : "#1d9d45",

              color: "white",

              fontSize: "25px",

              cursor:
                loading ||
                (!input.trim() &&
                  !selectedImage)
                  ? "not-allowed"
                  : "pointer",
            }}
          >
            ➤
          </button>

        </div>


        {/* =============================================
            FOOTER
        ============================================= */}

        <div
          style={{
            height: "35px",

            display: "flex",

            alignItems: "center",

            justifyContent: "center",

            color: "#82d899",

            background: "#063522",

            fontSize: "13px",

            flexShrink: 0,
          }}
        >
          🌱 AI Agriculture Assistant • Conversation Memory Enabled
        </div>

      </div>

    </div>
  );
}
