# CloudPulse – Incident & Service Management Platform

## Overview

CloudPulse is a MERN-stack web application designed to help engineering teams manage software services and track technical incidents through a centralized dashboard.

It allows users to monitor service statuses, report incidents, assign severity levels, update incident progress, and manage service information.

## Features

- **Dashboard:** View an overview of services and incidents.
- **Service Management:** Add, view, update, and delete software services.
- **Incident Management:** Create, view, edit, and delete incident reports.
- **Severity Management:** Categorize incidents as Low, Medium, High, or Critical.
- **Incident Tracking:** Track incidents through Investigating, Identified, and Resolved statuses.
- **Service Status:** Manage Operational, Degraded, and Outage statuses.
- **Database Integration:** Store and retrieve application data using MongoDB.
- **Error Handling:** Handle API errors and invalid inputs.

## Technology Stack

| Technology | Purpose |
|---|---|
| React.js | Frontend development |
| Node.js | Backend runtime |
| Express.js | REST API development |
| MongoDB | Database |
| Mongoose | MongoDB object modeling |
| Axios | API communication |
| CSS | Frontend styling |

## Application Architecture

CloudPulse follows a client-server architecture.

```text
CloudPulse
│
├── client/
│   ├── React Components
│   ├── Pages
│   ├── API Integration
│   └── Styling
│
├── server/
│   ├── models/
│   │   ├── Service.js
│   │   └── Incident.js
│   │
│   ├── routes/
│   │   ├── serviceRoutes.js
│   │   └── incidentRoutes.js
│   │
│   ├── server.js
│   └── .env
│
└── README.md
```

## API Endpoints

### Services

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/services` | Retrieve all services |
| POST | `/api/services` | Create a service |
| PUT | `/api/services/:id` | Update a service |
| DELETE | `/api/services/:id` | Delete a service |

### Incidents

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/incidents` | Retrieve all incidents |
| POST | `/api/incidents` | Create an incident |
| PUT | `/api/incidents/:id` | Update an incident |
| DELETE | `/api/incidents/:id` | Delete an incident |

## Installation and Setup

### Prerequisites

- Node.js and npm
- MongoDB Atlas account or local MongoDB installation
- Git

### 1. Clone the repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd CloudPulse
```

### 2. Setup the backend

```bash
cd server
npm install
```

Create a `.env` file inside the server directory:

```env
PORT=5000
MONGO_URI=YOUR_MONGODB_CONNECTION_STRING
```

Start the backend:

```bash
npm run dev
```

### 3. Setup the frontend

Open another terminal:

```bash
cd client
npm install
npm run dev
```

Open the local URL displayed by Vite in your browser.

## Testing

The application should be tested for:

- Creating and retrieving services.
- Updating service details and statuses.
- Deleting services.
- Creating and retrieving incidents.
- Updating incident severity and status.
- Deleting incidents.
- Validating required fields and invalid inputs.
- Checking frontend API integration and error handling.

## AI-Assisted Development – Code0

Code0 was used during development as an AI-assisted coding and debugging tool.

The following activities document its actual contributions:

1. **Incident Model Review:** Used Code0 to inspect the Mongoose Incident schema and identify a validation issue involving the required description field. Independently reviewed the schema and its validation rules.

2. **[Add actual Code0 activity]:** Describe the task, what Code0 suggested, and how you verified the result.

3. **[Add actual Code0 activity]:** Describe the task, what Code0 helped with, and the final outcome.

4. **[Optional actual Code0 activity]:** Describe another development or debugging task.

All generated or suggested code was reviewed and tested as part of the development process.

## Future Improvements

- User authentication and role-based access.
- Automated service monitoring.
- Email notifications for critical incidents.
- Incident activity logs and analytics.

## Author

**Tanishq Gupta**

