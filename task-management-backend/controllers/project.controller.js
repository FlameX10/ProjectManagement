import mongoose from "mongoose";
import Project from "../models/project.model.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";

// Create a new project
const createProject = asyncHandler(async (req, res) => {
    const { title, description, deadline } = req.body;

    if (!title) {
        throw new ApiError(400, "Project title is required");
    }

    if (!deadline) {
        throw new ApiError(400, "Project deadline is required");
    }

    const project = await Project.create({
        title,
        description,
        deadline,
        owner: req.user._id,
    });

    return res.status(201).json(
        new ApiResponse(201, project, "Project created successfully")
    );
});

// Get all projects created by current user
const getMyProjects = asyncHandler(async (req, res) => {
    const projects = await Project.find({ owner: req.user._id })
        .populate("owner", "username email fullName")
        .populate("teamMembers", "username email fullName")
        .sort({ createdAt: -1 });

    return res.status(200).json(
        new ApiResponse(200, projects, "My projects fetched successfully")
    );
});

// Get all projects where user is a team member
const getSharedProjects = asyncHandler(async (req, res) => {
    const projects = await Project.find({ 
        teamMembers: { $in: [req.user._id] } 
    })
        .populate("owner", "username email fullName")
        .populate("teamMembers", "username email fullName")
        .sort({ createdAt: -1 });

    return res.status(200).json(
        new ApiResponse(200, projects, "Shared projects fetched successfully")
    );
});

// Get single project details with team and tasks
const getProjectById = asyncHandler(async (req, res) => {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
        throw new ApiError(400, "Invalid project ID");
    }

    const project = await Project.findById(id)
        .populate("owner", "username email fullName")
        .populate("teamMembers", "username email fullName");

    if (!project) {
        throw new ApiError(404, "Project not found");
    }

    // Try to get tasks, but don't fail if Task model doesn't exist
    let tasks = [];
    try {
        const Task = mongoose.model("Task");
        tasks = await Task.find({ project: id })
            .populate("assignee", "username email fullName")
            .catch(() => []);
    } catch (err) {
        console.log("Task model not available, skipping tasks");
        tasks = [];
    }

    const projectWithTasks = {
        ...project.toObject(),
        tasks: tasks
    };

    return res.status(200).json(
        new ApiResponse(200, projectWithTasks, "Project details fetched successfully")
    );
});

// Update project info
const updateProject = asyncHandler(async (req, res) => {
    const { id } = req.params;
    const { title, description, deadline, status } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
        throw new ApiError(400, "Invalid project ID");
    }

    const project = await Project.findById(id);

    if (!project) {
        throw new ApiError(404, "Project not found");
    }

    // Update fields if provided
    if (title) project.title = title;
    if (description !== undefined) project.description = description;
    if (deadline) project.deadline = deadline;
    if (status) project.status = status;

    await project.save();

    const updatedProject = await Project.findById(id)
        .populate("owner", "username email fullName")
        .populate("teamMembers", "username email fullName");

    return res.status(200).json(
        new ApiResponse(200, updatedProject, "Project updated successfully")
    );
});

// Delete a project
const deleteProject = asyncHandler(async (req, res) => {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
        throw new ApiError(400, "Invalid project ID");
    }

    const project = await Project.findById(id);

    if (!project) {
        throw new ApiError(404, "Project not found");
    }

    // Delete all tasks associated with this project
    const Task = mongoose.model("Task");
    await Task.deleteMany({ project: id });

    // Delete the project
    await Project.findByIdAndDelete(id);

    return res.status(200).json(
        new ApiResponse(200, {}, "Project and associated tasks deleted successfully")
    );
});

// Add a team member to project
const addTeamMember = asyncHandler(async (req, res) => {
    const { id } = req.params;
    const { userId } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
        throw new ApiError(400, "Invalid project ID");
    }

    if (!userId) {
        throw new ApiError(400, "User ID is required");
    }

    const project = await Project.findById(id);

    if (!project) {
        throw new ApiError(404, "Project not found");
    }

    // Check if user is already a team member
    if (project.teamMembers.includes(userId)) {
        throw new ApiError(400, "User is already a team member");
    }

    // Add user to team members
    project.teamMembers.push(userId);
    await project.save();

    const updatedProject = await Project.findById(id)
        .populate("owner", "username email fullName")
        .populate("teamMembers", "username email fullName");

    return res.status(200).json(
        new ApiResponse(200, updatedProject, "Team member added successfully")
    );
});

// Remove a team member from project
const removeTeamMember = asyncHandler(async (req, res) => {
    const { id, memberId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id) || !mongoose.Types.ObjectId.isValid(memberId)) {
        throw new ApiError(400, "Invalid project or member ID");
    }

    const project = await Project.findById(id);

    if (!project) {
        throw new ApiError(404, "Project not found");
    }

    // Remove user from team members
    project.teamMembers = project.teamMembers.filter(
        member => member.toString() !== memberId
    );
    
    await project.save();

    const updatedProject = await Project.findById(id)
        .populate("owner", "username email fullName")
        .populate("teamMembers", "username email fullName");

    return res.status(200).json(
        new ApiResponse(200, updatedProject, "Team member removed successfully")
    );
});

export {
    createProject,
    getMyProjects,
    getSharedProjects,
    getProjectById,
    updateProject,
    deleteProject,
    addTeamMember,
    removeTeamMember
};