import { Router } from "express";
import {
    getAllTeamMembers,
    getProjectTeamMembers
} from "../controllers/team.controller.js";
import {
    addTeamMember,
    removeTeamMember
} from "../controllers/project.controller.js";
import { verifyJWT } from "../middlewares/auth.middleware.js";

const router = Router();

// All routes require authentication
router.use(verifyJWT);

// Team management routes
router.route("/").get(getAllTeamMembers);
router.route("/:projectId").get(getProjectTeamMembers);

// Team member management (add/remove)
router.route("/:id/add-member").put(addTeamMember);
router.route("/:id/remove-member/:memberId").delete(removeTeamMember);

export default router;