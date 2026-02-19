import { Server } from "socket.io";

let io;

export const initSocket = (server) => {
  io = new Server(server, {
    cors: {
      origin: process.env.CLIENT_URL || "http://localhost:3000",
      methods: ["GET", "POST"]
    }
  });

  io.on("connection", (socket) => {
    console.log(`⚡ Socket connected: ${socket.id}`);

    // Join a private room based on User ID
    socket.on("join", (userId) => {
      socket.join(userId);
      console.log(`👤 User ${userId} joined their private room`);
    });

    socket.on("disconnect", () => {
      console.log("🔥 Socket disconnected");
    });
  });

  return io;
};

// Helper function to send notifications from anywhere in the app
export const sendNotification = (userId, event, data) => {
  if (io) {
    io.to(userId.toString()).emit(event, data);
  }
};