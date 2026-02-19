export const swapSessionSocket = (io) => {
  io.on("connection", (socket) => {
    socket.on("startSwap", ({ swapId }) => {
      socket.join(swapId);
    });

    socket.on("sessionData", ({ swapId, data }) => {
      io.to(swapId).emit("sessionData", data);
    });
  });
};
