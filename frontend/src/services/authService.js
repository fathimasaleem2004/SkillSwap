
import API from "./api";
import socket, { connectSocket } from "./socket";

// Register User
export const registerUser = async (userData) => {
  try {
    const response = await API.post("/auth/register", userData);
    return response.data;
  } catch (error) {
    throw error.response?.data || error;
  }
};

// Login User
export const loginUser = async (loginData) => {
  try {
    const response = await API.post("/auth/login", loginData);

    localStorage.setItem("token", response.data.token);

    // Connect Socket.IO
    connectSocket();

    // Notify ProfileContext to load the new user's profile
    window.dispatchEvent(new Event("authChanged"));

    return response.data;
  } catch (error) {
    throw error.response?.data || error;
  }
};

// Logout User
export const logoutUser = () => {
  socket.disconnect();
  localStorage.removeItem("token");

  // Notify ProfileContext to clear the previous profile
  window.dispatchEvent(new Event("authChanged"));
};

// Get Logged-in User
export const getCurrentUser = async () => {
  try {
    const response = await API.get("/users/profile");
    return response.data;
  } catch (error) {
    throw error.response?.data || error;
  }
};
