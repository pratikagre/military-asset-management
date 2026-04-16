# Military Asset Management System
## Assignment Reference Document

### Project Overview
The Military Asset Management System is a secure, role-based application designed to allow commanders and logistics personnel to securely track, transfer, purchase, and assign critical military assets. It provides a real-time dashboard with filtering and dynamic dossiers for individual assets across multiple military bases.

### Tech Stack & Architecture
- **Frontend**: React.js with Lucide icons. Uses a modern, responsive interface using CSS variables and dynamic components. React Router handles internal routing securely.
- **Backend**: Node.js with Express.js to construct RESTful APIs.
- **Database**: MongoDB (Mongoose ORM) to persist assignments, assets, users, and detailed transaction records.
- **Security**: JSON Web Tokens (JWT) for secure authentication and authorization.

### Data Models / Schema (MongoDB)
**User Schema**
`username` (String), `password` (String), `role` (Admin, Base Commander, Logistics Officer), `base` (String).

**Asset Schema**
`name` (String), `type` (Vehicle, Weapon, Ammunition, Equipment), `quantity` (Number), `base` (String), `assignedTo` (String), `status` (Active, In Maintenance, Expended, Decommissioned).

**Transaction Schema**
`transactionType` (Purchase, Transfer, Assignment, Expenditure), `assetId` (ObjectId), `quantity` (Number), `fromBase` (String), `toBase` (String), `assignedTo` (String), `notes` (String), `recordedBy` (ObjectId), `date` (Date).

### Role-Based Access Control (RBAC) Explanation
The application employs JWT tokens and middleware (`authorize` and `authenticate`) to control access depending on user roles:
1. **Admin**: Has global access. Can view, purchase, transfer, and assign assets for any base.
2. **Base Commander**: Can view assets assigned to their specific base. Can initiate transfers to other bases and assign/expend assets locally, but cannot directly perform new global purchases.
3. **Logistics Officer**: Can view and purchase assets for their specific base. Can also assign/expend localized assets, but cannot transfer assets to other bases.

### Setup Instructions
**Prerequisites**:
- Node.js (v18+)
- MongoDB daemon running locally or a MongoDB Atlas URI

**Backend Setup**:
1. Open a terminal and navigate to the backend: `cd backend`
2. Install dependencies: `npm install`
3. Optional: Create a `.env` file and set `MONGO_URI` and `JWT_SECRET`. Defaults are provided.
4. Start the server: `npm start`
5. *Seed Initial Users*: Send a POST request to `http://localhost:5000/api/auth/seed` to build initial user accounts.

**Frontend Setup**:
1. Open a new terminal and navigate to the frontend: `cd military-asset-management`
2. Install dependencies: `npm install`
3. Start the React server: `npm start`

### API Endpoints
- `POST /api/auth/login` - Authenticate users
- `POST /api/auth/seed` - Create default seed user accounts
- `GET /api/assets/` - Retrieve assets (filtered according to RBAC)
- `GET /api/assets/stats` - Fetch aggregate stats for the dashboard
- `PUT /api/assets/:id/status` - Update an asset's status
- `GET/POST /api/purchases/` - Procure new assets or view purchase log
- `GET/POST /api/transfers/` - Transfer assets between bases or view transfer log
- `GET/POST /api/assignments/` - Assign or expend assets locally, view log

### Login Credentials
The system provides a `seed` endpoint (`/api/auth/seed`) which initializes these credentials:
- **Admin**: Username: `admin`, Password: `password`
- **Base Commander**: Username: `commander_alpha` or `commander_beta`, Password: `password`
- **Logistics Officer**: Username: `logistics_alpha`, Password: `password`
