# API Documentation

The Project & Team Collaboration System provides a RESTful API for managing all core functionalities. All requests should be made to the base URL `http://localhost:5000/api`. Authentication is handled via JWT tokens, which must be included in the `Authorization` header as `Bearer <token>` for all protected routes.

## Authentication Endpoints

The authentication module handles user registration and secure login. Passwords are encrypted using bcrypt before being stored in the database.

| Endpoint | Method | Description | Request Body |
| :--- | :--- | :--- | :--- |
| `/auth/register` | POST | Register a new user account | `{ name, email, password }` |
| `/auth/login` | POST | Authenticate user and get token | `{ email, password }` |

## Team Management Endpoints

Teams serve as the organizational unit for projects and members. Only team administrators can add or remove members.

| Endpoint | Method | Description | Auth Required |
| :--- | :--- | :--- | :--- |
| `/teams` | POST | Create a new team | Yes |
| `/teams` | GET | List all teams user belongs to | Yes |
| `/teams/:id` | GET | Get detailed team information | Yes |
| `/teams/:id/members` | POST | Add a new member to the team | Yes |

## Project Endpoints

Projects are created within teams and track high-level progress. They support various statuses from planning to completion.

| Endpoint | Method | Description | Auth Required |
| :--- | :--- | :--- | :--- |
| `/projects` | POST | Create a new project | Yes |
| `/projects` | GET | List projects with optional filtering | Yes |
| `/projects/:id` | GET | Get project details and team info | Yes |
| `/projects/:id` | PUT | Update project status or details | Yes |

## Task & Activity Endpoints

Tasks are the granular units of work within projects. Every significant action on a task or project is logged in the activity timeline.

| Endpoint | Method | Description | Auth Required |
| :--- | :--- | :--- | :--- |
| `/tasks` | POST | Create a new task in a project | Yes |
| `/tasks` | GET | List tasks with status/priority filters | Yes |
| `/tasks/:id` | PUT | Update task status, priority, or assignee | Yes |
| `/dashboard/stats` | GET | Retrieve summary statistics for dashboard | Yes |
| `/notifications` | GET | Get recent user notifications | Yes |
