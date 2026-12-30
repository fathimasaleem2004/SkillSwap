
import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
} from "react";

import API from "../services/api";

const ConnectionContext = createContext();

export const ConnectionProvider = ({ children }) => {
  const [connections, setConnections] = useState([]);
  const [requested, setRequested] = useState([]);
  const [incomingRequests, setIncomingRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentUserId, setCurrentUserId] = useState(null);

  // Fetch incoming requests and accepted connections
  const fetchConnections = useCallback(async () => {
    if (!localStorage.getItem("token")) {
      setLoading(false);
      return;
    }

    try {
      const [
        profileResponse,
        pendingResponse,
        connectionsResponse,
      ] = await Promise.all([
        API.get("/users/profile"),
        API.get("/connections/pending"),
        API.get("/connections/my-connections"),
      ]);

      const myId = profileResponse.data.user._id;

      setCurrentUserId(myId);
      setIncomingRequests(pendingResponse.data);

      const acceptedUsers = connectionsResponse.data.map((item) =>
        item.sender._id === myId ? item.receiver : item.sender
      );

      setConnections(acceptedUsers);
    } catch (error) {
      console.error("Connection loading error:", error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchConnections();

    // Refresh requests every 10 seconds
    const interval = setInterval(() => {
      fetchConnections();
    }, 10000);

    return () => clearInterval(interval);
  }, [fetchConnections]);

  // Send connection request
  const requestSwap = async (id) => {
    try {
      const response = await API.post(`/connections/${id}`);
      await fetchConnections();
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  };

  // Accept incoming request
  const acceptRequest = async (connectionId) => {
    try {
      const response = await API.put(
        `/connections/${connectionId}/accept`
      );

      await fetchConnections();
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  };

  // Reject incoming request
  const rejectRequest = async (connectionId) => {
    try {
      const response = await API.put(
        `/connections/${connectionId}/reject`
      );

      await fetchConnections();
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  };

  return (
    <ConnectionContext.Provider
      value={{
        connections,
        requested,
        incomingRequests,
        loading,
        currentUserId,
        requestSwap,
        acceptRequest,
        rejectRequest,
        fetchConnections,
      }}
    >
      {children}
    </ConnectionContext.Provider>
  );
};

export const useConnection = () => useContext(ConnectionContext);
