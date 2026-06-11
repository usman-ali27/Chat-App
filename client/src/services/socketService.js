import { io } from "socket.io-client";

let socket;

export const initializeSocket = (userId) => {
  if (!socket) {
    socket = io("http://localhost:5000", {
      withCredentials: true,
    });

    socket.on("connect", () => {
      console.log("🟢 Socket Connected:", socket.id);

      // User ko apne private room mein join karo
      socket.emit("setup", userId);
    });

    socket.on("disconnect", () => {
      console.log("🔴 Socket Disconnected");
    });
  }
  return socket;
};

export const getSocket = () => socket;

export const disconnectSocket = () => {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
};
