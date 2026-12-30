
import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
} from "react";

import API from "../services/api";
import { getCurrentUser } from "../services/authService";

const ProfileContext = createContext();

const emptyProfile = {
  name: "",
  bio: "",
  location: "",
  profilePic: "",
  teaches: [],
  learns: [],
  availability: "",
};

export const ProfileProvider = ({ children }) => {
  const [profile, setProfile] = useState(emptyProfile);
  const [loading, setLoading] = useState(true);

  // Load the currently logged-in user's profile
  const loadProfile = useCallback(async () => {
    const token = localStorage.getItem("token");

    if (!token) {
      setProfile(emptyProfile);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);

      const response = await getCurrentUser();

      if (response.success && response.user) {
        setProfile(response.user);
      } else {
        setProfile(emptyProfile);
      }
    } catch (error) {
      console.error("Profile loading error:", error);
      setProfile(emptyProfile);
    } finally {
      setLoading(false);
    }
  }, []);

  // Load profile initially and whenever authentication changes
  useEffect(() => {
    loadProfile();

    window.addEventListener("authChanged", loadProfile);

    return () => {
      window.removeEventListener("authChanged", loadProfile);
    };
  }, [loadProfile]);

  // Update profile in MongoDB
  const updateProfile = async (newData) => {
    try {
      const response = await API.put("/users/profile", {
        name: newData.name,
        bio: newData.bio,
        location: newData.location,
        teaches: newData.teaches,
        learns: newData.learns,
        availability: newData.availability || "",
      });

      if (response.data.success) {
        setProfile(response.data.user);
        return response.data;
      }
    } catch (error) {
      console.error("Profile update error:", error);
      throw error.response?.data || error;
    }
  };

  // Upload profile photo
  const uploadProfilePhoto = async (file) => {
    try {
      const formData = new FormData();
      formData.append("profilePic", file);

      const response = await API.post(
        "/users/profile/photo",
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        }
      );

      if (response.data.success) {
        setProfile(response.data.user);
        return response.data;
      }
    } catch (error) {
      console.error("Photo upload error:", error);
      throw error.response?.data || error;
    }
  };

  return (
    <ProfileContext.Provider
      value={{
        profile,
        updateProfile,
        uploadProfilePhoto,
        loading,
        refreshProfile: loadProfile,
      }}
    >
      {children}
    </ProfileContext.Provider>
  );
};

export const useProfile = () => useContext(ProfileContext);
