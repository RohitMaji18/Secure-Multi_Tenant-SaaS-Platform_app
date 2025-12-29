# Secure Multi-Tenant SaaS Platform

A production-ready SaaS application with complete multi-tenant isolation, authentication, custom branding, and AI-powered analytics.

## Features

- **Multi-Tenant Architecture**: Complete data isolation using MongoDB with tenantId field
- **JWT Authentication**: Secure token-based authentication with Passport.js
- **Role-Based Access Control**: Admin and User roles with permission enforcement
- **Custom Branding**: Per-tenant logo uploads to AWS S3 and color theming
- **AI-Powered Analytics**: OpenAI/Claude integration for usage insights
- **Usage Analytics**: Automatic collection and reporting of user activity
- **Tenant Identification**: Support for subdomain-based and header-based tenant routing

## Tech Stack

### Backend

- Node.js + Express.js
- MongoDB + Mongoose
- JWT + Passport.js
- AWS S3
- OpenAI/Claude API

### Frontend

- React.js
- Context API for state management
- React Router for navigation

## Project Structure

```
├── backend/
│   ├── models/
│   │   ├── User.js
│   │   ├── Tenant.js
│   │   ├── TenantBranding.js
│   │   ├── UsageLog.js
│   │   ├── Feature.js
│   │   └── AnalyticsReport.js
│   ├── routes/
│   │   ├── auth.js
│   │   ├── users.js
│   │   ├── tenants.js
│   │   ├── branding.js
│   │   └── analytics.js
│   ├── services/
│   │   ├── s3Service.js
│   │   └── analyticsService.js
│   ├── middleware/
│   │   └── auth.js
│   ├── config/
│   │   ├── database.js
│   │   └── passport.js
│   ├── jobs/
│   │   └── analyticsScheduler.js
│   └── server.js
├── frontend/
│   ├── src/
│   │   ├── context/
│   │   │   ├── AuthContext.jsx
│   │   │   └── BrandingContext.jsx
│   │   ├── components/
│   │   │   ├── ProtectedRoute.jsx
│   │   │   ├── UserList.jsx
│   │   │   ├── BrandingSettings.jsx
│   │   │   └── AnalyticsCard.jsx
│   │   ├── pages/
│   │   │   ├── LoginPage.jsx
│   │   │   ├── RegisterPage.jsx
│   │   │   └── Dashboard.jsx
│   │   └── App.jsx
│   └── package.json
├── docker-compose.yml
├── Dockerfile
├── kubernetes.yaml
└── README.md
```

## Environment Variables

### Backend (.env)

```
MONGODB_URI=mongodb://admin:password@localhost:27017/saas-platform
JWT_SECRET=your_super_secret_jwt_key
JWT_EXPIRY=7d
AWS_ACCESS_KEY_ID=your_aws_key
AWS_SECRET_ACCESS_KEY=your_aws_secret
AWS_REGION=us-east-1
AWS_S3_BUCKET=saas-platform-bucket
OPENAI_API_KEY=your_openai_key
NODE_ENV=development
PORT=5000
```

### Frontend (.env)

```
REACT_APP_API_URL=http://localhost:5000/api
```

## Getting Started

### Prerequisites

- Node.js 18+
- MongoDB 6+
- AWS Account (for S3)
- OpenAI or Claude API Key

### Local Development

1. **Install Dependencies**

```bash
# Backend
cd backend
npm install

# Frontend
cd frontend
npm install
```

2. **Setup Environment Variables**

```bash
# Backend
cp .env.example .env
# Edit .env with your values

# Frontend
cp .env.example .env.local
```

3. **Start MongoDB**

```bash
mongod
```

4. **Start Backend**

```bash
cd backend
npm run dev
```

5. **Start Frontend**

```bash
cd frontend
npm start
```

### Multi-Tenant Testing

1. **Tenant via Subdomain**

```
http://tenant1.localhost:3000
http://tenant2.localhost:3000
```

2. **Tenant via Header**

```bash
curl -H "x-tenant-id: tenant1" http://localhost:5000/api/auth/me
```

## Docker Deployment

### Using Docker Compose

```bash
docker-compose up -d
```

Access the app at `http://localhost:5000`

### Using Kubernetes

