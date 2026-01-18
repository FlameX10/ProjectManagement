# Taskora - Task Management Application

A full-stack task management application built with React (frontend) and Node.js/Express (backend) that helps teams collaborate, manage projects, and track tasks efficiently.

## Features

- **User Authentication**: Secure signup and login with JWT
- **Project Management**: Create, update, and manage projects
- **Task Management**: Create, assign, and track tasks with status updates
- **Team Collaboration**: Invite team members and manage team invitations
- **Dashboard**: Overview of all tasks and projects
- **AI Assistant**: Get intelligent task recommendations and assistance
- **Role-based Access**: Different permission levels for team members

## Tech Stack

### Frontend
- **React** - UI library
- **Vite** - Build tool and development server
- **JavaScript (ES6+)** - Programming language
- **CSS3** - Styling

### Backend
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **MongoDB** - Database
- **JWT** - Authentication

## Project Structure

### Frontend (`TaskoraFrontend/`)
src/
├── components/ # Reusable UI components
│ └── Sidebar.jsx # Navigation sidebar
├── pages/ # Page components
│ ├── Assistant.jsx
│ ├── Dashboard.jsx
│ ├── Projects.jsx
│ ├── Tasks.jsx
│ ├── MyTasks.jsx
│ ├── Team.jsx
│ ├── Invitations.jsx
│ ├── ProjectDetails.jsx
│ ├── Login.jsx
│ └── Signup.jsx
├── context/ # React context for state management
│ └── AuthContext.jsx
├── services/ # API service calls
│ └── api.js
├── assets/ # Images, fonts, etc.
├── App.jsx # Main app component
└── main.jsx # Entry point

├── controllers/ # Business logic
│ ├── user.controller.js
│ ├── project.controller.js
│ ├── task.controller.js
│ ├── team.controller.js
│ └── invitation.controller.js
├── models/ # Database schemas
│ ├── user.model.js
│ ├── project.model.js
│ ├── task.model.js
│ ├── team.model.js
│ └── invitation.model.js
├── routes/ # API routes
│ ├── user.routes.js
│ ├── project.routes.js
│ ├── task.routes.js
│ ├── team.routes.js
│ └── invitation.routes.js
├── middlewares/ # Custom middlewares
│ └── auth.middleware.js
├── utils/ # Utility functions
│ ├── ApiError.js
│ ├── ApiResponse.js
│ └── asyncHandler.js
├── db/ # Database configuration
│ └── index.js
├── app.js # Express app setup
├── index.js # Server entry point
└── package.json # Dependencies

Create a .env file in the backend root:

Start the backend server:

Frontend Setup
Create a .env file in the frontend root:

Start the development server:

API Endpoints
User Routes
POST /api/users/signup - Register a new user
POST /api/users/login - Login user
GET /api/users/profile - Get user profile (protected)
Project Routes
GET /api/projects - Get all projects
POST /api/projects - Create a new project
GET /api/projects/:id - Get project details
PUT /api/projects/:id - Update project
DELETE /api/projects/:id - Delete project
Task Routes
GET /api/tasks - Get all tasks
POST /api/tasks - Create a new task
PUT /api/tasks/:id - Update task
DELETE /api/tasks/:id - Delete task
Team Routes
GET /api/teams - Get team members
POST /api/teams/invite - Invite team member
Invitation Routes
GET /api/invitations - Get pending invitations
POST /api/invitations/:id/accept - Accept invitation
POST /api/invitations/:id/reject - Reject invitation
Authentication
The application uses JWT (JSON Web Tokens) for authentication. The token is stored in the browser's localStorage and sent with each protected request via the Authorization header.

Environment Variables
Frontend (.env)
VITE_API_BASE_URL - Backend API base URL
Backend (.env)
PORT - Server port (default: 5000)
MONGODB_URI - MongoDB connection string
JWT_SECRET - Secret key for JWT signing
Available Scripts
Frontend
npm run dev - Start development server
npm run build - Build for production
npm run preview - Preview production build
Backend
npm start - Start server
npm run dev - Start with nodemon (if configured)
Contributing
Fork the repository
Create a feature branch (git checkout -b feature/AmazingFeature)
Commit your changes (git commit -m 'Add some AmazingFeature')
Push to the branch (git push origin feature/AmazingFeature)
Open a Pull Request
License
This project is licensed under the MIT License.

Support
For support, email parasmp10@gmail.com or open an issue in the repository.
