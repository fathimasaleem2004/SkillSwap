
import { io } from "socket.io-client";

const SOCKET_URL = "http://localhost:5002";

const socket = io(SOCKET_URL, {
  autoConnect: false,
});

export const connectSocket = () => {
  const token = localStorage.getItem("token");

  if (!token) {
    console.log("No authentication token found");
    return;
  }

  socket.auth = { token };

  if (!socket.connected) {
    socket.connect();
  }
};

export default socket;
