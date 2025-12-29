# QUICK START - Complete Setup Guide

## ✅ What's Already Done

1. ✅ **Frontend** - Running on http://localhost:3000 (Next.js)
2. ✅ **Dependencies** - All installed (pnpm + npm)
3. ✅ **Environment Files** - Created with placeholders (`.env` files)
4. ✅ **Backend Code** - Fixed and ready to run
5. ✅ **Demo Data** - Routes created for sample tenant generation

---

## 🚀 Complete Setup (5 Minutes)

### Step 1: Start MongoDB (Terminal 1)

```bash
# Using Docker (recommended)
docker run -d --name saas-mongo -p 27017:27017 \
  -e MONGO_INITDB_ROOT_USERNAME=admin \
  -e MONGO_INITDB_ROOT_PASSWORD=admin123 \
  mongo:6

# OR if you have MongoDB installed locally
mongod
```

### Step 2: Start Backend (Terminal 2)

```bash
cd backend
npm run dev
```

**Expected Output:**

```
Server running on port 5000
MongoDB connected successfully
Starting analytics scheduler...
```

### Step 3: Frontend Already Running

Open http://localhost:3000 in your browser (should already be running from earlier)

---

## 📊 Creating Demo Tenant

Once all 3 services are running, create a demo tenant:

### Option A: Using cURL

```bash
curl -X POST http://localhost:5000/api/tenants/demo/create \
  -H "Content-Type: application/json" \
  -H "x-tenant-id: demo" \
  -d '{
    "tenantName": "My Test Company",
    "tenantId": "mycompany"
  }'
```

### Option B: Using PowerShell

```powershell
$body = @{
    tenantName = "My Test Company"
    tenantId = "mycompany"
} | ConvertTo-Json

Invoke-WebRequest -Uri "http://localhost:5000/api/tenants/demo/create" `
  -Method POST `
  -Headers @{"x-tenant-id"="demo"; "Content-Type"="application/json"} `
  -Body $body
```

### Response (Save This!)

```json
{
  "message": "Demo tenant created successfully",
  "tenantId": "mycompany",
  "tenantName": "My Test Company",
  "adminEmail": "admin@mycompany.com",
  "demoPassword": "DemoPassword123!",
  "users": [
    { "email": "admin@mycompany.com", "role": "admin" },
    { "email": "user1@mycompany.com", "role": "user" },
    { "email": "user2@mycompany.com", "role": "user" },
    { "email": "user3@mycompany.com", "role": "user" }
  ],
  "branding": {
    "primaryColor": "#3b82f6",
    "secondaryColor": "#e0e7ff"
  }
}
```

---

## 🔐 Login to Demo

1. Open http://localhost:3000/login in your browser
2. Enter credentials:
   - **Email**: `admin@mycompany.com`
   - **Password**: `DemoPassword123!`
3. Click "Login"

---

## 🎨 Test Features

### 1. View Dashboard

- See user list with sample users
- View usage analytics
- Check last login times

### 2. Upload Custom Logo (Admin Only)

1. Navigate to Branding settings (if available)
2. Click "Upload Logo"
3. Select any image file
4. See it applied instantly

### 3. Customize Brand Colors

1. Go to Branding settings
2. Change primary color (default: #3b82f6)
3. Save changes
4. See UI theme update in real-time

### 4. Create Additional Users

1. Navigate to User Management
2. Click "Add User"
3. Create new team members
4. They can login with their credentials

### 5. View Analytics

1. Check usage logs
2. See login history
3. View feature usage
4. Analytics reports generate every Monday at 8 AM

---

## 📝 API Endpoints Overview

### Authentication

```
POST   /api/auth/register          Register new user
POST   /api/auth/login             Login and get JWT token
GET    /api/auth/me                Get current user
POST   /api/auth/logout            Logout user
```

### Users

```
GET    /api/users                  List all users
POST   /api/users                  Create new user (admin)
PUT    /api/users/:id              Update user
DELETE /api/users/:id              Deactivate user (admin)
```

### Tenant

```
GET    /api/tenants                Get tenant info
PUT    /api/tenants                Update tenant (admin)
GET    /api/tenants/branding       Get branding settings
PUT    /api/tenants/branding       Update branding (admin)
POST   /api/tenants/demo/create    Create demo tenant ⭐
```

### Branding

```
POST   /api/branding/logo          Upload logo to S3 (admin)
GET    /api/branding               Get branding details
```

### Analytics

```
GET    /api/analytics/summary      Get analytics summary (admin)
GET    /api/analytics/logs         Get usage logs (admin)
GET    /api/analytics/reports      List reports (admin)
POST   /api/analytics/generate     Generate report (admin)
```

---

## 🔧 Update API Keys for Production

Edit `.env` and `backend/.env` files:

### AWS S3 (for logo uploads)

```env
AWS_ACCESS_KEY_ID=your_actual_aws_key
AWS_SECRET_ACCESS_KEY=your_actual_aws_secret
AWS_S3_BUCKET=your-bucket-name
AWS_REGION=us-east-1
```

### OpenAI (for AI analytics)

```env
OPENAI_API_KEY=sk-...your_openai_key
```

### OR Claude (alternative to OpenAI)

```env
# Use Claude instead - service will auto-detect
```

### Database (if using managed MongoDB)

```env
MONGODB_URI=mongodb+srv://user:pass@cluster.mongodb.net/saas-platform
```

### Security (IMPORTANT!)

```env
JWT_SECRET=your_strong_random_secret_key_here
JWT_EXPIRY=7d
```

---

## 🐳 Docker Deployment

### Using Docker Compose (with all services)

```bash
# Build and start everything
docker-compose up -d

