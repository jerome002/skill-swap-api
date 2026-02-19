import { createServer } from "http";
import app from "./app.js";
import { connectDB } from "./config/db.js";
import { env } from "./config/env.js";
import { initSocket } from "./sockets/socket.service.js";

const httpServer = createServer(app);

// Initialize Sockets
initSocket(httpServer);

// Start Engine
connectDB().then(() => {
  httpServer.listen(env.PORT, () => {
    console.log(`Skill-Swap Engine Live on Port ${env.PORT}`);
  });
});