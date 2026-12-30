
import API from "./api";

// Send a text message
export const sendMessage = async (receiver, message) => {
  try {
    const response = await API.post("/messages", {
      receiver,
      message,
    });

    return response.data;
  } catch (error) {
    throw error.response?.data || error;
  }
};

// Get inbox with latest messages and unread counts
export const getInbox = async () => {
  try {
    const response = await API.get("/messages/inbox");

    return response.data;
  } catch (error) {
    throw error.response?.data || error;
  }
};

// Get conversation history
export const getConversation = async (userId) => {
  try {
    const response = await API.get(`/messages/${userId}`);

    return response.data;
  } catch (error) {
    throw error.response?.data || error;
  }
};

// Mark message as read
export const markMessageAsRead = async (messageId) => {
  try {
    const response = await API.put(`/messages/${messageId}/read`);

    return response.data;
  } catch (error) {
    throw error.response?.data || error;
  }
};

// Send a voice message
export const sendVoiceMessage = async (receiver, audioBlob) => {
  try {
    const formData = new FormData();

    formData.append("receiver", receiver);
    formData.append("audio", audioBlob, "voice-message.webm");

    const response = await API.post("/messages/voice", formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });

    return response.data;
  } catch (error) {
    throw error.response?.data || error;
  }
};
