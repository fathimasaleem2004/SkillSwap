
import { useEffect, useState, useCallback } from "react";
import {
  getPendingRequests,
  acceptRequest,
  rejectRequest,
} from "../services/connectionService";

import socket, { connectSocket } from "../services/socket";

export default function PendingRequests() {
  const [requests, setRequests] = useState([]);
  const [notification, setNotification] = useState("");
  const [loading, setLoading] = useState(true);

  // Load pending requests from backend
  const loadRequests = useCallback(async () => {
    try {
      const data = await getPendingRequests();
      setRequests(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Unable to load pending requests:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // Connect to existing Socket.IO connection
    connectSocket();

    // Load existing pending requests
    loadRequests();

    // Listen for new connection requests
    const handleNewConnectionRequest = (data) => {
      setNotification(
        data.message ||
        `${data.sender?.name || "Someone"} sent you a connection request`
      );

      // Reload requests from database
      loadRequests();
    };

    socket.on(
      "newConnectionRequest",
      handleNewConnectionRequest
    );

    return () => {
      socket.off(
        "newConnectionRequest",
        handleNewConnectionRequest
      );
    };
  }, [loadRequests]);

  // Accept request
  const handleAccept = async (id) => {
    try {
      await acceptRequest(id);

      setRequests((previous) =>
        previous.filter((request) => request._id !== id)
      );

      setNotification("Connection request accepted!");
    } catch (err) {
      console.error("Accept request error:", err);
      alert(err.message || "Unable to accept request");
    }
  };

  // Reject request
  const handleReject = async (id) => {
    try {
      await rejectRequest(id);

      setRequests((previous) =>
        previous.filter((request) => request._id !== id)
      );

      setNotification("Connection request rejected.");
    } catch (err) {
      console.error("Reject request error:", err);
      alert(err.message || "Unable to reject request");
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 p-5 pb-24">

      <h1 className="text-2xl font-bold mb-5">
        Pending Requests
      </h1>

      {/* Notification */}
      {notification && (
        <div className="bg-blue-100 border border-blue-300 text-blue-800 p-3 rounded-lg mb-5">
          {notification}

          <button
            onClick={() => setNotification("")}
            className="float-right font-bold"
          >
            ×
          </button>
        </div>
      )}

      {/* Loading */}
      {loading && (
        <p className="text-gray-500">
          Loading requests...
        </p>
      )}

      {/* Empty state */}
      {!loading && requests.length === 0 && (
        <p className="text-gray-500 bg-white p-5 rounded-xl">
          No pending requests.
        </p>
      )}

      {/* Request list */}
      {!loading &&
        requests.map((req) => (
          <div
            key={req._id}
            className="bg-white p-4 rounded-xl shadow mb-4"
          >
            <div className="flex items-center gap-3">

              <img
                src={req.sender?.profilePic || "/profile.png"}
                alt={req.sender?.name || "User"}
                className="w-12 h-12 rounded-full object-cover"
              />

              <div>
                <h2 className="font-bold">
                  {req.sender?.name || "Unknown User"}
                </h2>

                <p className="text-gray-500 text-sm">
                  Wants to connect with you.
                </p>
              </div>

            </div>

            <div className="flex gap-3 mt-4">

              <button
                onClick={() => handleAccept(req._id)}
                className="bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded-lg"
              >
                Accept
              </button>

              <button
                onClick={() => handleReject(req._id)}
                className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-lg"
              >
                Reject
              </button>

            </div>
          </div>
        ))}
    </div>
  );
}
