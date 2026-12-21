# CloudPulse – Incident & Service Management Platform

## Overview

CloudPulse is a MERN-stack web application designed to help engineering teams manage software services and track technical incidents through a centralized dashboard.

It allows users to monitor service statuses, report incidents, assign severity levels, update incident progress, and manage service information.

## Screenshots

### Dashboard
![CloudPulse Dashboard](Screenshots/dashboard1.png)

### Recent incidents and Service Health
![CloudPulse Dashboard](Screenshots/recent_incidents.png)

### Service Management
![Service Management](Screenshots/services.png)

### Incident Management
![Incident Management](Screenshots/incident.png)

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
git clone https://github.com/TanishqGupta1205/CloudPulse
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

Code0 (VS Code Extension) was used during the development of CloudPulse to assist with code understanding, frontend implementation, dashboard visualization, and verification.


## AI-Assisted Development – Code0

Code0 (VS Code Extension) was used during the development of CloudPulse to assist with code understanding, frontend planning, dashboard implementation, error handling, and code verification.

### Code0-Assisted Development Activities

| No. | Activity | Code0 Contribution | Independent Verification |
|---|---|---|---|
| 1 | Incident Model Review | Inspected the `Incident.js` Mongoose model and helped understand schema fields, data types, validation rules, severity levels, incident statuses, and service references. Identified a validation typo involving the description field. | Reviewed the suggested correction and checked that the description field used the correct `required` validation property. Verified that the schema matched the incident management requirements. |
| 2 | React Frontend Implementation Planning | Inspected the existing frontend and prepared an implementation plan for the dashboard, incident management, and service management. Suggested approaches for API integration, loading states, error handling, and CRUD workflows. | Reviewed the proposed plan before approving it. Checked that the planned features matched the existing backend APIs and project requirements. |
| 3 | Dashboard Visualization Implementation | Modified `App.jsx` and `App.css` to implement a seven-day incident trend, incident severity distribution, and service health breakdown using application data. | Reviewed the dashboard calculations and data sources. Checked that the incident trend used creation dates and that the visualizations reflected the available incident and service data. |
| 4 | Error Handling and Dashboard Refinement | Improved dashboard API error handling, added a dedicated error state, maintained separate loading and empty-data states, and refined dashboard spacing, layout, and responsiveness. | Reviewed the updated error-handling logic and checked that API failures were not incorrectly displayed as zero-count charts. Reviewed the existing service and incident CRUD functionality. |
| 5 | Code Quality and Build Verification | Used Code0 to run frontend lint and production build checks after implementation. | Reviewed the command outputs and confirmed that lint completed without findings and the production build completed successfully. |

### Independent Verification

Code0 was used as a development assistant, not as a replacement for understanding or testing the application. Its suggestions and code modifications were reviewed to ensure they aligned with the project requirements. Frontend lint and production build checks were completed successfully.


## Future Improvements

- User authentication and role-based access.
- Automated service monitoring.
- Email notifications for critical incidents.
- Incident activity logs and analytics.

## Author

**Tanishq Gupta**

