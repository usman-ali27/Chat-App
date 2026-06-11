import Chat from "../models/Chat.js";
import Message from "../models/Message.js";
import { getIO } from "../socket.js";

export const accessChat = async (req, res) => {
  try {
    const { userId } = req.body;

    if (!userId) {
      return res.status(400).json({ message: "UserId is required" });
    }

    let chat = await Chat.findOne({
      isGroup: false,
      participants: { $all: [req.user._id, userId] },
    }).populate("participants", "name email");

    if (chat) {
      return res.json(chat);
    }

    chat = await Chat.create({
      participants: [req.user._id, userId],
      isGroup: false,
    });

    const fullChat = await Chat.findById(chat._id).populate(
      "participants",
      "name email",
    );

    return res.status(201).json(fullChat);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

export const getMessages = async (req, res) => {
  try {
    const { chatId } = req.params;

    const messages = await Message.find({ chat: chatId })
      .populate("sender", "name email")
      .sort({ createdAt: 1 });

    res.json(messages);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const sendMessage = async (req, res) => {
  try {
    const { chatId, content } = req.body;

    const message = await Message.create({
      chat: chatId,
      sender: req.user._id,
      content,
    });

    const fullMessage = await Message.findById(message._id).populate(
      "sender",
      "name email",
    );

    // Get the io instance
    const io = getIO();

    // Emit to everyone in the chat room EXCEPT the sender
    // We need to get the sender's socket id
    const sockets = await io.in(chatId.toString()).fetchSockets();
    const senderSocket = sockets.find(
      (socket) => socket.userId === req.user._id.toString(),
    );

    if (senderSocket) {
      // Emit to all except sender
      io.to(chatId.toString())
        .except(senderSocket.id)
        .emit("newMessage", fullMessage);
    } else {
      // If sender socket not found, emit to all (fallback)
      io.to(chatId.toString()).emit("newMessage", fullMessage);
    }

    // Return the message only to the sender via API response
    res.status(201).json(fullMessage);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
