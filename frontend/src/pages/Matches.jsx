
import { FaBell, FaCommentDots } from "react-icons/fa";
import { GiGraduateCap } from "react-icons/gi";
import { MdLightbulb } from "react-icons/md";
import { useConnection } from "../context/SwapContext";
import { useState } from "react";
import { useNavigate } from "react-router-dom";

export default function Matches() {
  const navigate = useNavigate();

  const {
    connections = [],
    incomingRequests = [],
    loading,
    acceptRequest,
    rejectRequest,
  } = useConnection();

  const [processingId, setProcessingId] = useState(null);
  const [message, setMessage] = useState("");

  // Accept connection request
  const handleAccept = async (id) => {
    try {
      setProcessingId(id);
      setMessage("");

      await acceptRequest(id);

      setMessage("Connection accepted successfully!");
    } catch (error) {
      console.error("Accept request error:", error);
      setMessage(error.message || "Unable to accept request.");
    } finally {
      setProcessingId(null);
    }
  };

  // Reject connection request
  const handleReject = async (id) => {
    try {
      setProcessingId(id);
      setMessage("");

      await rejectRequest(id);

      setMessage("Connection request rejected.");
    } catch (error) {
      console.error("Reject request error:", error);
      setMessage(error.message || "Unable to reject request.");
    } finally {
      setProcessingId(null);
    }
  };

  // Open private chat
  const handleChat = (userId) => {
    if (!userId) {
      setMessage("Unable to open chat. User ID not found.");
      return;
    }

    navigate(`/chat/${userId}`);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        Loading your matches...
      </div>
    );
  }

  return (
    <div className="p-4 pb-24 bg-gray-100 min-h-screen">

      {/* Header */}
      <div className="flex justify-between items-center">
        <h1 className="text-xl font-bold">Your Matches</h1>

        <div className="relative">
          <FaBell className="text-gray-600 text-xl" />

          {incomingRequests.length > 0 && (
            <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
              {incomingRequests.length}
            </span>
          )}
        </div>
      </div>

      {/* Status Message */}
      {message && (
        <p className="mt-3 p-3 bg-blue-50 text-blue-700 rounded-xl text-sm">
          {message}
        </p>
      )}

      {/* Incoming Requests */}
      <section className="mt-6">
        <h2 className="font-bold text-lg">
          Connection Requests ({incomingRequests.length})
        </h2>

        {incomingRequests.length === 0 ? (
          <p className="text-sm text-gray-400 mt-3">
            You have no new connection requests.
          </p>
        ) : (
          <div className="space-y-4 mt-3">
            {incomingRequests.map((request) => {
              const sender = request.sender;

              if (!sender) return null;

              return (
                <div
                  key={request._id}
                  className="bg-white p-4 rounded-2xl shadow"
                >
                  <div className="flex items-center gap-3">
                    <img
                      src={sender.profilePic || "/profile.png"}
                      alt={sender.name}
                      className="w-12 h-12 rounded-full object-cover"
                    />

                    <div>
                      <h3 className="font-semibold">{sender.name}</h3>
                      <p className="text-xs text-gray-500">
                        Wants to connect with you
                      </p>
                    </div>
                  </div>

                  <div className="flex gap-3 mt-4">
                    <button
                      onClick={() => handleAccept(request._id)}
                      disabled={processingId !== null}
                      className="flex-1 py-2 bg-green-500 text-white rounded-xl disabled:opacity-50"
                    >
                      {processingId === request._id
                        ? "Please wait..."
                        : "Accept"}
                    </button>

                    <button
                      onClick={() => handleReject(request._id)}
                      disabled={processingId !== null}
                      className="flex-1 py-2 bg-red-500 text-white rounded-xl disabled:opacity-50"
                    >
                      {processingId === request._id
                        ? "Please wait..."
                        : "Reject"}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Accepted Connections */}
      <section className="mt-8">
        <h2 className="font-bold text-lg">
          My Connections ({connections.length})
        </h2>

        {connections.length === 0 ? (
          <p className="text-center mt-6 text-gray-400">
            No accepted connections yet.
          </p>
        ) : (
          <div className="space-y-4 mt-3">
            {connections.map((user) => (
              <div
                key={user._id}
                className="bg-white p-4 rounded-2xl shadow"
              >
                <div className="flex gap-3 items-center">
                  <img
                    src={user.profilePic || "/profile.png"}
                    alt={user.name}
                    className="w-12 h-12 rounded-full object-cover"
                  />

                  <div>
                    <h3 className="font-semibold">{user.name}</h3>
                    <p className="text-xs text-green-600">
                      Connected Skill Partner
                    </p>
                  </div>
                </div>

                {/* Skill Information */}
                <div className="bg-blue-50 p-3 rounded-xl mt-3 text-sm space-y-2">
                  <p className="flex items-center gap-2 text-blue-600">
                    <GiGraduateCap />
                    They teach:{" "}
                    {Array.isArray(user.teaches)
                      ? user.teaches.join(", ")
                      : user.teaches || "Not specified"}
                  </p>

                  <p className="flex items-center gap-2 text-blue-600">
                    <MdLightbulb />
                    They want to learn:{" "}
                    {Array.isArray(user.learns)
                      ? user.learns.join(", ")
                      : user.learns || "Not specified"}
                  </p>
                </div>

                {/* Chat Button */}
                <button
                  onClick={() => handleChat(user._id)}
                  className="w-full mt-3 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl flex items-center justify-center gap-2 transition"
                >
                  <FaCommentDots />
                  Chat Now
                </button>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
