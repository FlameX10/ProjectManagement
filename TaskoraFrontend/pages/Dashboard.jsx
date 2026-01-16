import React, { useState, useEffect } from "react";
import { projectAPI } from '../src/services/api';
import { useAuth } from '../src/context/AuthContext';

const Dashboard = () => {
  const [myProjects, setMyProjects] = useState([]);
  const [sharedProjects, setSharedProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [time, setTime] = useState('');
  const { user } = useAuth();

  useEffect(() => {
    fetchData();
    const timer = setInterval(() => {
      setTime(new Date().toLocaleTimeString());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [myProjectsRes, sharedProjectsRes] = await Promise.all([
        projectAPI.getMyProjects(),
        projectAPI.getSharedProjects()
      ]);

      // Extract data arrays properly
      const myProjectsData = Array.isArray(myProjectsRes.data.data) ? myProjectsRes.data.data : [];
      const sharedProjectsData = Array.isArray(sharedProjectsRes.data.data) ? sharedProjectsRes.data.data : [];

      setMyProjects(myProjectsData);
      setSharedProjects(sharedProjectsData);
      setError('');
    } catch (err) {
      console.error('Error fetching projects:', err);
      setError(err.response?.data?.message || 'Failed to fetch projects');
      setMyProjects([]);
      setSharedProjects([]);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="flex items-center justify-center h-screen"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div></div>;
  }

  return (
    <div className="flex flex-col min-h-screen bg-gray-50 text-gray-800">
      {/* Header */}
      <header className="p-6 bg-white border-b border-gray-200 flex justify-between items-center shadow-sm">
        <div>
          <h1 className="text-2xl font-bold text-blue-600">📊 Dashboard</h1>
          <p className="text-sm text-gray-500">Welcome, {user?.name}</p>
        </div>
        <span className="text-gray-500 text-sm">{time}</span>
      </header>

      {error && <div className="mx-6 mt-4 p-3 bg-red-100 text-red-700 rounded">{error}</div>}

      {/* Stats Section */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 p-6">
        <div className="bg-white rounded-xl p-5 shadow-md border border-gray-100 hover:shadow-lg transition">
          <h2 className="text-sm text-gray-500 font-semibold">My Projects</h2>
          <p className="text-3xl font-bold text-blue-600 mt-2">{myProjects.length}</p>
        </div>

        <div className="bg-white rounded-xl p-5 shadow-md border border-gray-100 hover:shadow-lg transition">
          <h2 className="text-sm text-gray-500 font-semibold">Shared Projects</h2>
          <p className="text-3xl font-bold text-indigo-600 mt-2">{sharedProjects.length}</p>
        </div>

        <div className="bg-white rounded-xl p-5 shadow-md border border-gray-100 hover:shadow-lg transition">
          <h2 className="text-sm text-gray-500 font-semibold">Total Projects</h2>
          <p className="text-3xl font-bold text-purple-600 mt-2">{myProjects.length + sharedProjects.length}</p>
        </div>
      </section>

      {/* Projects Section */}
      <section className="flex-1 px-6 pb-6 overflow-y-auto">
        <h2 className="text-xl font-semibold text-blue-600 mb-4">📁 My Projects</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {myProjects.map((project) => (
            <div key={project._id} className="bg-white p-4 rounded-lg shadow hover:shadow-lg transition">
              <h3 className="font-bold text-gray-800">{project.title}</h3>
              <p className="text-gray-600 text-sm">{project.description}</p>
              <div className="flex justify-between items-center text-sm text-gray-500">
                <span>👥 {project.teamMembers?.length || 0} members</span>
                <span>📅 {new Date(project.deadline).toLocaleDateString()}</span>
              </div>
            </div>
          ))}
        </div>

        <h2 className="text-xl font-semibold text-blue-600 mb-4 mt-6">📌 Shared Projects</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {sharedProjects.map((project) => (
            <div key={project._id} className="bg-white p-4 rounded-lg shadow hover:shadow-lg transition border-l-4 border-green-500">
              <h3 className="font-bold text-gray-800">{project.title}</h3>
              <p className="text-gray-600 text-sm">{project.description}</p>
              <p className="text-sm text-gray-500 mb-3">
                Owner: <span className="font-medium">{project.owner?.fullName}</span>
              </p>
              <div className="flex justify-between items-center text-sm text-gray-500">
                <span>👥 {project.teamMembers?.length || 0} members</span>
                <span>📅 {new Date(project.deadline).toLocaleDateString()}</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="p-4 text-center text-gray-500 border-t border-gray-200 bg-white">
        Task Management Dashboard © {new Date().getFullYear()}
      </footer>
    </div>
  );
};

export default Dashboard;
