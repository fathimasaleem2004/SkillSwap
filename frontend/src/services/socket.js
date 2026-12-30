
import { io } from "socket.io-client";

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL;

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
