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

Add screenshots of the following workflows:

1. Login and registration.
![alt text](image.png)
![alt text](image-1.png)
2. Employee dashboard and ticket creation.
![alt text](image-2.png)
![alt text](image-3.png)
3. Ticket details and comments.
![alt text](image-4.png)
4. Support Staff assigned tickets and status updates.
![alt text](image-5.png)
5. Admin ticket management and priority verification.
![alt text](image-6.png)
6. Employee dashboard showing the approved SLA deadline.
![alt text](image-7.png)


Demo video: Add your demonstration link here.

## AI-Assisted Development Experience

AI tools were used as development assistants to improve productivity, inspect the existing implementation, identify potential issues, and assist with incremental feature development.

### Code0 Development Activities

Document the following activities based on the actual Code0 sessions used during development.

1. **Backend Authentication and RBAC**
   - Used Code0 to assist with implementing and reviewing authentication and role-based access.
   - Independently verified login behavior, protected routes, and authorization tests.

2. **Ticket Management APIs**
   - Used Code0 to assist with ticket creation, retrieval, assignment, status updates, and comments.
   - Verified API behavior and ticket access restrictions through tests.

3. **Frontend Ticket Workflow**
   - Used Code0 to assist with React ticket creation, ticket listing, and ticket details UI.
   - Independently checked frontend behavior and production build.

4. **SLA Management**
   - Used AI assistance to develop SLA deadline calculation, priority-based durations, and overdue detection.
   - Verified backend tests, frontend lint, and production build.

5. **Admin Priority Verification**
   - Used AI assistance to implement requested priority review and Admin approval before activating SLA.
   - Independently reviewed authorization rules and tests for unauthorized priority verification.

AI-generated changes were reviewed and tested rather than accepted without verification.

## Known Limitations

- Live database integration and full browser-based end-to-end workflows require additional manual verification.
- Automatic SLA escalation and notifications are not currently implemented.
- SLA durations are currently fixed configuration values.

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
