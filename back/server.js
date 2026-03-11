const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
require("dotenv").config();

const app = express();
app.use(cors());
app.use(express.json());

const { getLocalIPv4 } = require('./utils/network');

const authRoutes = require("./routes/authRoutes");
const adminRoutes = require("./routes/adminRoutes");
const resourceRoutes = require("./routes/resourceRoutes");
const notificationRoutes = require("./routes/notificationRoutes");
const logRoutes = require("./routes/logRoutes");
const taskRoutes = require("./routes/taskRoutes");
const meetingRoutes = require("./routes/meetingRoutes");
const departmentRoutes = require("./routes/departmentRoutes");
const chatRoutes = require("./routes/chatRoutes");
const teamRoutes = require("./routes/teamRoutes");
const employeeRoutes = require("./routes/employeeRoutes");
const userRoutes = require("./routes/userRoutes");

app.use("/api/notifications", notificationRoutes);
app.use("/api/logs", logRoutes);
app.use("/api/departments", departmentRoutes);
app.use("/api/chat", chatRoutes);
app.use("/api/teams", teamRoutes);
app.use("/api/employees", employeeRoutes);

// Example route: returns a Postman / curl example to test the chat endpoint
app.get("/api/chat/example", (req, res) => {
  res.json({
    description:
      "Example to test POST /api/chat using Postman or curl. Replace <OPENROUTER_API_KEY> with your key.",
    url: "/api/chat",
    method: "POST",
    headers: {
      Authorization: "Bearer <OPENROUTER_API_KEY>",
      "Content-Type": "application/json",
    },
    body: { message: "What is the meaning of life?" },
    curl: "curl -X POST 'http://localhost:5000/api/chat' -H 'Content-Type: application/json' -H 'Authorization: Bearer <OPENROUTER_API_KEY>' -d '{\"message\":\"What is the meaning of life?\"}'",
    postman_raw: '{\n  "message": "What is the meaning of life?"\n}',
  });
});

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB connected"))
  .catch((err) => console.error(err));
app.use("/api/users", userRoutes);

app.use("/api/admin/resources", resourceRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/tasks", taskRoutes);
// Direct route for manager tasks
const verifyToken = require("./middleware/authMiddleware");
const { getManagerTasks } = require("./controllers/taskController");
const { logAction } = require("./controllers/logController");
app.get("/api/manager-tasks", verifyToken, logAction, getManagerTasks);

app.use("/api/my-tasks", taskRoutes);
// Register /api/my-meetings route
app.use("/api/my-meetings", meetingRoutes);
app.use("/api/meetings", meetingRoutes);

let Server;
try {
  Server = require('socket.io').Server;
} catch (err) {
  console.warn('socket.io not installed; real-time features disabled.');
}

if (Server) {
  const server = require('http').createServer(app);
  const io = new Server(server, { cors: { origin: "*", methods: ["GET","POST"] } });

  // Make io globally available (optional)
  global.io = io;

  // store online users
  const onlineUsers = new Map(); // userId -> socket.id
  io.on("connection", (socket) => {
    console.log("User connected:", socket.id);

    socket.emit("onlineUsers", Array.from(onlineUsers.keys()));

    socket.on("userOnline", (userId) => {
      if (!userId) return;
      onlineUsers.set(userId, socket.id);
      console.log("User online:", userId);
      io.emit("userStatusChanged", { userId, isOnline: true });
      socket.emit("onlineUsers", Array.from(onlineUsers.keys()));
    });

    socket.on("userOffline", (userId) => {
      if (!userId) return;
      onlineUsers.delete(userId);
      console.log("User offline:", userId);
      io.emit("userStatusChanged", { userId, isOnline: false });
    });

    socket.on("requestOnlineUsers", () => {
      socket.emit("onlineUsers", Array.from(onlineUsers.keys()));
    });

    socket.on("disconnect", () => {
      for (const [userId, sid] of onlineUsers.entries()) {
        if (sid === socket.id) {
          onlineUsers.delete(userId);
          io.emit("userStatusChanged", { userId, isOnline: false });
          break;
        }
      }
      console.log("User disconnected:", socket.id);
    });
  });

  const PORT = process.env.PORT || 5000;
  const HOST = process.env.HOST || getLocalIPv4();
  server.listen(PORT, HOST, () => console.log(`Server running on http://${HOST}:${PORT}`));
} else {
  // Fallback to HTTP-only server if you want:
  const PORT = process.env.PORT || 5000;
  const HOST = process.env.HOST || getLocalIPv4();
  app.listen(PORT, HOST, () => console.log(`Server running (no socket.io) on http://${HOST}:${PORT}`));
}
