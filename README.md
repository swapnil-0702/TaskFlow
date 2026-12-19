# TaskFlow – Personal Task Management Application

## 1. Project Overview

TaskFlow is a full-stack task management application built using the MERN stack. It helps users organize their daily work, manage tasks, track progress, and stay productive through a simple dashboard.

Users can create an account, log in securely, create and manage tasks, update task statuses, and filter tasks based on their requirements.

## 2. Features and Functionality

- **User Authentication:** Register, login, and logout securely.
- **Task Management:** Create, view, edit, and delete tasks.
- **Task Status:** Organize tasks into To Do, In Progress, and Done.
- **Priority Management:** Assign priorities to tasks.
- **Search and Filters:** Find tasks using search and filtering options.
- **Dashboard:** View task statistics and manage tasks from one place.
- **Due Dates:** Set deadlines for tasks.
- **User-specific Tasks:** Each user can manage their own tasks.

## 3. Technology Stack

| Area | Technologies |
|---|---|
| Frontend | React.js, Vite, CSS |
| Backend | Node.js, Express.js |
| Database | MongoDB Atlas, Mongoose |
| Authentication | JWT, bcrypt |
| API Communication | Axios |
| Development Tools | VS Code, Git, GitHub, Code0 |

## 4. Application Architecture

TaskFlow follows a client-server architecture.

### Frontend
- Built using React.js and Vite.
- Contains pages and reusable components.
- Uses Axios to communicate with backend REST APIs.
- Displays task information and dashboard statistics.

### Backend
- Built using Node.js and Express.js.
- Provides REST API endpoints.
- Uses routes and controllers to handle application logic.
- Uses JWT middleware to protect authenticated routes.
- Uses bcrypt for password hashing.

### Database
- MongoDB Atlas stores application data.
- Mongoose manages database models and operations.
- User and Task collections store account and task information.
- Each task is associated with its respective user.

### Application Workflow

1. The user interacts with the React frontend.
2. Axios sends requests to the Express backend.
3. Backend routes receive and process requests.
4. Controllers handle the application logic.
5. JWT middleware verifies protected requests.
6. Mongoose communicates with MongoDB Atlas.
7. The backend returns a response to the frontend.

**Architecture Flow:**

React Frontend → Axios → Express.js REST API → Routes and Controllers → Middleware → Mongoose → MongoDB Atlas

## 5. Folder Structure

```text
TaskFlow/
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── assets/
│   │   └── ...
│   ├── package.json
│   └── ...
│
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── .env.example
│   ├── package.json
│   └── server.js
│
├── screenshots/
│   ├── login.png
│   └── dashboard.png
│
├── .gitignore
└── README.md
```

*Adjust this structure if your actual project folders or filenames are different.*

## 6. Installation and Setup

### Prerequisites

- Node.js and npm
- MongoDB Atlas account
- Git

### Clone the Repository

```bash
git clone https://github.com/swapnil-0702/TaskFlow.git
cd TaskFlow
```

### Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file inside the backend folder:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
```

### Frontend Setup

Open another terminal:

```bash
cd frontend
npm install
```

## 7. How to Run the Application

### Start Backend

From the backend directory:

```bash
npm run dev
```

### Start Frontend

From the frontend directory:

```bash
npm run dev
```

Open the local URL displayed by Vite in your browser.

*Use the actual scripts defined in your frontend and backend `package.json` files.*

## 8. Screenshots and Demo

### Login Page

![TaskFlow Login](screenshots/login.png)

### Dashboard

![TaskFlow Dashboard](screenshots/dashboard.png)

**Live Demo:** Add your deployed application URL here if available.

## 9. AI Development Experience with Code0

Code0 was used as part of the development workflow to support understanding and analyzing the project.

It helped with exploring the codebase, understanding the application structure, and reviewing development work.

AI-assisted development was combined with manual coding, testing, and verification to ensure that the application worked as expected.

## 10. Code0 Activities

Document 3–5 activities that you genuinely performed using Code0.

For each activity, explain:

- **Task:** What you asked Code0 to help with.
- **Code0 Contribution:** What Code0 helped you understand or analyze.
- **Verification:** How you checked the result.
- **Outcome:** What you learned or improved.

### Activity 1: Project Structure Analysis
[Describe what you actually explored using Code0.]

### Activity 2: Backend Code Exploration
[Describe the actual routes, controllers, or backend flow you examined.]

### Activity 3: Authentication Flow Analysis
[Describe whether you used Code0 to trace or understand registration, login, or JWT authentication.]

### Activity 4: Task Management Flow
[Describe the actual task-related functionality you examined.]

### Activity 5: Code Review or Dependency Analysis
[Include this only if you genuinely performed this activity.]

---

## Future Improvements

- Task reminders and notifications.
- Improved task analytics.
- Additional dashboard customization.

## Repository

GitHub: https://github.com/swapnil-0702/TaskFlow


## 8. Screenshots

### Login Page
![Login](screenshots/login.png)

### Dashboard
![Dashboard](screenshots/dashboard.png)

### Task Board
![Task Board](screenshots/task-board.png)

### Create Task
![Create Task](screenshots/create-task.png)