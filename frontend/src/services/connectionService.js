import API from "./api";

// Send Connection Request
export const sendConnectionRequest = async (receiverId) => {
  const response = await API.post(`/connections/${receiverId}`);
  return response.data;
};

// Get Pending Requests
export const getPendingRequests = async () => {
  const response = await API.get("/connections/pending");
  return response.data;
};

// Accept Request
export const acceptRequest = async (id) => {
  const response = await API.put(`/connections/${id}/accept`);
  return response.data;
};

// Reject Request
export const rejectRequest = async (id) => {
  const response = await API.put(`/connections/${id}/reject`);
  return response.data;
};

// Get My Accepted Connections
export const getMyConnections = async () => {
  const response = await API.get("/connections/my-connections");
  return response.data;
};