# Helpdesk Ticket Management System

A full-stack MERN application designed to streamline IT support operations by managing employee issues, ticket assignments, support communication, priority verification, and SLA deadlines.

The system provides role-based workflows for Employees, Support Staff, and Administrators, helping organizations track support requests from creation to resolution.

## Project Overview

In many organizations, IT issues are reported through informal communication, making it difficult to track requests, assign responsibilities, monitor progress, and maintain service deadlines.

This application provides a centralized helpdesk platform where employees can create tickets, support staff can manage assigned issues, and administrators can oversee the support workflow.

## Features

### Authentication and Role-Based Access Control
- User authentication using JWT.
- Password hashing using bcrypt.
- HttpOnly cookie-based authentication.
- Role-based authorization for Employee, Support Staff, and Admin.
- Protected frontend routes and backend APIs.
- Session revocation support using token versioning.

### Ticket Management
- Create support tickets with a title, description, and requested priority.
- View ticket details and ticket history.
- Track ticket status: Open, In Progress, Resolved, and Closed.
- Support ticket assignment to Support Staff.
- Filter tickets by status and priority.
- Role-based ticket visibility and access control.

### Ticket Communication
- Add comments to tickets.
- Maintain communication between employees and support personnel.
- Allow employees to follow updates on their own support requests.

### Priority Verification
- Employees submit a requested priority when creating a ticket.
- Administrators review and verify the requested priority.
- Administrators can confirm or adjust priority based on the actual urgency.
- The approved priority is stored separately from the employee's requested priority.
- SLA activation begins after priority verification.

### SLA Management
- Automatically calculate SLA deadlines using server-side time.
- Low Priority: 48 hours.
- Medium Priority: 24 hours.
- High Priority: 4 hours.
- Recalculate deadlines when an authorized administrator changes the approved priority.
- Detect overdue tickets.
- Exclude Resolved and Closed tickets from overdue detection.
- Display pending verification and SLA information in the frontend.

## User Roles

| Role | Responsibilities |
|---|---|
| Employee | Create tickets, view own tickets, follow updates, and comment |
| Support Staff | Manage assigned tickets, update status, and communicate through comments |
| Admin | View and manage tickets, assign support staff, verify priorities, and manage users |

## Technology Stack

### Frontend
- React.js
- Vite
- JavaScript
- CSS

### Backend
- Node.js
- Express.js
- REST APIs
- JWT Authentication
- bcrypt

### Database
- MongoDB
- Mongoose

### Development and Testing
- Git and GitHub
- VS Code
- Code0 AI development extension
- Google Antigravity for additional AI-assisted development
- Node.js test runner / existing backend test setup
- ESLint
- Vite production build

## Application Architecture

The application follows a frontend-backend architecture.

```text
React Frontend
      |
      | REST API Requests
      v
Express.js Backend
      |
      | Authentication and Authorization
      v
Controllers
      |
      v
Services
      |
      v
Repositories
      |
      v
MongoDB Database
```

The backend separates routes, controllers, services, repositories, models, and middleware to improve maintainability and keep business logic organized.

## Project Structure

```text
friga/
├── backend/
│   ├── config/
│   ├── models/
│   ├── controllers/
│   ├── routes/
│   ├── middleware/
│   ├── services/
│   ├── repositories/
│   ├── test/
│   ├── server.js
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── context/
│   │   └── ...
│   ├── package.json
│   └── ...
│
├── .gitignore
└── README.md
```

## Installation and Setup

### Prerequisites
- Node.js and npm
- MongoDB local instance or MongoDB Atlas
- Git

### 1. Clone the Repository

```bash
git clone YOUR_PUBLIC_GITHUB_REPOSITORY_URL
cd friga
```

### 2. Install Backend Dependencies

```bash
cd backend
npm install
```

### 3. Configure Backend Environment Variables

Create a `.env` file inside the backend directory.

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secure_random_secret
```

Use your actual project's required environment variable names. Never commit real credentials or secrets.

### 4. Start the Backend

```bash
npm run dev
```

### 5. Install Frontend Dependencies

Open a new terminal:

```bash
cd frontend
npm install
```

### 6. Configure Frontend API URL

Create the frontend environment file if required by your setup.

```env
VITE_API_BASE_URL=http://localhost:5000
```

Use the actual backend URL and frontend configuration expected by the project.

### 7. Start the Frontend

```bash
npm run dev
```

Open the local URL displayed by Vite in the terminal.

## Testing

The backend includes automated tests covering authentication, ticket access control, ticket model behavior, and SLA functionality.

Reported verification results after SLA priority verification implementation:

- Backend tests: 22 passed.
- Frontend ESLint: 0 errors and 0 warnings.
- Frontend production build: Successful.

Live MongoDB and full browser-based end-to-end verification should be performed separately.

## Screenshots and Demonstration



### Application Screenshots

![Screenshot 1](docs/screenshots/image.png)

![Screenshot 2](docs/screenshots/image-1.png)

![Screenshot 3](docs/screenshots/image-2.png)

![Screenshot 4](docs/screenshots/image-3.png)

![Screenshot 5](docs/screenshots/image-4.png)

![Screenshot 6](docs/screenshots/image-5.png)

![Screenshot 7](docs/screenshots/image-6.png)

![Screenshot 8](docs/screenshots/image-7.png)

### Demo Video

Demo video link will be added later.


Demo video: Add your demonstration link here.

## AI-Assisted Development Experience

AI tools were used as development assistants to improve productivity, inspect the existing implementation, identify potential issues, and assist with incremental feature development.

### Code0 Development Activities

Code0 was used to assist with incremental frontend development and code review. The following tasks were completed with Code0 assistance and recorded in the project's `.code0/tasks/` directory.

#### Task 1: React + Vite Ticket Management UI

**Objective:** Build the frontend ticket-management workflows and organize the application into reusable components and services.

**Code0 assistance:**
- Implemented routed ticket list, creation, and detail workflows.
- Organized frontend components, pages, services, and utilities.
- Added navigation and an Axios ticket API client.
- Integrated the UI with the specified API endpoints and ticket enums.

**Independent verification:** The implemented frontend workflows were reviewed and tested locally.

#### Task 2: Frontend Review and Bug Fixes

**Objective:** Review existing UI and workflows for bugs, duplicated code, missing error handling, and responsiveness issues.

**Code0 assistance:**
- Reviewed frontend components and ticket workflows.
- Improved API error handling.
- Addressed responsive layout issues using plain CSS.
- Reviewed component responsibilities and code organization.

**Independent verification:** Frontend ESLint and production build were run locally. Manual application workflows were also checked.

#### AI-Assisted Development and Verification

Code0 was used for the documented frontend development and review tasks. Google Antigravity was also used for additional AI-assisted development, including SLA tracking and Admin priority verification.

AI-generated changes were reviewed and tested rather than accepted without verification. Tools and contributions are described separately to maintain transparency.


## Future Improvements

- Automated SLA escalation.
- Email or in-app notifications.
- Ticket activity audit history.
- Dashboard analytics and support performance metrics.
- Automated end-to-end testing.

## Author

**Pallapu Praveen Kumar**

Software Developer Intern Applicant

GitHub: https://github.com/PALLAPUPRAVEEN19

LinkedIn: https://www.linkedin.com/in/pallapu-praveen-kumar-262155395/
