import { Server } from "socket.io";

let io;

/**
 * Initializes the Socket.io instance
 * @param {Object} server - The HTTP server instance 
 */
export const initSocket = (server) => {
  io = new Server(server, {
    cors: { 
      origin: process.env.CLIENT_URL || "*",
      methods: ["GET", "POST"]
    }
  });

  io.on("connection", (socket) => {
    console.log(`⚡ Connection established: ${socket.id}`);

    // Users join a room named after their unique Database ID
    socket.on("join", (userId) => {
      socket.join(userId.toString());
      console.log(`👤 User joined private room: ${userId}`);
    });

    socket.on("disconnect", () => {
      console.log("🔥 User disconnected");
    });
  });

  return io;
};

/**
 * Global helper to emit events to a specific user
 * Used by controllers across different modules
 */
export const emitToUser = (userId, event, data) => {
  if (io) {
    io.to(userId.toString()).emit(event, data);
  } else {
    console.warn("⚠️ Socket.io not initialized. Notification not sent.");
  }
};