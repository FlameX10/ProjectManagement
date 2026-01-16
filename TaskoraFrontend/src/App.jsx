import { useState, useEffect } from 'react'
import './App.css'
import Assistant from '../pages/Assistant.jsx'
import Dashboard from '../pages/Dashboard.jsx'
import Projects from '../pages/Projects.jsx'
import ProjectDetails from '../pages/ProjectDetails.jsx'
import Tasks from '../pages/Tasks.jsx'
import Team from '../pages/Team.jsx'
import Login from '../pages/Login.jsx'
import Signup from '../pages/Signup.jsx'
import Invitations from '../pages/Invitations.jsx'
import { Routes, Route, Navigate } from 'react-router-dom'
import Sidebar from '../components/Sidebar.jsx'
import { useAuth } from './context/AuthContext.jsx'
import MyTasks from '../pages/MyTasks';

function App() {
  const { user, loading } = useAuth();

  // Protected Route Component
  const ProtectedRoute = ({ children }) => {
    if (loading) return <div className="flex items-center justify-center h-screen"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div></div>;
    return user ? children : <Navigate to="/login" />;
  };

  // Loading State
  if (loading) {
    return <div className="flex items-center justify-center h-screen"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div></div>;
  }

  return (
    <>
      <Routes>
        {/* Auth Routes */}
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />

        {/* Protected Routes */}
        <Route
          path="/*"
          element={
            user ? (
              <div className="flex h-screen overflow-hidden bg-gray-50">
                <aside className="flex-shrink-0">
                  <Sidebar />
                </aside>
                <main className="flex-1 overflow-y-auto">
                  <Routes>
                    <Route path="/" element={<Navigate to="/Dashboard" />} />
                    <Route path="/Assistant" element={<Assistant />} />
                    <Route path="/Dashboard" element={<Dashboard />} />
                    <Route path="/Projects" element={<Projects />} />
                    <Route path="/project/:projectId" element={<ProjectDetails />} />
                    <Route path="/Tasks" element={<Tasks />} />
                    <Route path="/Team" element={<Team />} />
                    <Route path="/invitations" element={<Invitations />} />
                    <Route path="/my-tasks" element={user ? <MyTasks /> : <Navigate to="/login" />} />
                  </Routes>
                </main>
              </div>
            ) : (
              <Navigate to="/login" />
            )
          }
        />
      </Routes>
    </>
  )
}

export default App
