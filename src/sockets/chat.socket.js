export const chatSocket = (io) => {
  io.on("connection", (socket) => {
    socket.on("join", (chatId) => socket.join(chatId));

    socket.on("sendMessage", ({ chatId, message }) => {
      io.to(chatId).emit("receiveMessage", message);
    });
  });
};
