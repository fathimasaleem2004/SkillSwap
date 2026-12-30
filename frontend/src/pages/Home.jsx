
import { useState, useEffect } from "react";
import { FaSearch } from "react-icons/fa";
import { HiSwitchHorizontal } from "react-icons/hi";
import { Link, useNavigate } from "react-router-dom";
import { useConnection } from "../context/SwapContext";
import API from "../services/api";

import {
  likeUser,
  unlikeUser,
  getLikeCount,
  checkLike,
} from "../services/likeService";

const categoryKeywords = {
  Coding: [
    "coding", "programming", "html", "css", "javascript",
    "react", "node", "mern", "python", "java", "c++",
    "web development", "php", "mongodb", "express"
  ],
  Music: [
    "music", "singing", "guitar", "piano", "keyboard",
    "violin", "drums"
  ],
  Cooking: [
    "cooking", "baking", "chef", "kerala cooking",
    "food preparation"
  ],
  Design: [
    "design", "ui/ux", "graphic design", "web design",
    "photoshop", "figma"
  ],
  Photography: [
    "photography", "photo editing", "videography"
  ],
  Language: [
    "language", "arabic", "english", "malayalam",
    "hindi", "french", "german"
  ],
  Fitness: [
    "fitness", "yoga", "workout", "gym",
    "exercise", "training"
  ],
  Marketing: [
    "marketing", "digital marketing", "seo",
    "social media", "content marketing"
  ],
  AI: [
    "ai", "artificial intelligence", "machine learning",
    "deep learning", "data science"
  ],
};

