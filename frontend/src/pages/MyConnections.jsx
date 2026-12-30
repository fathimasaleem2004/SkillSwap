
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getMyConnections } from "../services/connectionService";
import { getInbox } from "../services/messageService";

export default function MyConnections() {
  const [connections, setConnections] = useState([]);
  const [inbox, setInbox] = useState([]);
  const [loading, setLoading] = useState(true);

  const navigate = useNavigate();

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [connectionData, inboxData] = await Promise.all([
        getMyConnections(),
        getInbox(),
      ]);

      // Backend already provides the connected user as otherUser.
      // Use a Map to prevent duplicate users.
      const uniqueUsers = new Map();

      (connectionData || []).forEach((connection) => {
        const user = connection.otherUser;

        if (!user?._id) return;

        const userId = user._id.toString();

        if (!uniqueUsers.has(userId)) {
          uniqueUsers.set(userId, {
            ...connection,
            otherUser: user,
          });
        }
      });

      setConnections(Array.from(uniqueUsers.values()));
      setInbox(inboxData?.conversations || []);
    } catch (error) {
      console.error("Unable to load connections:", error);
    } finally {
      setLoading(false);
    }
  };

  const getConversation = (userId) => {
    return inbox.find(
      (item) => item.user?._id?.toString() === userId?.toString()
    );
  };

  const getLastMessageText = (conversation) => {
    if (!conversation?.lastMessage) {
      return "Start a conversation";
    }

    const message = conversation.lastMessage;

    if (message.type === "voice") {
      return "🎤 Voice message";
    }

    return message.message || "Message";
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-gray-500">Loading connections...</p>
      </div>
    );
  }

  const sortedConnections = [...connections].sort((a, b) => {
    const conversationA = getConversation(a.otherUser._id);
    const conversationB = getConversation(b.otherUser._id);

    const dateA = conversationA?.lastMessage?.createdAt
      ? new Date(conversationA.lastMessage.createdAt).getTime()
      : 0;

    const dateB = conversationB?.lastMessage?.createdAt
      ? new Date(conversationB.lastMessage.createdAt).getTime()
      : 0;

    return dateB - dateA;
  });

  return (
    <div className="p-5 pb-28 bg-gray-100 min-h-screen">
      <h1 className="text-2xl font-bold mb-5">
        My Connections
      </h1>

      {sortedConnections.length === 0 ? (
        <p className="text-gray-500">
          No accepted connections yet.
        </p>
      ) : (
        sortedConnections.map((connection) => {
          const user = connection.otherUser;

          const conversation = getConversation(user._id);
          const unreadCount = conversation?.unreadCount || 0;

          return (
            <div
              key={user._id}
              className="bg-white rounded-xl shadow p-4 mb-4 flex items-center justify-between gap-3"
            >
              <div className="flex items-center gap-3 min-w-0">
                <img
                  src={user.profilePic || "/profile.png"}
                  alt={user.name}
                  className="w-14 h-14 rounded-full object-cover"
                />

                <div className="min-w-0">
                  <h2 className="font-bold">
                    {user.name}
                  </h2>

                  <p className="text-gray-500 text-sm truncate">
                    {getLastMessageText(conversation)}
                  </p>

                  <p className="text-gray-500 text-xs">
                    Teaching:{" "}
                    {Array.isArray(user.teaches)
                      ? user.teaches.join(", ")
                      : user.teaches || "Not specified"}
                  </p>

                  <p className="text-gray-500 text-xs">
                    Learning:{" "}
                    {Array.isArray(user.learns)
                      ? user.learns.join(", ")
                      : user.learns || "Not specified"}
                  </p>
                </div>
              </div>

              <div className="flex flex-col items-center gap-2 shrink-0">
                {unreadCount > 0 && (
                  <span className="bg-red-500 text-white text-xs font-bold rounded-full min-w-6 h-6 px-2 flex items-center justify-center">
                    {unreadCount}
                  </span>
                )}

                <button
                  onClick={() => navigate(`/chat/${user._id}`)}
                  className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-lg"
                >
                  Chat
                </button>
              </div>
            </div>
          );
        })
      )}
    </div>
  );
}
