import express from "express";
import http from "http";
import cors from "cors";
import cookieParser from "cookie-parser";
import helmet from "helmet";
import morgan from "morgan";
import dotenv from "dotenv";
import path from "path"; // 📎 Need this core Node module to map file paths safely

import connectDB from "./config/db.js";

import authRoutes from "./routes/auth.routes.js";
import taskRoutes from "./routes/task.routes.js";
import chatRoutes from "./routes/chatRoutes.js";
import { initSocket } from "./socket.js";
import userRoutes from "./routes/userRoutes.js";

dotenv.config();

const app = express();
const server = http.createServer(app);

// 📎 UPDATED: Security Middleware with Helmet configurations for images
app.use(
  helmet({
    crossOriginResourcePolicy: { policy: "cross-origin" }, // 👈 Allows frontend to load images/files from backend URLs
  }),
);

app.use(morgan("dev"));
app.use(
  cors({
    origin: "http://localhost:5173",
    credentials: true,
  }),
);
app.use(express.json({ limit: "10mb" }));
app.use(cookieParser());

// 📎 NEW: Serve the static upload file folder to the browser client
// This turns "uploads/123.jpg" into a accessible web asset link
app.use("/uploads", express.static(path.join(process.cwd(), "uploads")));

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/tasks", taskRoutes);
app.use("/api/chats", chatRoutes);
app.use("/api/users", userRoutes);

app.get("/", (req, res) =>
  res.send("🚀 Professional MERN + Socket.io Running"),
);

// Global Error Handler
app.use((err, req, res, next) => {
  console.error(err);
  res
    .status(500)
    .json({ success: false, message: err.message || "Server Error" });
});

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    await connectDB();

    // Initialize socket and store the instance
    const io = initSocket(server);

    // Make io available globally (optional)
    global.io = io;

    server.listen(PORT, () => {
      console.log(`✅ Server is running on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error("Server start failed:", error);
  }
};

startServer();
