import { Router } from "express";
import {
  createTask,
  getTasks,
  getTask,
  updateTask,
  deleteTask,
} from "../controllers/task.controller.js";
import { protect, validate } from "../middleware/auth.validate.js";
import { createTaskSchema } from "../validators/task.validators.js";
import { upload } from "../middleware/upload.js"; // 📎 Import the upload middleware we created earlier

const router = Router();

router.use(protect);

const updateTaskSchema = createTaskSchema.partial();

// 💡 NOTICE THE ORDER: upload.single runs FIRST, then validate runs SECOND
router.post("/", upload.single("attachment"), validate(createTaskSchema), createTask);
router.get("/", getTasks);
router.get("/:id", getTask);
router.put("/:id", upload.single("attachment"), validate(updateTaskSchema), updateTask);
router.delete("/:id", deleteTask);

export default router;