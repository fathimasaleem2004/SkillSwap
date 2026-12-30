
import { useEffect, useRef, useState } from "react";
import { useParams } from "react-router-dom";

import API from "../services/api";
import socket, { connectSocket } from "../services/socket";

import {
  sendMessage,
  getConversation,
  markMessageAsRead,
  sendVoiceMessage,
} from "../services/messageService";

export default function Chat() {
  const { userId } = useParams();

  const [messages, setMessages] = useState([]);
  const [currentUserId, setCurrentUserId] = useState("");
  const [chatUserName, setChatUserName] = useState("Loading...");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [recording, setRecording] = useState(false);
  const [voiceSending, setVoiceSending] = useState(false);
  const [error, setError] = useState("");

  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);
  const messagesEndRef = useRef(null);

  // Load current user and conversation
  useEffect(() => {
    let active = true;

    const loadChat = async () => {
      try {
        setLoading(true);
        setError("");

        const profileResponse = await API.get("/users/profile");

        const currentUser =
          profileResponse.data?.user ||
          profileResponse.data?.data ||
          profileResponse.data;

        const myId = currentUser?._id || currentUser?.id;

        if (!myId) {
          throw new Error("Could not identify the logged-in user.");
        }

        if (!active) return;

        setCurrentUserId(myId);

        const conversationResponse = await getConversation(userId);

        const conversationMessages =
          conversationResponse.messages ||
          conversationResponse.data?.messages ||
          [];

        if (!active) return;

        setMessages(conversationMessages);

        // Mark received messages as read
        const unreadMessages = conversationMessages.filter(
          (msg) =>
            (msg.receiver?._id || msg.receiver)?.toString() ===
              myId.toString() &&
            !msg.read
        );

        for (const msg of unreadMessages) {
          await markMessageAsRead(msg._id);
        }
      } catch (err) {
        console.error("Chat loading error:", err);

        if (active) {
          setError(
            err.message ||
              err.error ||
              "Unable to load conversation."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    loadChat();

    return () => {
      active = false;
    };
  }, [userId]);

  // Load the other user's name
  useEffect(() => {
    let active = true;

    const loadChatUser = async () => {
      try {
        setChatUserName("Loading...");

        const response = await API.get("/users");

        const users = Array.isArray(response.data)
          ? response.data
          : response.data?.users ||
            response.data?.data ||
            [];

        const chatUser = users.find(
          (user) =>
            user._id?.toString() === userId?.toString()
        );

        if (active) {
          setChatUserName(chatUser?.name || "User");
        }
      } catch (err) {
        console.error("Unable to load chat user:", err);

        if (active) {
          setChatUserName("User");
        }
      }
    };

    loadChatUser();

    return () => {
      active = false;
    };
  }, [userId]);

  // Connect Socket.IO and listen for messages
  useEffect(() => {
    connectSocket();

    const handleNewMessage = async (newMessage) => {
      const senderId =
        newMessage.sender?._id || newMessage.sender;

      const receiverId =
        newMessage.receiver?._id || newMessage.receiver;

      const belongsToConversation =
        (senderId?.toString() === userId?.toString() &&
          receiverId?.toString() === currentUserId?.toString()) ||
        (senderId?.toString() === currentUserId?.toString() &&
          receiverId?.toString() === userId?.toString());

      if (!belongsToConversation) return;

      setMessages((previous) => {
        if (previous.some((msg) => msg._id === newMessage._id)) {
          return previous;
        }

        return [...previous, newMessage];
      });

      if (receiverId?.toString() === currentUserId?.toString()) {
        try {
          await markMessageAsRead(newMessage._id);
        } catch (err) {
          console.error("Read receipt error:", err);
        }
      }
    };

    const handleMessageRead = ({ messageId }) => {
      setMessages((previous) =>
        previous.map((msg) =>
          msg._id === messageId
            ? { ...msg, read: true }
            : msg
        )
      );
    };

    socket.on("newMessage", handleNewMessage);
    socket.on("messageRead", handleMessageRead);

    return () => {
      socket.off("newMessage", handleNewMessage);
      socket.off("messageRead", handleMessageRead);
    };
  }, [userId, currentUserId]);

  // Scroll to latest message
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: "smooth",
    });
  }, [messages]);

  // Send text message
  const handleSendMessage = async (e) => {
    e.preventDefault();

    if (!message.trim() || sending) return;

    try {
      setSending(true);
      setError("");

      const response = await sendMessage(userId, message.trim());

      const sentMessage = response.data || response.message;

      if (sentMessage?._id) {
        setMessages((previous) => {
          if (previous.some((msg) => msg._id === sentMessage._id)) {
            return previous;
          }

          return [...previous, sentMessage];
        });
      }

      setMessage("");
    } catch (err) {
      console.error("Message sending error:", err);
      setError(err.message || "Unable to send message.");
    } finally {
      setSending(false);
    }
  };

  // Start voice recording
  const startRecording = async () => {
    try {
      setError("");

      if (!navigator.mediaDevices?.getUserMedia) {
        throw new Error(
          "Your browser does not support microphone recording."
        );
      }

      const stream = await navigator.mediaDevices.getUserMedia({
        audio: true,
      });

      const mimeType = MediaRecorder.isTypeSupported("audio/webm")
        ? "audio/webm"
        : "";

      const recorder = mimeType
        ? new MediaRecorder(stream, { mimeType })
        : new MediaRecorder(stream);

      mediaRecorderRef.current = recorder;
      audioChunksRef.current = [];

      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      recorder.onstop = async () => {
        const audioBlob = new Blob(audioChunksRef.current, {
          type: recorder.mimeType || "audio/webm",
        });

        stream.getTracks().forEach((track) => track.stop());

        if (audioBlob.size === 0) return;

        try {
          setVoiceSending(true);

          const response = await sendVoiceMessage(userId, audioBlob);
          const sentMessage = response.data;

          if (sentMessage?._id) {
            setMessages((previous) => {
              if (previous.some((msg) => msg._id === sentMessage._id)) {
                return previous;
              }

              return [...previous, sentMessage];
            });
          }
        } catch (err) {
          console.error("Voice message error:", err);
          setError(
            err.message || "Unable to send voice message."
          );
        } finally {
          setVoiceSending(false);
        }
      };

      recorder.start();
      setRecording(true);
    } catch (err) {
      console.error("Recording error:", err);
      setError(err.message || "Could not access microphone.");
    }
  };

  // Stop recording and send voice message
  const stopRecording = () => {
    if (
      mediaRecorderRef.current &&
      mediaRecorderRef.current.state !== "inactive"
    ) {
      mediaRecorderRef.current.stop();
    }

    setRecording(false);
  };

  const formatTime = (date) => {
    return new Date(date).toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <div className="h-[calc(100vh-68px)] h-[calc(100dvh-68px)] bg-gray-100 flex justify-center p-2 sm:p-4 overflow-hidden">

      <div className="w-full max-w-3xl h-full min-h-0 bg-white rounded-2xl shadow-lg flex flex-col overflow-hidden">

        {/* Chat Header */}
        <div className="bg-blue-500 text-white p-4 shrink-0">
          <h1 className="text-xl font-bold">
            {chatUserName}
          </h1>

          <p className="text-sm text-indigo-100">
            SkillSwap Conversation
          </p>
        </div>

        {/* Messages */}
        <div className="flex-1 min-h-0 overflow-y-auto p-4 space-y-3 bg-gray-50">

          {loading && (
            <p className="text-center text-gray-500">
              Loading conversation...
            </p>
          )}

          {!loading && messages.length === 0 && (
            <p className="text-center text-gray-500 mt-10">
              No messages yet. Start your conversation!
            </p>
          )}

          {messages.map((msg) => {
            const senderId =
              msg.sender?._id || msg.sender;

            const isMine =
              senderId?.toString() === currentUserId?.toString();

            return (
              <div
                key={msg._id}
                className={`flex ${
                  isMine ? "justify-end" : "justify-start"
                }`}
              >
                <div
                  className={`max-w-[80%] rounded-2xl px-4 py-3 ${
                    isMine
                      ? "bg-indigo-600 text-white"
                      : "bg-white text-gray-800 border"
                  }`}
                >
                  {msg.type === "voice" ? (
                    <audio
                      controls
                      src={msg.audioUrl}
                      className="max-w-full"
                    />
                  ) : (
                    <p className="break-words">
                      {msg.message}
                    </p>
                  )}

                  <div className="flex justify-end gap-2 items-center mt-1">
                    <span className="text-xs opacity-70">
                      {formatTime(msg.createdAt)}
                    </span>

                    {isMine && (
                      <span className="text-xs">
                        {msg.read ? "✓✓ Read" : "✓ Sent"}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            );
          })}

          <div ref={messagesEndRef} />
        </div>

        {/* Error */}
        {error && (
          <p className="text-sm text-red-600 px-4 py-2 shrink-0">
            {error}
          </p>
        )}

        {/* Message Input */}
        <form
          onSubmit={handleSendMessage}
          className="p-3 border-t flex flex-col sm:flex-row gap-2 items-stretch sm:items-center bg-white shrink-0"
        >
          <input
            type="text"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Type your message..."
            className="w-full sm:flex-1 sm:w-auto min-w-0 border rounded-full px-4 py-3 outline-none focus:ring-2 focus:ring-indigo-400"
            disabled={sending || recording || voiceSending}
          />

          <div className="flex gap-2 w-full sm:w-auto">
            <button
              type="button"
              onClick={recording ? stopRecording : startRecording}
              disabled={voiceSending || sending}
              className={`flex-1 sm:flex-none px-4 py-3 rounded-full font-medium text-white ${
                recording
                  ? "bg-red-600"
                  : "bg-gray-700"
              } disabled:opacity-50`}
            >
              {recording ? "Stop" : "Record"}
            </button>

            <button
              type="submit"
              disabled={!message.trim() || sending || recording}
              className="flex-1 sm:flex-none bg-blue-500 hover:bg-blue-600 text-white px-5 py-3 rounded-full font-medium disabled:opacity-50"
            >
              {sending ? "Sending..." : "Send"}
            </button>
          </div>
        </form>

        {voiceSending && (
          <p className="text-center text-sm text-indigo-600 py-2 shrink-0">
            Uploading voice message...
          </p>
        )}

      </div>
    </div>
  );
}
