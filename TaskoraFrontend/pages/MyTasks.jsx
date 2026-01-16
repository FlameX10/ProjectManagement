import React, { useState, useEffect } from 'react';
import { taskAPI } from '../src/services/api';

const MyTasks = () => {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('All'); // All, Pending, In Progress, Completed
  const [updating, setUpdating] = useState(null);

  useEffect(() => {
    fetchMyTasks();
  }, []);

  const fetchMyTasks = async () => {
    try {
      setLoading(true);
      const response = await taskAPI.getMyTasks();
      console.log('My tasks:', response.data.data);
      setTasks(response.data.data || []);
      setError('');
    } catch (err) {
      console.error('Error fetching tasks:', err);
      setError(err.response?.data?.message || 'Failed to fetch tasks');
      setTasks([]);
    } finally {
      setLoading(false);
    }
  };

  const updateTaskStatus = async (taskId, newStatus) => {
    try {
      setUpdating(taskId);
      console.log('Updating task status:', taskId, newStatus);

      const response = await taskAPI.updateTaskStatus(taskId, {
        status: newStatus
      });

      console.log('Task updated:', response.data);

      // Update local state
      setTasks(tasks.map(task =>
        task._id === taskId
          ? { ...task, status: newStatus }
          : task
      ));

      alert(`✅ Task marked as ${newStatus}!`);
    } catch (err) {
      console.error('Error updating task:', err);
      alert(err.response?.data?.message || 'Failed to update task');
    } finally {
      setUpdating(null);
    }
  };

  const markAsComplete = (taskId) => {
    updateTaskStatus(taskId, 'Completed');
  };

  const markAsInProgress = (taskId) => {
    updateTaskStatus(taskId, 'In Progress');
  };

  const markAsPending = (taskId) => {
    updateTaskStatus(taskId, 'Pending');
  };

  // Filter tasks
  const filteredTasks = tasks.filter(task => {
    if (filter === 'All') return true;
    return task.status === filter;
  });

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading your tasks...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">My Tasks</h1>
          <p className="text-gray-600">Tasks assigned to you by project owners</p>
        </div>

        {/* Error Message */}
        {error && (
          <div className="mb-6 p-4 bg-red-100 text-red-700 rounded-lg">
            {error}
          </div>
        )}

        {/* Filter Tabs */}
        <div className="mb-6 flex gap-2 flex-wrap">
          {['All', 'Pending', 'In Progress', 'Completed'].map((status) => (
            <button
              key={status}
              onClick={() => setFilter(status)}
              className={`px-4 py-2 rounded-lg font-medium transition ${
                filter === status
                  ? 'bg-blue-600 text-white'
                  : 'bg-white text-gray-700 border border-gray-300 hover:border-blue-600'
              }`}
            >
              {status}
            </button>
          ))}
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <div className="bg-white rounded-lg shadow p-4">
            <p className="text-sm text-gray-600">Total Tasks</p>
            <p className="text-3xl font-bold text-blue-600">{tasks.length}</p>
          </div>
          <div className="bg-white rounded-lg shadow p-4">
            <p className="text-sm text-gray-600">Pending</p>
            <p className="text-3xl font-bold text-yellow-600">{tasks.filter(t => t.status === 'Pending').length}</p>
          </div>
          <div className="bg-white rounded-lg shadow p-4">
            <p className="text-sm text-gray-600">In Progress</p>
            <p className="text-3xl font-bold text-blue-600">{tasks.filter(t => t.status === 'In Progress').length}</p>
          </div>
          <div className="bg-white rounded-lg shadow p-4">
            <p className="text-sm text-gray-600">Completed</p>
            <p className="text-3xl font-bold text-green-600">{tasks.filter(t => t.status === 'Completed').length}</p>
          </div>
        </div>

        {/* Tasks List */}
        {filteredTasks.length === 0 ? (
          <div className="bg-white rounded-lg shadow-md p-12 text-center">
            <p className="text-gray-500 text-lg mb-2">No {filter === 'All' ? '' : filter.toLowerCase()} tasks</p>
            <p className="text-gray-400">Check back later for new assignments</p>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredTasks.map((task) => (
              <div
                key={task._id}
                className={`bg-white rounded-lg shadow-md p-6 border-l-4 ${
                  task.status === 'Completed'
                    ? 'border-green-500'
                    : task.status === 'In Progress'
                    ? 'border-blue-500'
                    : 'border-yellow-500'
                }`}
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="text-xl font-bold text-gray-900">
                        {task.title}
                      </h3>
                      <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                        task.status === 'Completed'
                          ? 'bg-green-100 text-green-700'
                          : task.status === 'In Progress'
                          ? 'bg-blue-100 text-blue-700'
                          : 'bg-yellow-100 text-yellow-700'
                      }`}>
                        {task.status}
                      </span>
                    </div>
                    <p className="text-gray-600 mb-2">{task.description}</p>
                    <div className="flex flex-wrap gap-4 text-sm text-gray-500">
                      <span>📁 Project: {task.project?.title}</span>
                      <span>👤 Assigned by: {task.assignedBy?.fullName}</span>
                      {task.dueDate && (
                        <span>📅 Due: {new Date(task.dueDate).toLocaleDateString()}</span>
                      )}
                    </div>
                  </div>
                  <div className="ml-4">
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                      task.priority === 'High'
                        ? 'bg-red-100 text-red-700'
                        : task.priority === 'Medium'
                        ? 'bg-orange-100 text-orange-700'
                        : 'bg-blue-100 text-blue-700'
                    }`}>
                      {task.priority} Priority
                    </span>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex gap-3 mt-4 pt-4 border-t border-gray-200">
                  <button
                    onClick={() => markAsPending(task._id)}
                    disabled={updating === task._id}
                    className={`px-4 py-2 rounded-lg font-medium transition ${
                      task.status === 'Pending'
                        ? 'bg-yellow-100 text-yellow-700 border border-yellow-300'
                        : 'bg-gray-100 text-gray-700 hover:bg-yellow-50 border border-gray-300'
                    } disabled:opacity-50`}
                  >
                    ⏳ Pending
                  </button>
                  <button
                    onClick={() => markAsInProgress(task._id)}
                    disabled={updating === task._id}
                    className={`px-4 py-2 rounded-lg font-medium transition ${
                      task.status === 'In Progress'
                        ? 'bg-blue-100 text-blue-700 border border-blue-300'
                        : 'bg-gray-100 text-gray-700 hover:bg-blue-50 border border-gray-300'
                    } disabled:opacity-50`}
                  >
                    🔄 In Progress
                  </button>
                  <button
                    onClick={() => markAsComplete(task._id)}
                    disabled={updating === task._id}
                    className={`px-4 py-2 rounded-lg font-medium transition ${
                      task.status === 'Completed'
                        ? 'bg-green-100 text-green-700 border border-green-300'
                        : 'bg-gray-100 text-gray-700 hover:bg-green-50 border border-gray-300'
                    } disabled:opacity-50`}
                  >
                    ✅ Mark Complete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default MyTasks;
