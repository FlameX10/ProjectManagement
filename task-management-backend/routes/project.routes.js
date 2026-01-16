import { Router } from "express";
import {
    createProject,
    getMyProjects,
    getSharedProjects,
    getProjectById,
    updateProject,
    deleteProject,
    addTeamMember,
    removeTeamMember
} from "../controllers/project.controller.js";
import { verifyJWT } from "../middlewares/auth.middleware.js";

const router = Router();

// All routes require authentication
router.use(verifyJWT);

// Specific routes FIRST (before :id parameter)
router.route("/my").get(getMyProjects);
router.route("/shared").get(getSharedProjects);

// POST for create
router.route("/").post(createProject);

// Dynamic :id routes LAST
router.route("/:id").get(getProjectById);
router.route("/:id").put(updateProject);
router.route("/:id").delete(deleteProject);
router.route("/:id/add-member").post(addTeamMember);
router.route("/:id/remove-member/:memberId").delete(removeTeamMember);

export default router;