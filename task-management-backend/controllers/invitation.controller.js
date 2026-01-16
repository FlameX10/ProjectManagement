import mongoose from "mongoose";
import Project from "../models/project.model.js";
import Invitation from "../models/invitation.model.js";
import { User } from "../models/user.model.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";

// Send invitation to user
const sendInvitation = asyncHandler(async (req, res) => {
    const { projectId } = req.params;
    const { username } = req.body;

    console.log("=== SEND INVITATION DEBUG ===");
    console.log("Project ID:", projectId);
    console.log("Username received:", username);
    console.log("Current user ID:", req.user._id);

    if (!mongoose.Types.ObjectId.isValid(projectId)) {
        throw new ApiError(400, "Invalid project ID");
    }

    if (!username?.trim()) {
        throw new ApiError(400, "Username is required");
    }

    const project = await Project.findById(projectId);
    console.log("Project found:", project?._id);

    if (!project) {
        throw new ApiError(404, "Project not found");
    }

    // Check if current user is project owner
    console.log("Owner ID:", project.owner.toString());
    console.log("Current user ID:", req.user._id.toString());
    
    if (project.owner.toString() !== req.user._id.toString()) {
        throw new ApiError(403, "Only project owner can invite members");
    }

    // Normalize username
    const normalizedUsername = username.toLowerCase().trim();
    console.log("Searching for username:", normalizedUsername);

    // Find user by username
    const userToInvite = await User.findOne({ 
        username: normalizedUsername
    });

    console.log("User found:", userToInvite?._id, userToInvite?.username);

    if (!userToInvite) {
        console.log("User NOT found. Searched for:", normalizedUsername);
        throw new ApiError(404, `User '${username}' not found in system`);
    }

    // Can't invite yourself
    if (userToInvite._id.toString() === req.user._id.toString()) {
        throw new ApiError(400, "You cannot invite yourself to a project");
    }

    // Check if user is already a team member
    const isAlreadyMember = project.teamMembers.some(
        member => member.toString() === userToInvite._id.toString()
    );
    
    if (isAlreadyMember) {
        throw new ApiError(400, "User is already a team member of this project");
    }

    // Check if invitation already exists (Pending or Accepted)
    const existingInvitation = await Invitation.findOne({
        project: projectId,
        invitedUser: userToInvite._id
    });

    if (existingInvitation) {
        if (existingInvitation.status === "Pending") {
            throw new ApiError(400, "A pending invitation already exists for this user");
        } else if (existingInvitation.status === "Accepted") {
            throw new ApiError(400, "User is already a team member (invitation was accepted)");
        }
    }

    // Create invitation
    const invitation = await Invitation.create({
        project: projectId,
        invitedBy: req.user._id,
        invitedUser: userToInvite._id,
        message: `You are invited to join project: ${project.title}`
    });

    console.log("Invitation created:", invitation._id);

    const populatedInvitation = await invitation.populate([
        { path: "project", select: "title" },
        { path: "invitedBy", select: "username fullName email" },
        { path: "invitedUser", select: "username fullName email" }
    ]);

    return res.status(201).json(
        new ApiResponse(201, populatedInvitation, "Invitation sent successfully")
    );
});

// Get pending invitations for current user
const getMyInvitations = asyncHandler(async (req, res) => {
    const invitations = await Invitation.find({
        invitedUser: req.user._id,
        status: "Pending"
    })
        .populate("project", "title description deadline")
        .populate("invitedBy", "username fullName email")
        .sort({ createdAt: -1 });

    return res.status(200).json(
        new ApiResponse(200, invitations, "Invitations fetched successfully")
    );
});

// Accept invitation
const acceptInvitation = asyncHandler(async (req, res) => {
    const { invitationId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(invitationId)) {
        throw new ApiError(400, "Invalid invitation ID");
    }

    const invitation = await Invitation.findById(invitationId);

    if (!invitation) {
        throw new ApiError(404, "Invitation not found");
    }

    // Check if invitation is for current user
    if (invitation.invitedUser.toString() !== req.user._id.toString()) {
        throw new ApiError(403, "This invitation is not for you");
    }

    // Check if invitation is still pending
    if (invitation.status !== "Pending") {
        throw new ApiError(400, `Invitation already ${invitation.status.toLowerCase()}`);
    }

    // Add user to project team members
    const project = await Project.findById(invitation.project);

    if (!project) {
        throw new ApiError(404, "Project not found");
    }

    if (!project.teamMembers.some(member => member.toString() === req.user._id.toString())) {
        project.teamMembers.push(req.user._id);
        await project.save();
    }

    // Update invitation status
    invitation.status = "Accepted";
    await invitation.save();

    const updatedInvitation = await invitation.populate([
        { path: "project", select: "title" },
        { path: "invitedBy", select: "username fullName email" },
        { path: "invitedUser", select: "username fullName email" }
    ]);

    return res.status(200).json(
        new ApiResponse(200, updatedInvitation, "Invitation accepted successfully")
    );
});

// Reject invitation
const rejectInvitation = asyncHandler(async (req, res) => {
    const { invitationId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(invitationId)) {
        throw new ApiError(400, "Invalid invitation ID");
    }

    const invitation = await Invitation.findById(invitationId);

    if (!invitation) {
        throw new ApiError(404, "Invitation not found");
    }

    // Check if invitation is for current user
    if (invitation.invitedUser.toString() !== req.user._id.toString()) {
        throw new ApiError(403, "This invitation is not for you");
    }

    // Check if invitation is still pending
    if (invitation.status !== "Pending") {
        throw new ApiError(400, `Invitation already ${invitation.status.toLowerCase()}`);
    }

    // Update invitation status
    invitation.status = "Rejected";
    await invitation.save();

    const updatedInvitation = await invitation.populate([
        { path: "project", select: "title" },
        { path: "invitedBy", select: "username fullName email" },
        { path: "invitedUser", select: "username fullName email" }
    ]);

    return res.status(200).json(
        new ApiResponse(200, updatedInvitation, "Invitation rejected successfully")
    );
});

// Get invitation status for project owner
const getInvitationStatus = asyncHandler(async (req, res) => {
    const { projectId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(projectId)) {
        throw new ApiError(400, "Invalid project ID");
    }

    const project = await Project.findById(projectId);

    if (!project) {
        throw new ApiError(404, "Project not found");
    }

    // Check if current user is project owner
    if (project.owner.toString() !== req.user._id.toString()) {
        throw new ApiError(403, "Only project owner can view invitation status");
    }

    const invitations = await Invitation.find({ project: projectId })
        .populate("invitedUser", "username fullName email")
        .sort({ createdAt: -1 });

    return res.status(200).json(
        new ApiResponse(200, invitations, "Invitation status fetched successfully")
    );
});

export {
    sendInvitation,
    getMyInvitations,
    acceptInvitation,
    rejectInvitation,
    getInvitationStatus
};
