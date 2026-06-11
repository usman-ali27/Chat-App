import { Server } from "socket.io";

let io;

export const initSocket = (server) => {
  io = new Server(server, {
    cors: {
      origin: "http://localhost:5173",
      credentials: true,
    },
  });

  io.on("connection", (socket) => {
    console.log("New client connected:", socket.id);

    socket.on("setup", (userId) => {
      socket.join(userId);
      socket.userId = userId;
      console.log("Client setup:", userId);
    });

    socket.on("join chat", (chatId) => {
      socket.join(chatId);
      console.log(`Socket ${socket.id} joined chat: ${chatId}`);
    });

     socket.on("typing", ({ chatId, userId, userName }) => {
      // Emit to everyone in the chat room EXCEPT the sender
      socket.to(chatId).emit("user typing", { userId, userName });
    });

    socket.on("stop typing", ({ chatId, userId }) => {
      // Emit to everyone in the chat room EXCEPT the sender
      socket.to(chatId).emit("user stop typing", { userId });
    });

    socket.on("disconnect", () => {
      console.log("Client disconnected:", socket.id);
    });
  });

  return io;
};

// Export the getter function to access io
export const getIO = () => {
  if (!io) {
    throw new Error("Socket.io not initialized!");
  }
  return io;
};

// Emit to all except sender
export const emitToChatExceptSender = (chatId, event, data, senderSocketId) => {
  if (!io) return;
  io.to(chatId.toString()).except(senderSocketId).emit(event, data);
};