import mongoose from "mongoose";
import Task from "../models/task.model.js";
import Project from "../models/project.model.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";

// Create a task (project owner assigns task)
const createTask = asyncHandler(async (req, res) => {
    const { projectId } = req.params;
    const { title, description, assignedTo, priority, dueDate } = req.body;

    console.log('=== CREATE TASK ===');
    console.log('projectId:', projectId);
    console.log('assignedTo:', assignedTo);
    console.log('currentUser:', req.user._id);
    console.log('title:', title);

    // Validate inputs
    if (!mongoose.Types.ObjectId.isValid(projectId)) {
        throw new ApiError(400, "Invalid project ID");
    }

    if (!title?.trim()) {
        throw new ApiError(400, "Task title is required");
    }

    if (!assignedTo) {
        throw new ApiError(400, "Assigned to user ID is required");
    }

    // Get project
    const project = await Project.findById(projectId);

    if (!project) {
        throw new ApiError(404, "Project not found");
    }

    console.log('Project owner:', project.owner.toString());
    console.log('Current user:', req.user._id.toString());
    console.log('Is owner?', project.owner.toString() === req.user._id.toString());

    // ✅ CRITICAL: Only project owner can create tasks
    if (project.owner.toString() !== req.user._id.toString()) {
        console.log('ERROR: User is not project owner');
        throw new ApiError(403, "Only project owner can create tasks");
    }

    // Validate assignedTo is a valid MongoDB ID
    if (!mongoose.Types.ObjectId.isValid(assignedTo)) {
        throw new ApiError(400, "Invalid user ID");
    }

    // ✅ Check if assignedTo is owner OR team member
    const isOwner = project.owner.toString() === assignedTo.toString();
    const isTeamMember = project.teamMembers.some(
        m => m.toString() === assignedTo.toString()
    );

    console.log('isOwner:', isOwner);
    console.log('isTeamMember:', isTeamMember);

    if (!isOwner && !isTeamMember) {
        throw new ApiError(400, "Cannot assign task to this user - not part of project");
    }

    // Create task
    const task = await Task.create({
        title,
        description: description || '',
        project: projectId,
        assignedBy: req.user._id,
        assignedTo,
        priority: priority || 'Medium',
        dueDate
    });

    console.log('Task created:', task._id);

    const populatedTask = await task.populate([
        { path: "assignedBy", select: "username fullName email" },
        { path: "assignedTo", select: "username fullName email" }
    ]);

    return res.status(201).json(
        new ApiResponse(201, populatedTask, "Task created successfully")
    );
});

// Get all tasks for a project
const getProjectTasks = asyncHandler(async (req, res) => {
    const { projectId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(projectId)) {
        throw new ApiError(400, "Invalid project ID");
    }

    const tasks = await Task.find({ project: projectId })
        .populate("assignedBy", "username fullName email")
        .populate("assignedTo", "username fullName email")
        .sort({ createdAt: -1 });

    return res.status(200).json(
        new ApiResponse(200, tasks, "Project tasks fetched successfully")
    );
});

// Get tasks assigned to current user
const getMyTasks = asyncHandler(async (req, res) => {
    const tasks = await Task.find({ assignedTo: req.user._id })
        .populate("project", "title")
        .populate("assignedBy", "username fullName email")
        .sort({ createdAt: -1 });

    return res.status(200).json(
        new ApiResponse(200, tasks, "My tasks fetched successfully")
    );
});

// Update task status (mark as complete or in progress)
const updateTaskStatus = asyncHandler(async (req, res) => {
    const { taskId } = req.params;
    const { status } = req.body;

    if (!mongoose.Types.ObjectId.isValid(taskId)) {
        throw new ApiError(400, "Invalid task ID");
    }

    if (!["Pending", "In Progress", "Completed"].includes(status)) {
        throw new ApiError(400, "Invalid status");
    }

    const task = await Task.findById(taskId);

    if (!task) {
        throw new ApiError(404, "Task not found");
    }

    const project = await Project.findById(task.project);
    const isOwner = project.owner.toString() === req.user._id.toString();
    const isAssignee = task.assignedTo.toString() === req.user._id.toString();

    if (!isOwner && !isAssignee) {
        throw new ApiError(403, "You don't have permission to update this task");
    }

    task.status = status;
    if (status === "Completed") {
        task.completedAt = new Date();
    }

    await task.save();

    const updatedTask = await task.populate([
        { path: "assignedBy", select: "username fullName email" },
        { path: "assignedTo", select: "username fullName email" }
    ]);

    return res.status(200).json(
        new ApiResponse(200, updatedTask, "Task status updated successfully")
    );
});

// Delete a task
const deleteTask = asyncHandler(async (req, res) => {
    const { taskId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(taskId)) {
        throw new ApiError(400, "Invalid task ID");
    }

    const task = await Task.findById(taskId);

    if (!task) {
        throw new ApiError(404, "Task not found");
    }

    const project = await Project.findById(task.project);

    if (project.owner.toString() !== req.user._id.toString()) {
        throw new ApiError(403, "Only project owner can delete tasks");
    }

    await Task.findByIdAndDelete(taskId);

    return res.status(200).json(
        new ApiResponse(200, {}, "Task deleted successfully")
    );
});

export {
    createTask,
    getProjectTasks,
    getMyTasks,
    updateTaskStatus,
    deleteTask
};