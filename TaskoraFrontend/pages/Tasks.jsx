import React, { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { taskAPI, projectAPI } from '../src/services/api';
import { useAuth } from '../src/context/AuthContext';

const Tasks = () => {
  const [searchParams] = useSearchParams();
  const projectId = searchParams.get('projectId');
  
  const [tasks, setTasks] = useState([]);
  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({ title: '', description: '', priority: 'medium' });
  const { user } = useAuth();

  useEffect(() => {
    if (projectId) {
      fetchData();
    }
  }, [projectId]);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [tasksRes, projectRes] = await Promise.all([
        taskAPI.getProjectTasks(projectId),
        projectAPI.getProjectById(projectId),
      ]);
      setTasks(tasksRes.data);
      setProject(projectRes.data);
    } catch (err) {
      setError('Failed to fetch tasks');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const isProjectCreator = project?.creator?._id === user?._id || project?.creator === user?._id;

  const handleCreateTask = async (e) => {
    e.preventDefault();
    try {
      await taskAPI.createTask({
        ...formData,
        projectId,
      });
      setShowModal(false);
      setFormData({ title: '', description: '', priority: 'medium' });
      fetchData();
    } catch (err) {
      setError('Failed to create task');
    }
  };

  const handleCompleteTask = async (taskId, completed) => {
    try {
      await taskAPI.updateTask(taskId, { completed: !completed });
      fetchData();
    } catch (err) {
      setError('Failed to update task');
    }
  };

  const handleDeleteTask = async (taskId) => {
    if (!window.confirm('Delete this task?')) return;
    try {
      await taskAPI.deleteTask(taskId);
      fetchData();
    } catch (err) {
      setError('Failed to delete task');
    }
  };

  if (!projectId) {
    return <div className="p-6 text-center text-gray-500">No project selected. Please select a project from Dashboard.</div>;
  }

  if (loading) {
    return <div className="flex items-center justify-center h-screen"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div></div>;
  }

  return (
    <div className="flex flex-col min-h-screen bg-gray-50 text-gray-800">
      {/* Header */}
      <header className="p-6 bg-white border-b border-gray-200 shadow-sm flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-blue-600">📝 Tasks</h1>
          <p className="text-sm text-gray-500">{project?.title}</p>
        </div>
        {isProjectCreator && (
          <button
            onClick={() => setShowModal(true)}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition"
          >
            + Add Task
          </button>
        )}
      </header>

      {error && <div className="mx-6 mt-4 p-3 bg-red-100 text-red-700 rounded">{error}</div>}

      {/* Task List */}
      <section className="flex-1 p-6 overflow-y-auto">
        {tasks.length === 0 ? (
          <div className="text-center text-gray-500">No tasks yet.</div>
        ) : (
          <div className="space-y-3">
            {tasks.map((task) => (
              <div
                key={task._id}
                className="flex justify-between items-center p-4 border border-gray-200 rounded-lg hover:shadow transition-all bg-gray-50 hover:bg-gray-100"
              >
                <div className="flex items-center gap-3 flex-1">
                  {isProjectCreator && (
                    <input
                      type="checkbox"
                      checked={task.completed}
                      onChange={() => handleCompleteTask(task._id, task.completed)}
                      className="w-5 h-5"
                    />
                  )}
                  <div>
                    <p className={`font-semibold text-gray-800 ${task.completed ? 'line-through text-gray-500' : ''}`}>
                      {task.title}
                    </p>
                    <p className="text-xs text-gray-500 mt-1">{task.description}</p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <span
                    className={`px-3 py-1 text-xs rounded-full font-semibold ${
                      task.priority === 'high'
                        ? 'bg-red-100 text-red-700'
                        : task.priority === 'medium'
                        ? 'bg-yellow-100 text-yellow-700'
                        : 'bg-green-100 text-green-700'
                    }`}
                  >
                    {task.priority}
                  </span>
                  {isProjectCreator && (
                    <button
                      onClick={() => handleDeleteTask(task._id)}
                      className="px-3 py-1 bg-red-500 text-white rounded hover:bg-red-600 text-sm"
                    >
                      Delete
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-8 max-w-md w-full">
            <h2 className="text-2xl font-bold mb-4">Add Task</h2>
            <form onSubmit={handleCreateTask}>
              <div className="mb-4">
                <label className="block text-gray-700 mb-2">Title</label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded"
                  required
                />
              </div>
              <div className="mb-4">
                <label className="block text-gray-700 mb-2">Description</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded"
                  rows="3"
                />
              </div>
              <div className="mb-6">
                <label className="block text-gray-700 mb-2">Priority</label>
                <select
                  value={formData.priority}
                  onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded"
                >
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                </select>
              </div>
              <div className="flex gap-2">
                <button type="submit" className="flex-1 bg-blue-500 text-white py-2 rounded hover:bg-blue-600">Create</button>
                <button type="button" onClick={() => setShowModal(false)} className="flex-1 bg-gray-300 text-gray-800 py-2 rounded">Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Footer */}
      <footer className="p-4 text-center text-gray-500 border-t border-gray-200 bg-white">
        Task Management © {new Date().getFullYear()}
      </footer>
    </div>
  );
};

export default Tasks;
