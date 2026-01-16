import mongoose from "mongoose";
import Project from "../models/project.model.js";
import { User } from "../models/user.model.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";

// Get all team members across user's owned projects
const getAllTeamMembers = asyncHandler(async (req, res) => {
    // Get all projects owned by current user
    const userProjects = await Project.find({ owner: req.user._id })
        .populate("teamMembers", "username email fullName")
        .select("title teamMembers");

    if (!userProjects.length) {
        return res.status(200).json(
            new ApiResponse(200, [], "No projects found")
        );
    }

    // Collect all unique team members across all projects
    const allTeamMemberIds = new Set();
    const teamMembersByProject = [];

    userProjects.forEach(project => {
        const projectTeamData = {
            projectId: project._id,
            projectTitle: project.title,
            teamMembers: project.teamMembers
        };
        
        teamMembersByProject.push(projectTeamData);
        
        // Collect unique member IDs
        project.teamMembers.forEach(member => {
            allTeamMemberIds.add(member._id.toString());
        });
    });

    // Get unique team members details
    const uniqueTeamMembers = await User.find({
        _id: { $in: Array.from(allTeamMemberIds) }
    }).select("username email fullName");

    const responseData = {
        totalUniqueMembers: uniqueTeamMembers.length,
        uniqueTeamMembers,
        teamMembersByProject,
        projectCount: userProjects.length
    };

    return res.status(200).json(
        new ApiResponse(200, responseData, "Team members fetched successfully")
    );
});

// Get team members for a specific project
const getProjectTeamMembers = asyncHandler(async (req, res) => {
    const { projectId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(projectId)) {
        throw new ApiError(400, "Invalid project ID");
    }

    const project = await Project.findById(projectId)
        .populate("owner", "username email fullName")
        .populate("teamMembers", "username email fullName")
        .select("title owner teamMembers");

    if (!project) {
        throw new ApiError(404, "Project not found");
    }

    // Check if user is owner or team member
    const isOwner = project.owner._id.toString() === req.user._id.toString();
    const isTeamMember = project.teamMembers.some(
        member => member._id.toString() === req.user._id.toString()
    );

    if (!isOwner && !isTeamMember) {
        throw new ApiError(403, "Access denied. You are not part of this project");
    }

    // Get task assignments for each team member
    const Task = mongoose.model("Task");
    const teamMembersWithTasks = [];

    // Add owner to the team list
    const ownerTasks = await Task.find({ 
        project: projectId, 
        assignee: project.owner._id 
    }).select("title status priority");

    teamMembersWithTasks.push({
        user: project.owner,
        role: "Owner",
        tasksAssigned: ownerTasks.length,
        tasks: ownerTasks
    });

    // Add team members with their tasks
    for (const member of project.teamMembers) {
        const memberTasks = await Task.find({ 
            project: projectId, 
            assignee: member._id 
        }).select("title status priority");

        teamMembersWithTasks.push({
            user: member,
            role: "Team Member",
            tasksAssigned: memberTasks.length,
            tasks: memberTasks
        });
    }

    const responseData = {
        projectId: project._id,
        projectTitle: project.title,
        totalMembers: teamMembersWithTasks.length,
        teamMembers: teamMembersWithTasks
    };

    return res.status(200).json(
        new ApiResponse(200, responseData, "Project team members fetched successfully")
    );
});

export {
    getAllTeamMembers,
    getProjectTeamMembers
};