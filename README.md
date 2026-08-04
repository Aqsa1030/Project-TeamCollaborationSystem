# Project & Team Collaboration System (Premium Version)

A high-performance, professional MERN stack application designed for seamless project management and team collaboration. Featuring a modern, high-end GUI built with Tailwind CSS and Framer Motion.

## 🚀 Key Features

- **Premium Dashboard**: Real-time analytics, task performance charts (Recharts), and a live activity feed.
- **Full CRUD Functionality**: Seamlessly create, read, update, and delete Projects, Tasks, and Teams using modern modal interfaces.
- **Team Management**: Centralized hub for team creation, member tracking, and role assignments.
- **Task Kanban Board**: Organize work with priorities (High/Medium/Low), due dates, and status tracking (Todo, In Progress, Review, Completed).
- **File Sharing System**: Dedicated module for document management and project asset sharing.
- **Account Settings**: Complete profile management including name, email, and secure password updates.
- **Advanced UI/UX**: Responsive design, smooth transitions, glassmorphism effects, and professional iconography (Lucide).

## 🛠 Technology Stack

- **Frontend**: React 18, Tailwind CSS v3, Framer Motion, Recharts, Lucide React, Axios.
- **Backend**: Node.js, Express.js, JWT Authentication, Bcrypt.js.
- **Database**: MongoDB (Mongoose ODM).

## 📦 Installation & Setup

### Prerequisites
- Node.js (v18+)
- MongoDB (Local or Atlas)

### 1. Backend Configuration
```bash
cd backend
npm install
```
Create a `.env` file in the `backend` folder:
```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/collab-system
JWT_SECRET=your_secure_jwt_secret
```
Start the server:
```bash
npm start
```

### 2. Frontend Configuration
```bash
cd frontend
npm install
```
Start the development server:
```bash
npm run dev
```

## 📖 API & Database
Refer to `API_DOCS.md` and `DATABASE_SCHEMA.md` for detailed technical specifications and the ER Diagram.
