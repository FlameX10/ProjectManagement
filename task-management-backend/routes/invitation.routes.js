import { Router } from "express";
import {
    sendInvitation,
    getMyInvitations,
    acceptInvitation,
    rejectInvitation,
    getInvitationStatus
} from "../controllers/invitation.controller.js";
import { verifyJWT } from "../middlewares/auth.middleware.js";

const router = Router();

// All routes require authentication
router.use(verifyJWT);

// Specific routes FIRST (before dynamic :projectId)
router.route("/my-invitations").get(getMyInvitations);

// Dynamic routes LAST
router.route("/:projectId/send").post(sendInvitation);
router.route("/:invitationId/accept").patch(acceptInvitation);
router.route("/:invitationId/reject").patch(rejectInvitation);
router.route("/:projectId/status").get(getInvitationStatus);

export default router;
