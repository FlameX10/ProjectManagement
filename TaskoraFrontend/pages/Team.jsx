import React, { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { teamAPI, taskAPI } from '../src/services/api';

const Team = () => {
  const [searchParams] = useSearchParams();
  const projectId = searchParams.get('projectId');
  
  const [teamMembers, setTeamMembers] = useState([]);
  const [selectedMember, setSelectedMember] = useState(null);
  const [memberTasks, setMemberTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (projectId) {
      fetchTeamMembers();
    }
  }, [projectId]);

  const fetchTeamMembers = async () => {
    try {
      setLoading(true);
      const response = await teamAPI.getProjectTeam(projectId);
      setTeamMembers(response.data);
    } catch (err) {
      setError('Failed to fetch team members');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleMemberClick = async (member) => {
    setSelectedMember(member);
    try {
      const tasksRes = await taskAPI.getProjectTasks(projectId);
      const filtered = tasksRes.data.filter((task) => task.assignedTo?._id === member._id);
      setMemberTasks(filtered);
    } catch (err) {
      setError('Failed to fetch member tasks');
    }
  };

  if (!projectId) {
    return <div className="p-6 text-center text-gray-500">No project selected.</div>;
  }

  if (loading) {
    return <div className="flex items-center justify-center h-screen"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div></div>;
  }

  return (
    <div className="flex flex-col min-h-screen bg-gray-50 text-gray-800">
      {/* Header */}
      <header className="p-6 bg-white border-b border-gray-200 shadow-sm">
        <h1 className="text-2xl font-bold text-blue-600">👥 Team</h1>
      </header>

      {error && <div className="mx-6 mt-4 p-3 bg-red-100 text-red-700 rounded">{error}</div>}

      {/* Content */}
      <section className="flex-1 p-6 overflow-y-auto grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Team Members List */}
        <div>
          <h2 className="text-lg font-semibold text-gray-700 mb-4">Members ({teamMembers.length})</h2>
          <div className="space-y-3">
            {teamMembers.map((member) => (
              <div
                key={member._id}
                onClick={() => handleMemberClick(member)}
                className={`bg-white rounded-lg shadow-md p-4 cursor-pointer transition ${
                  selectedMember?._id === member._id ? 'border-2 border-blue-500 bg-blue-50' : 'hover:shadow-lg'
                }`}
              >
                <h3 className="font-bold text-gray-800">{member.name}</h3>
                <p className="text-gray-600 text-sm">{member.email}</p>
                <span className="inline-block mt-2 px-2 py-1 bg-blue-100 text-blue-700 text-xs rounded">
                  {member.role || 'Team Member'}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Member Tasks */}
        <div>
          <h2 className="text-lg font-semibold text-gray-700 mb-4">
            {selectedMember ? `${selectedMember.name}'s Tasks` : 'Select a member'}
          </h2>
          <div className="space-y-3">
            {memberTasks.length === 0 && selectedMember ? (
              <p className="text-gray-500">No tasks assigned</p>
            ) : (
              memberTasks.map((task) => (
                <div key={task._id} className="bg-white rounded-lg shadow-md p-4">
                  <h3 className="font-bold text-gray-800">{task.title}</h3>
                  <p className="text-gray-600 text-sm">{task.description}</p>
                  <div className="mt-2 flex justify-between items-center">
                    <span className={`px-2 py-1 rounded text-xs ${task.completed ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>
                      {task.completed ? 'Completed' : 'Pending'}
                    </span>
                    <span className="text-gray-500 text-xs">Priority: {task.priority}</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="p-4 text-center text-gray-500 border-t border-gray-200 bg-white">
        Team Management © {new Date().getFullYear()}
      </footer>
    </div>
  );
};

export default Team;
