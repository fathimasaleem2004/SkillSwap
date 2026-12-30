
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const dotenv = require("dotenv");
const http = require("http");
const { Server } = require("socket.io");
const jwt = require("jsonwebtoken");


dotenv.config();

const messageRoutes = require("./routes/messageRoutes");
const authRoutes = require("./routes/authRoutes");
const skillRoutes = require("./routes/skillRoutes");
const userRoutes = require("./routes/userRoutes");
const likeRoutes = require("./routes/likeRoutes");
const connectionRoutes = require("./routes/connectionRoutes");

const matchRoutes = require("./routes/matchRoutes");
const bookmarkRoutes = require("./routes/bookmarkRoutes");
const interestRoutes = require("./routes/interestRoutes");
const analyticsRoutes = require("./routes/analyticsRoutes");
const recommendationRoutes = require("./routes/recommendationRoutes");

const app = express();
const server = http.createServer(app);

// Socket.IO configuration
const io = new Server(server, {
  cors: {
    origin: "http://localhost:5173",
    methods: ["GET", "POST"],
  },
});

app.use(cors());
app.use(express.json());

// Make Socket.IO available in controllers
app.set("io", io);

// MongoDB connection
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log("MongoDB Connected");
    console.log("Database Name:", mongoose.connection.name);
  })
  .catch((err) => console.log(err));

// API routes
app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/skills", skillRoutes);
app.use("/api/likes", likeRoutes);
app.use("/api/connections", connectionRoutes);
app.use("/api/messages", messageRoutes);

app.use("/api/matches", matchRoutes);
app.use("/api/bookmarks", bookmarkRoutes);
app.use("/api/interests", interestRoutes);
app.use("/api/analytics", analyticsRoutes);
app.use("/api/recommendations", recommendationRoutes);

app.get("/", (req, res) => {
  res.send("Skill Swap Backend Running");
});

// =====================================
// Socket.IO Authentication
// =====================================
io.use((socket, next) => {
  try {
    const token = socket.handshake.auth.token;

    if (!token) {
      return next(new Error("Authentication token required"));
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const userId = decoded.id || decoded._id || decoded.userId;

    if (!userId) {
      return next(new Error("Invalid user token"));
    }

    socket.userId = userId.toString();
    next();

  } catch (error) {
    next(new Error("Socket authentication failed"));
  }
});

// =====================================
// Socket.IO Events
// =====================================
io.on("connection", (socket) => {
  console.log("User Connected:", socket.userId);

  // Join private user room
  socket.join(`user:${socket.userId}`);

  console.log(`User ${socket.userId} joined private room`);

  socket.on("disconnect", () => {
    console.log("User Disconnected:", socket.userId);
  });
});

const PORT = process.env.PORT || 5002;

server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
