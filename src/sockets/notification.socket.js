export const notificationSocket = (io) => {
  io.on("connection", (socket) => {
    socket.on("subscribe", (userId) => {
      socket.join(userId);
    });
  });
};

export const sendNotification = (io, userId, data) => {
  io.to(userId).emit("notification", data);
};
