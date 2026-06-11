import express from "express";
import { protect, validate } from "../middleware/auth.validate.js";
import {
  accessChat,
  getMessages,
  sendMessage,
} from "../controllers/chatController.js";

const router = express.Router();

router.use(protect);

router.post("/", accessChat);
router.get("/messages/:chatId", getMessages);
router.post("/messages", protect, sendMessage);

export default router;
