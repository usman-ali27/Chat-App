import express from "express";
import {
  registerUser,
  loginUser,
  logoutUser,
} from "../controllers/auth.controller.js";
import { protect, validate } from "../middleware/auth.validate.js";
import { loginSchema, registerSchema } from "../validators/auth.validators.js";

const router = express.Router();

router.post("/register", validate(registerSchema), registerUser);
router.post("/login", validate(loginSchema), loginUser);
router.post("/logout", logoutUser);

router.get("/me", protect, (req, res) => {
  res.json(req.user);
});

export default router;
