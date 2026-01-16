import axios from 'axios';

const API_BASE_URL = 'http://localhost:6969/api/v1';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true,
  timeout: 10000,
});

// Add response interceptor for debugging
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error('API Error:', error);
    return Promise.reject(error);
  }
);

// Add token to all requests
apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle 401 responses
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth endpoints
export const authAPI = {
  register: (data) => apiClient.post('/users/register', data),
  login: (data) => apiClient.post('/users/login', data),
  logout: () => apiClient.post('/users/logout'),
};

// Project endpoints
export const projectAPI = {
  createProject: (data) => apiClient.post('/projects', data),
  getMyProjects: () => apiClient.get('/projects/my'),
  getSharedProjects: () => apiClient.get('/projects/shared'),
  getAssignedProjects: () => apiClient.get('/projects/shared'), // Alias for shared projects
  getProjectById: (id) => apiClient.get(`/projects/${id}`),
  updateProject: (id, data) => apiClient.put(`/projects/${id}`, data),
  deleteProject: (id) => apiClient.delete(`/projects/${id}`),
  addTeamMember: (id, data) => apiClient.post(`/projects/${id}/add-member`, data),
  removeTeamMember: (id, memberId) => apiClient.delete(`/projects/${id}/remove-member/${memberId}`),
};

// Task endpoints
export const taskAPI = {
  createTask: (projectId, data) => apiClient.post(`/tasks/${projectId}`, data),
  getProjectTasks: (projectId) => apiClient.get(`/tasks/${projectId}/all`),
  getMyTasks: () => apiClient.get('/tasks/my-tasks'),
  updateTaskStatus: (taskId, data) => apiClient.patch(`/tasks/${taskId}/status`, data),
  deleteTask: (taskId) => apiClient.delete(`/tasks/${taskId}`),
};

// Team endpoints
export const teamAPI = {
  getProjectTeam: (projectId) => apiClient.get(`/teams/${projectId}`),
};

// Invitation endpoints
export const invitationAPI = {
  sendInvitation: (projectId, data) => apiClient.post(`/invitations/${projectId}/send`, data),
  getMyInvitations: () => apiClient.get('/invitations/my-invitations'),
  acceptInvitation: (invitationId) => apiClient.patch(`/invitations/${invitationId}/accept`),
  rejectInvitation: (invitationId) => apiClient.patch(`/invitations/${invitationId}/reject`),
  getInvitationStatus: (projectId) => apiClient.get(`/invitations/${projectId}/status`),
};

export default apiClient;