export default function Home() {
  const { requestSwap } = useConnection();
  const navigate = useNavigate();

  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState("All Topics");
  const [users, setUsers] = useState([]);
  const [likes, setLikes] = useState({});
  const [likedUsers, setLikedUsers] = useState({});
  const [currentUserId, setCurrentUserId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [likingUser, setLikingUser] = useState(null);

  const categories = [
    "All Topics",
    "Coding",
    "Music",
    "Cooking",
    "Design",
    "Photography",
    "Language",
    "Fitness",
    "Marketing",
    "AI",
  ];

  // Load current user and other users
  useEffect(() => {
    const fetchBackendData = async () => {
      try {
        // Get logged-in user's profile
        const profileResponse = await API.get("/users/profile");

        const profile = profileResponse.data.user || profileResponse.data;
        const myId = profile._id || profile.id;

        setCurrentUserId(myId);

        // Get all users
        const response = await API.get("/users");

        const usersData = response.data.users || response.data;

        // Remove logged-in user's own profile
        const otherUsers = usersData.filter(
          (user) => user._id?.toString() !== myId?.toString()
        );

        setUsers(otherUsers);

        // Load real like counts and current user's like status
        const likeCountData = {};
        const likedStatusData = {};

        await Promise.all(
          otherUsers.map(async (user) => {
            try {
              const [count, isLiked] = await Promise.all([
                getLikeCount(user._id),
                checkLike(user._id),
              ]);

              likeCountData[user._id] = count;
              likedStatusData[user._id] = isLiked;
            } catch (error) {
              console.error("Unable to load likes:", error);
              likeCountData[user._id] = 0;
              likedStatusData[user._id] = false;
            }
          })
        );

        setLikes(likeCountData);
        setLikedUsers(likedStatusData);

      } catch (error) {
        console.error("Error fetching Home data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchBackendData();
  }, []);

  // Like or unlike another user's profile
  const handleLike = async (userId) => {
    if (!currentUserId) {
      alert("Please login to like a profile.");
      navigate("/login");
      return;
    }

    if (currentUserId.toString() === userId.toString()) {
      return;
    }

    if (likingUser === userId) return;

    setLikingUser(userId);

    try {
      if (likedUsers[userId]) {
        await unlikeUser(userId);

        setLikedUsers((prev) => ({
          ...prev,
          [userId]: false,
        }));

        setLikes((prev) => ({
          ...prev,
          [userId]: Math.max((prev[userId] || 0) - 1, 0),
        }));
      } else {
        await likeUser(userId);

        setLikedUsers((prev) => ({
          ...prev,
          [userId]: true,
        }));

        setLikes((prev) => ({
          ...prev,
          [userId]: (prev[userId] || 0) + 1,
        }));
      }
    } catch (error) {
      console.error("Like error:", error);
      alert(
        error.response?.data?.message ||
        "Unable to update like. Please try again."
      );
    } finally {
      setLikingUser(null);
    }
  };

  // Send connection request
  const handleConnect = async (userId) => {
    try {
      const response = await requestSwap(userId);

      alert(
        response?.message ||
        "Connection request sent successfully!"
      );

      navigate("/matches");
    } catch (error) {
      console.error("Connection request error:", error);

      alert(
        error.message ||
        "Unable to send connection request. Please try again."
      );
    }
  };

  // Search and category filtering
  const filtered = users.filter((user) => {
    const searchText = search.toLowerCase().trim();

    const teachText = Array.isArray(user.teaches)
      ? user.teaches.join(" ")
      : user.teach || user.teaches || "";

    const learnText = Array.isArray(user.learns)
      ? user.learns.join(" ")
      : user.learn || user.learns || "";

    const allSkills =
      `${teachText} ${learnText} ${user.category || ""}`.toLowerCase();

    const nameMatch =
      user.name?.toLowerCase().includes(searchText) || false;

    const skillMatch = allSkills.includes(searchText);

    const matchSearch =
      !searchText || nameMatch || skillMatch;

    const keywords = categoryKeywords[activeCategory] || [];

    const matchCategory =
      activeCategory === "All Topics" ||
      keywords.some((keyword) =>
        allSkills.includes(keyword.toLowerCase())
      );

    return matchSearch && matchCategory;
  });

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen bg-gray-100">
        <p className="text-blue-600 text-lg font-semibold">
          Loading SkillSwap...
        </p>
      </div>
    );
  }

  return (
    <div className="p-4 pb-24 bg-gray-100 min-h-screen">

      {/* Hero */}
      <div className="relative bg-gradient-to-br from-blue-100 to-blue-200 p-5 pt-16 rounded-3xl shadow">

        <div className="absolute top-4 right-4 flex gap-2">
          <Link
            to="/login"
            className="bg-white text-blue-600 px-4 py-2 rounded-full shadow font-semibold text-sm hover:bg-blue-50"
          >
            Login
          </Link>

          <Link
            to="/register"
            className="bg-blue-600 text-white px-4 py-2 rounded-full shadow font-semibold text-sm hover:bg-blue-700"
          >
            Sign Up
          </Link>
        </div>

        <h1 className="text-2xl font-bold">
          Exchange Skills,
          <span className="text-blue-600"> Grow Together.</span>
        </h1>

        <p className="text-gray-600 mt-2 text-sm">
          Join a community of learners swapping expertise.
        </p>

        <button
          onClick={() => navigate("/matches")}
          className="mt-4 bg-blue-500 text-white px-6 py-2 rounded-full shadow"
        >
          Start Swapping →
        </button>

        <button
          onClick={() => navigate("/how-it-works")}
          className="mt-2 block bg-white px-6 py-2 rounded-full shadow"
        >
          How it works
        </button>
      </div>

      {/* Categories */}
      <div className="flex gap-2 mt-4 overflow-x-auto">
        {categories.map((category) => (
          <button
            key={category}
            onClick={() => setActiveCategory(category)}
            className={`px-4 py-2 rounded-full whitespace-nowrap cursor-pointer shadow transition ${
              activeCategory === category
                ? "bg-blue-500 text-white"
                : "bg-white hover:bg-blue-100"
            }`}
          >
            {category}
          </button>
        ))}
      </div>

      {/* Search */}
      <div className="sticky top-3 z-20 flex items-center gap-2 bg-white px-3 py-2 rounded-full shadow mt-4">

        <div className="bg-blue-500 text-white p-2 rounded-full">
          <HiSwitchHorizontal size={14} />
        </div>

        <div className="flex items-center gap-2 flex-1 bg-gray-100 rounded-full px-3 py-2">
          <FaSearch className="text-gray-400" />

          <input
            type="text"
            placeholder="Search users or skills..."
            className="bg-transparent outline-none w-full"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {/* User Cards */}
      <div className="mt-5 flex gap-4 overflow-x-auto pb-2 md:grid md:grid-cols-2 lg:grid-cols-4 md:overflow-visible">

        {filtered.length > 0 ? (
          filtered.map((user) => {
            const displayTeach = Array.isArray(user.teaches)
              ? user.teaches.join(", ")
              : user.teach || user.teaches || "Not specified";

            const displayLearn = Array.isArray(user.learns)
              ? user.learns.join(", ")
              : user.learn || user.learns || "Not specified";

            const isLiked = likedUsers[user._id] || false;

            return (
              <div
                key={user._id}
                className="min-w-[260px] md:min-w-0 bg-white p-4 rounded-2xl shadow hover:shadow-lg transition"
              >
                <div className="flex items-center gap-3">
                  <img
                    src={user.profilePic || "/profile.png"}
                    alt={user.name}
                    className="w-12 h-12 rounded-full object-cover"
                  />

                  <div>
                    <h2 className="font-bold">{user.name}</h2>
                    <p className="text-xs text-gray-500">
                      Skill Mentor
                    </p>
                  </div>
                </div>

                {/* Teaching Skills */}
                <div className="bg-blue-100 rounded-xl p-3 mt-3">
                  <p className="text-xs text-blue-500">
                    TEACHING
                  </p>
                  <p className="font-semibold">
                    {displayTeach}
                  </p>
                </div>

                {/* Learning Skills */}
                <div className="bg-gray-100 rounded-xl p-3 mt-2">
                  <p className="text-xs text-gray-500">
                    LOOKING FOR
                  </p>
                  <p className="font-semibold">
                    {displayLearn}
                  </p>
                </div>

                {/* Real Like and Connect Buttons */}
                <div className="flex justify-between items-center mt-4">

                  <button
                    onClick={() => handleLike(user._id)}
                    disabled={likingUser === user._id}
                    className={`font-semibold flex items-center gap-1 ${
                      isLiked ? "text-red-600" : "text-gray-500"
                    } disabled:opacity-50`}
                  >
                    <span className="text-xl">
                      {isLiked ? "❤️" : "♡"}
                    </span>

                    {likes[user._id] || 0}
                  </button>

                  <button
                    onClick={() => handleConnect(user._id)}
                    className="text-blue-600 font-semibold"
                  >
                    Connect →
                  </button>

                </div>
              </div>
            );
          })
        ) : (
          <div className="col-span-full text-center py-10 text-gray-500">
            No users found in this category.
          </div>
        )}

      </div>
    </div>
  );
}
