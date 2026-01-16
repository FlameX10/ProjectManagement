import express from 'express';
import cors from 'cors';
import morgan from 'morgan';


import cookieParser from "cookie-parser"

const app = express();

app.use(cookieParser());




app.use(cors({
  origin: [
    "http://localhost:5174",
    "http://localhost:3000",
    "https://project-2125-frontend.vercel.app",
    "https://project-2125-frontend-muaczdows-vishhh2125s-projects.vercel.app",
    "https://project-2125-frontend-git-main-vishhh2125s-projects.vercel.app"
  ],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true, limit: "16kb" }));
app.use(morgan('dev')); 



//routes
import userRouter from './routes/user.routes.js'
import projectRouter from './routes/project.routes.js'
import invitationRouter from './routes/invitation.routes.js'
import taskRouter from './routes/task.routes.js'

app.use("/api/v1/users", userRouter)
app.use("/api/v1/projects", projectRouter)
app.use("/api/v1/invitations", invitationRouter)
app.use("/api/v1/tasks", taskRouter)







export default app;