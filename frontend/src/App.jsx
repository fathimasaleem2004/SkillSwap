
import {
  BrowserRouter,
  Routes,
  Route,
  useLocation,
} from "react-router-dom";

import { useEffect } from "react";
import socket from "./services/socket";

// Page Imports
import Landing from "./pages/Landing";
import Login from "./pages/Login";
import Register from "./pages/Register";
import CompleteProfile from "./pages/CompleteProfile";
import PendingRequests from "./pages/PendingRequests";
import MyConnections from "./pages/MyConnections";

import Home from "./pages/Home";
import Matches from "./pages/Matches";
import Profile from "./pages/Profile";
import HowItWorks from "./pages/HowItWorks";
import Chat from "./pages/Chat";

// Component Imports
import BottomNav from "./components/BottomNav";

function AppContent() {
  const location = useLocation();

  useEffect(() => {
    const handleConnect = () => {
      console.log("✅ Socket Connected:", socket.id);
    };

    const handleDisconnect = () => {
      console.log("❌ Socket Disconnected");
    };

    const handleConnectError = (error) => {
      console.error("Socket Connection Error:", error.message);
    };

    socket.on("connect", handleConnect);
    socket.on("disconnect", handleDisconnect);
    socket.on("connect_error", handleConnectError);

    return () => {
      socket.off("connect", handleConnect);
      socket.off("disconnect", handleDisconnect);
      socket.off("connect_error", handleConnectError);
    };
  }, []);

  const showBottomNav =
    [
      "/home",
      "/matches",
      "/profile",
      "/my-connections",
      "/pending",
    ].includes(location.pathname) ||
    location.pathname.startsWith("/chat/");

  return (
    <>
      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Connection Routes */}
        <Route path="/pending" element={<PendingRequests />} />
        <Route path="/my-connections" element={<MyConnections />} />

        {/* Complete Profile */}
        <Route path="/complete-profile" element={<CompleteProfile />} />

        {/* Main App */}
        <Route path="/home" element={<Home />} />
        <Route path="/matches" element={<Matches />} />
        <Route path="/profile" element={<Profile />} />

        {/* Chat Route */}
        <Route path="/chat/:userId" element={<Chat />} />

        {/* Other Pages */}
        <Route path="/how-it-works" element={<HowItWorks />} />
      </Routes>

      {showBottomNav && <BottomNav />}
    </>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppContent />
    </BrowserRouter>
  );
}
