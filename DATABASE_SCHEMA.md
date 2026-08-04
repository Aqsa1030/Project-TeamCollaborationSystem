# Database Schema Documentation

The system uses MongoDB as its primary database. The data model is designed to support complex relationships between users, teams, projects, and tasks while maintaining high performance through normalized collections and strategic population.

## Core Collections

The following tables describe the schema for each core collection in the database.

### Users Collection
Stores user account information and authentication credentials.

| Field | Type | Description |
| :--- | :--- | :--- |
| `_id` | ObjectId | Primary Key |
| `name` | String | Full name of the user |
| `email` | String | Unique email address (indexed) |
| `password` | String | Hashed password string |
| `role` | String | User role (admin/member) |

### Teams Collection
Defines team structures and membership.

| Field | Type | Description |
| :--- | :--- | :--- |
| `_id` | ObjectId | Primary Key |
| `name` | String | Team name |
| `members` | Array | List of member ObjectIds and roles |
| `createdBy` | ObjectId | Reference to the User who created the team |

### Projects Collection
Tracks high-level project progress and team alignment.

| Field | Type | Description |
| :--- | :--- | :--- |
| `_id` | ObjectId | Primary Key |
| `name` | String | Project name |
| `team` | ObjectId | Reference to the parent Team |
| `status` | String | Current status (planning/in-progress/etc.) |
| `createdBy` | ObjectId | Reference to the User who created the project |

### Tasks Collection
Manages individual work items and assignments.

| Field | Type | Description |
| :--- | :--- | :--- |
| `_id` | ObjectId | Primary Key |
| `title` | String | Task title |
| `project` | ObjectId | Reference to the parent Project |
| `assignedTo` | ObjectId | Reference to the assigned User |
| `status` | String | Current status (todo/in-progress/completed) |
| `priority` | String | Task priority (low/medium/high) |

## Entity Relationship Overview

The relationships between entities are established through MongoDB ObjectIds. A **Team** can have multiple **Members** (Users) and multiple **Projects**. Each **Project** contains multiple **Tasks**, which are assigned to individual **Users**. **Activities** and **Notifications** are linked to both **Users** and the specific entities they relate to (Projects or Tasks).