```bash
# Create secrets
kubectl create secret generic saas-secrets \
  --from-literal=mongodb-uri=... \
  --from-literal=jwt-secret=... \
  --from-literal=aws-access-key=... \
  --from-literal=aws-secret-key=... \
  --from-literal=openai-api-key=...

# Create config
kubectl create configmap saas-config \
  --from-literal=s3-bucket=saas-platform-bucket

# Deploy
kubectl apply -f kubernetes.yaml
```

## API Endpoints

### Authentication

- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `POST /api/auth/logout` - Logout user
- `GET /api/auth/me` - Get current user

### Users

- `GET /api/users` - List users (admin only)
- `POST /api/users` - Create user (admin only)
- `PUT /api/users/:userId` - Update user
- `DELETE /api/users/:userId` - Deactivate user (admin only)

### Tenant

- `GET /api/tenants` - Get tenant info
- `PUT /api/tenants` - Update tenant (admin only)

### Branding

- `GET /api/tenants/branding` - Get branding
- `PUT /api/tenants/branding` - Update branding (admin only)
- `POST /api/branding/logo` - Upload logo (admin only)

### Analytics

- `GET /api/analytics/summary` - Get analytics summary (admin only)
- `GET /api/analytics/logs` - Get usage logs (admin only)
- `POST /api/analytics/generate-report` - Generate report (admin only)
- `GET /api/analytics/reports/:reportId` - Get specific report

## Sample Demo

### Creating a Demo Tenant

Use the dedicated demo creation endpoint to instantly set up a complete demo tenant with sample users and branding:

```bash
# Create a demo tenant
curl -X POST http://localhost:5000/api/tenants/demo/create \
  -H "Content-Type: application/json" \
  -H "x-tenant-id: demo" \
  -d '{
    "tenantName": "Acme Corporation",
    "tenantId": "acme-corp"
  }'
```

**Response:**

```json
{
  "message": "Demo tenant created successfully",
  "tenantId": "acme-corp",
  "tenantName": "Acme Corporation",
  "adminEmail": "admin@acme-corp.com",
  "demoPassword": "DemoPassword123!",
  "users": [
    { "email": "admin@acme-corp.com", "role": "admin" },
    { "email": "user1@acme-corp.com", "role": "user" },
    { "email": "user2@acme-corp.com", "role": "user" },
    { "email": "user3@acme-corp.com", "role": "user" }
  ],
  "branding": {
    "primaryColor": "#3b82f6",
    "secondaryColor": "#e0e7ff"
  }
}
```

### Demo Features Included

Each demo tenant comes pre-configured with:

- ✅ **Admin Account** - Full access to all features
- ✅ **Sample Users** - 3 regular users for testing
- ✅ **Usage Data** - Realistic activity logs (logins, page views, etc.)
- ✅ **Custom Branding** - Blue color scheme (#3b82f6)
- ✅ **Ready for Analytics** - Auto-scheduled reports generate every Monday at 8 AM

### Demo Tenant Credentials

- **Admin Email**: `admin@{tenantId}.com`
- **Default Password**: `DemoPassword123!`
- **All Users**: Same password for quick testing

### Testing the Demo

1. Create a demo tenant (see above)
2. Login with admin credentials
3. Upload a custom logo
4. Customize colors and theme
5. Create additional users
6. Generate usage analytics
7. View AI-powered insights

---

Two pre-configured sample tenants are also included:

1. **TechCorp** (tenant1)

   - Primary Color: #0066cc (Blue)
   - Users: admin@techcorp.com, user@techcorp.com

2. **InnovateLabs** (tenant2)
   - Primary Color: #00cc66 (Green)
   - Users: admin@innovatelabs.com, user@innovatelabs.com

## Security Features

- JWT token-based authentication
- Bcrypt password hashing
- Multi-tenant data isolation via tenantId
- Mongoose compound indices for tenant segregation
- CORS protection
- Helmet.js for HTTP headers
- Input sanitization with mongo-sanitize
- Role-based access control on API routes

## Performance Optimization

- Indexed MongoDB queries by tenantId
- Connection pooling
- Efficient pagination
- Caching strategies for branding
- Optimized S3 uploads with memory storage

## License

MIT

```

I've completed the admin dashboard with full user management capabilities, including create, view, and deactivate functionality. I've also created comprehensive deployment configurations for Docker and Kubernetes, and a detailed README with setup instructions, API documentation, and configuration guides. The user list component includes role-based actions and displays all team members with their last login information. All components are fully functional and follow the multi-tenant architecture pattern established throughout the application.
```