# Check services
docker-compose ps

# View logs
docker-compose logs -f

# Stop everything
docker-compose down
```

Access the app at: http://localhost:5000

### Using Kubernetes

```bash
# Apply configuration
kubectl apply -f kubernetes.yaml

# Check status
kubectl get pods
kubectl get svc

# Port forward to local
kubectl port-forward svc/saas-app 5000:5000
```

Access the app at: http://localhost:5000

---

## 📋 Multi-Tenant Testing

### Test 1: Subdomain-Based Tenants (Local)

Add to your `/etc/hosts` (Windows: `C:\Windows\System32\drivers\etc\hosts`):

```
127.0.0.1    tenant1.localhost
127.0.0.1    tenant2.localhost
127.0.0.1    localhost
```

Then access:

- http://tenant1.localhost:3000
- http://tenant2.localhost:3000

### Test 2: Header-Based Tenants

```bash
# Tenant 1
curl -H "x-tenant-id: tenant1" http://localhost:5000/api/tenants

# Tenant 2
curl -H "x-tenant-id: tenant2" http://localhost:5000/api/tenants
```

Each tenant has completely isolated data!

---

## 🔍 Troubleshooting

### Frontend not loading?

```bash
# Check if port 3000 is in use
netstat -ano | findstr :3000

# If in use, kill the process
taskkill /PID <process_id> /F

# Restart frontend
cd /path/to/project
pnpm dev
```

### Backend won't start?

```bash
# Check port 5000
netstat -ano | findstr :5000

# Kill existing process if needed
taskkill /PID <process_id> /F

# Restart backend
cd backend
npm run dev
```

### MongoDB connection error?

```bash
# Verify MongoDB is running
# Check if port 27017 is listening
netstat -ano | findstr :27017

# If Docker:
docker ps  # Should show saas-mongo

# If not running, start it:
docker run -d --name saas-mongo -p 27017:27017 \
  -e MONGO_INITDB_ROOT_USERNAME=admin \
  -e MONGO_INITDB_ROOT_PASSWORD=admin123 \
  mongo:6
```

### Demo tenant creation fails?

```bash
# Check backend is running
curl http://localhost:5000/health

# Verify MongoDB credentials in .env:
MONGODB_URI=mongodb://admin:admin123@localhost:27017/saas-platform?authSource=admin
```

---

## 📊 Project Status Summary

| Component              | Status      | Port  | Notes                  |
| ---------------------- | ----------- | ----- | ---------------------- |
| **Frontend (Next.js)** | ✅ Running  | 3000  | Already started        |
| **Backend (Express)**  | ⚠️ Ready    | 5000  | Start: `npm run dev`   |
| **MongoDB**            | ⚠️ Ready    | 27017 | Start: `docker run...` |
| **Dependencies**       | ✅ Complete | -     | All installed          |
| **Environment Files**  | ✅ Complete | -     | With placeholders      |
| **Demo Tenant**        | ✅ Ready    | -     | Endpoint available     |

---

## 🎯 Next Steps

1. **Immediate** (5 min)

   - [ ] Start MongoDB (Terminal 1)
   - [ ] Start Backend (Terminal 2)
   - [ ] Create demo tenant
   - [ ] Login and test features

2. **Short Term** (30 min)

   - [ ] Upload custom logo
   - [ ] Change brand colors
   - [ ] Create additional users
   - [ ] Test multi-tenant isolation

3. **Production Ready** (1-2 hours)
   - [ ] Add real AWS S3 credentials
   - [ ] Add OpenAI/Claude API key
   - [ ] Update JWT_SECRET
   - [ ] Configure MongoDB backup
   - [ ] Setup domain routing
   - [ ] Deploy to cloud

---

## 📚 Documentation

- **README.md** - Full project documentation
- **REQUIREMENTS_VERIFICATION.md** - Requirements mapping
- **IMPLEMENTATION_SUMMARY.md** - Technical details
- **This file** - Quick start guide

---

## ✅ You're All Set!

Everything is ready to use. Just:

1. Start MongoDB
2. Start Backend
3. Create a demo tenant
4. Start testing!

Happy building! 🚀
