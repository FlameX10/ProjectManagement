import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { projectAPI, invitationAPI } from "../src/services/api";

const Projects = () => {
  const navigate = useNavigate();
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showMemberModal, setShowMemberModal] = useState(false);
  const [selectedProject, setSelectedProject] = useState(null);
  
  // Form states
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    deadline: ""
  });
  const [newMember, setNewMember] = useState("");

  // Fetch projects on component mount
  useEffect(() => {
    fetchProjects();
  }, []);

  // Fetch all projects (my projects + shared projects)
  const fetchProjects = async () => {
    try {
      setLoading(true);
      
      const [myProjectsRes, sharedProjectsRes] = await Promise.all([
        projectAPI.getMyProjects(),
        projectAPI.getSharedProjects()
      ]);

      const allProjects = [
        ...myProjectsRes.data.data,
        ...sharedProjectsRes.data.data
      ];
      setProjects(allProjects);
      setError(null);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to fetch projects");
      console.error("Error fetching projects:", err);
    } finally {
      setLoading(false);
    }
  };

  // Create new project
  const createProject = async (e) => {
    e.preventDefault();
    try {
      if (!formData.title.trim()) {
        alert("Project title is required");
        return;
      }

      if (!formData.deadline) {
        alert("Deadline is required");
        return;
      }

      const response = await projectAPI.createProject({
        title: formData.title,
        description: formData.description,
        deadline: formData.deadline
      });

      setProjects([response.data.data, ...projects]);
      setFormData({ title: "", description: "", deadline: "" });
      setShowCreateModal(false);
      alert("Project created successfully!");
    } catch (err) {
      alert(err.response?.data?.message || "Failed to create project");
      console.error("Error creating project:", err);
    }
  };

  // Add team member to project (send invitation)
  const addMember = async (e) => {
    e.preventDefault();
    try {
      if (!newMember.trim()) {
        alert("Please enter a username");
        return;
      }

      if (!selectedProject) {
        alert("No project selected");
        return;
      }

      // Send invitation instead of directly adding
      await invitationAPI.sendInvitation(selectedProject._id, {
        username: newMember
      });

      setNewMember("");
      setShowMemberModal(false);
      alert("Invitation sent successfully! User will see it in their dashboard.");
    } catch (err) {
      alert(err.response?.data?.message || "Failed to send invitation");
      console.error("Error sending invitation:", err);
    }
  };

  // Delete project
  const deleteProject = async (projectId) => {
    if (!window.confirm("Are you sure you want to delete this project?")) {
      return;
    }

    try {
      await projectAPI.deleteProject(projectId);
      setProjects(projects.filter(p => p._id !== projectId));
      alert("Project deleted successfully!");
    } catch (err) {
      alert(err.response?.data?.message || "Failed to delete project");
      console.error("Error deleting project:", err);
    }
  };

  // Check if current user is project owner
  const isProjectOwner = (project) => {
    const userId = localStorage.getItem("userId");
    return project.owner === userId || project.owner._id === userId;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Projects</h1>
          <button
            onClick={() => setShowCreateModal(true)}
            className="bg-blue-600 text-white px-6 py-2 rounded-lg font-medium hover:bg-blue-700 transition"
          >
            + New Project
          </button>
        </div>

        {/* Error Message */}
        {error && (
          <div className="mb-4 p-4 bg-red-100 text-red-700 rounded-lg">
            {error}
          </div>
        )}

        {/* Projects Grid */}
        {projects.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-gray-500 text-lg">No projects yet. Create one to get started!</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {projects.map((project) => (
              <div
                key={project._id}
                onClick={() => navigate(`/project/${project._id}`)}
                className="bg-white rounded-lg shadow-md hover:shadow-lg transition p-6 cursor-pointer"
              >
                {/* Project Header */}
                <div className="mb-4">
                  <h3 className="text-xl font-bold text-gray-900">
                    {project.title}
                  </h3>
                  <p className="text-sm text-gray-500">
                    Deadline: {new Date(project.deadline).toLocaleDateString()}
                  </p>
                </div>

                <p className="text-gray-600 text-sm mb-4">
                  {project.description || "No description"}
                </p>

                {/* Progress Bar */}
                <div className="mb-4">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-sm font-medium text-gray-700">
                      Progress
                    </span>
                    <span className="text-sm text-gray-500">
                      {project.completionPercentage || 0}%
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-green-500 h-2 rounded-full transition"
                      style={{
                        width: `${project.completionPercentage || 0}%`
                      }}
                    ></div>
                  </div>
                </div>

                {/* Team Members Section */}
                <div className="mb-4 p-3 bg-blue-50 rounded-lg">
                  <p className="text-sm font-medium text-gray-700 mb-2">
                    👥 Team Members ({project.teamMembers?.length || 0})
                  </p>
                  <div className="flex flex-wrap gap-2 mb-3">
                    {project.teamMembers?.map((member) => (
                      <div
                        key={member._id}
                        className="bg-blue-100 text-blue-700 px-3 py-1 rounded-full text-sm"
                      >
                        {member.fullName || member.username}
                      </div>
                    ))}
                    {project.teamMembers?.length === 0 && (
                      <p className="text-sm text-gray-500 italic">No members added yet</p>
                    )}
                  </div>

                  {/* Add Member Button - Only for Owner */}
                  {isProjectOwner(project) && (
                    <button
                      onClick={() => {
                        setSelectedProject(project);
                        setShowMemberModal(true);
                      }}
                      className="w-full bg-blue-600 text-white py-2 rounded-lg font-medium hover:bg-blue-700 transition text-sm"
                    >
                      + Add Team Member
                    </button>
                  )}
                </div>

                {/* Delete Button - Only for Owner */}
                {isProjectOwner(project) && (
                  <button
                    onClick={() => deleteProject(project._id)}
                    className="w-full bg-red-100 text-red-700 py-2 rounded-lg font-medium hover:bg-red-200 transition text-sm"
                  >
                    🗑️ Delete Project
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Create Project Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-lg max-w-md w-full p-6">
            <h2 className="text-2xl font-bold mb-4 text-gray-900">
              Create New Project
            </h2>
            <form onSubmit={createProject}>
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Project Title
                </label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) =>
                    setFormData({ ...formData, title: e.target.value })
                  }
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                  placeholder="Enter project title"
                />
              </div>
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Description
                </label>
                <textarea
                  value={formData.description}
                  onChange={(e) =>
                    setFormData({ ...formData, description: e.target.value })
                  }
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                  placeholder="Enter project description"
                  rows="3"
                ></textarea>
              </div>
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Deadline
                </label>
                <input
                  type="date"
                  value={formData.deadline}
                  onChange={(e) =>
                    setFormData({ ...formData, deadline: e.target.value })
                  }
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </div>
              <div className="flex gap-3">
                <button
                  type="submit"
                  className="flex-1 bg-blue-600 text-white py-2 rounded-lg font-medium hover:bg-blue-700 transition"
                >
                  Create Project
                </button>
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="flex-1 bg-gray-300 text-gray-700 py-2 rounded-lg font-medium hover:bg-gray-400 transition"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Member Modal - Updated */}
      {showMemberModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-lg max-w-md w-full p-6">
            <h2 className="text-2xl font-bold mb-2 text-gray-900">
              Send Team Member Invitation
            </h2>
            <p className="text-sm text-gray-600 mb-4">
              Enter the username of the user you want to invite to this project
            </p>
            <form onSubmit={addMember}>
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Username
                </label>
                <input
                  type="text"
                  value={newMember}
                  onChange={(e) => setNewMember(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                  placeholder="Enter username"
                />
              </div>
              <div className="flex gap-3">
                <button
                  type="submit"
                  className="flex-1 bg-blue-600 text-white py-2 rounded-lg font-medium hover:bg-blue-700 transition"
                >
                  Send Invitation
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowMemberModal(false);
                    setNewMember("");
                  }}
                  className="flex-1 bg-gray-300 text-gray-700 py-2 rounded-lg font-medium hover:bg-gray-400 transition"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Projects;