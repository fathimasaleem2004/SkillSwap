import API from "./api";

// Like a user
export const likeUser = async (receiverId) => {
  const response = await API.post(`/likes/${receiverId}`);
  return response.data;
};

// Unlike a user
export const unlikeUser = async (receiverId) => {
  const response = await API.delete(`/likes/${receiverId}`);
  return response.data;
};

// Get like count
export const getLikeCount = async (userId) => {
  const response = await API.get(`/likes/count/${userId}`);
  return response.data.count;
};

// Check if current user liked this profile
export const checkLike = async (userId) => {
  const response = await API.get(`/likes/check/${userId}`);
  return response.data.liked;
};

// Get users who liked me
export const getMyLikes = async () => {
  const response = await API.get("/likes/my-likes");
  return response.data;
};