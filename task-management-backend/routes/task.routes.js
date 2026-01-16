import { Router } from "express";
import {
    createTask,
    getProjectTasks,
    getMyTasks,
    updateTaskStatus,
    deleteTask
} from "../controllers/task.controller.js";
import { verifyJWT } from "../middlewares/auth.middleware.js";

const router = Router();

// All routes require authentication
router.use(verifyJWT);

// Specific routes FIRST (before dynamic :projectId)
router.route("/my-tasks").get(getMyTasks);

// Dynamic routes LAST
router.route("/:projectId").post(createTask);
router.route("/:projectId/all").get(getProjectTasks);
router.route("/:taskId/status").patch(updateTaskStatus);
router.route("/:taskId").delete(deleteTask);

export default router;