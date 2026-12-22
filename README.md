# HRMS – Driver Recruitment Management System

A full-stack Human Resource Management System designed to streamline driver recruitment, candidate screening, onboarding, document verification, and recruitment analytics.

## Overview

The HRMS Driver Recruitment Management System provides a centralized platform for managing the complete driver recruitment lifecycle with role-based access control.

## Technology Stack

**Frontend**
- React 18
- JavaScript
- Ant Design
- Axios
- Recharts
- React Router DOM

**Backend**
- Node.js
- Express.js
- RESTful APIs
- JWT Authentication
- bcryptjs
- Multer

**Database & Cloud**
- MongoDB Atlas
- Mongoose
- Cloudinary

## Main Features

### 1. Dashboard
- Live recruitment statistics
- Driver and application summaries
- Recruitment status charts
- Pending document statistics

### 2. Job Management
- Create and manage job openings
- Update job information
- Manage vacancies and job status

### 3. Candidate Management
- Register and manage driver profiles
- Maintain driving license information
- Search and manage candidate records

### 4. Application Management
- Link candidates with job openings
- Track application progress
- Update recruitment statuses
- Maintain application notes

### 5. Driver Onboarding
- Track onboarding progress
- Update onboarding status
- Maintain onboarding notes

### 6. Document Management
- Upload driver documents
- Store documents using Cloudinary
- Preview uploaded documents
- Verify or reject documents
- Maintain verification remarks

### 7. Reports & Analytics
- Recruitment statistics
- Application status reports
- Driver status reports
- Document verification reports
- Export reports to CSV

### 8. User Management
- Create and manage users
- Assign Admin, HR Manager, and Recruiter roles
- Activate or deactivate accounts
- Role-based permissions

## User Roles

| Role | Access |
|---|---|
| Admin | Full system administration |
| HR Manager | Recruitment and HR operations |
| Recruiter | Candidate and application operations |

## Project Structure

```text
hrms-driver-recruitment/
│
├── client/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── layouts/
│   │   ├── pages/
│   │   └── services/
│   └── package.json
│
├── server/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── .env.example
│   └── server.js
│
├── .gitignore
└── README.md
```

## Installation and Setup

### Prerequisites
- Node.js
- npm
- MongoDB Atlas account
- Cloudinary account

### 1. Clone the repository

```bash
git clone https://github.com/Shaik-Roshan786/hrms-driver-recruitment-management-system.git
cd hrms-driver-recruitment
```

### 2. Install backend dependencies

```bash
cd server
npm install
```

### 3. Configure environment variables

Create a `.env` file inside the `server` folder using `.env.example` as a reference.

Configure your MongoDB Atlas connection, JWT secret, and Cloudinary credentials.

### 4. Start the backend

```bash
npm run dev
```

Backend runs at:

`http://localhost:5000`

### 5. Install frontend dependencies

Open another terminal:

```bash
cd client
npm install
```

### 6. Start the frontend

```bash
npm run dev
```

Frontend runs at:

`http://localhost:5173`

## Security
- JWT-based authentication
- Password hashing using bcryptjs
- Role-based access control
- Protected API endpoints
- Inactive account restrictions
- Secure document storage through Cloudinary

## Developer

**Roshan Shaik**

Full Stack Developer | Forward Deployed Engineer

## License

This project is developed for portfolio and demonstration purposes.