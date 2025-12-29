import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import passport from "passport";
import mongoSanitize from "express-mongo-sanitize";
import helmet from "helmet";
import { connectDB } from "./config/database.js";
import { setupPassport } from "./config/passport.js";
import { startAnalyticsScheduler } from "./jobs/analyticsScheduler.js";

dotenv.config();

// Initialize database connection
connectDB();

// Setup Passport authentication
setupPassport(passport);

// Start background jobs
startAnalyticsScheduler();

const app = express();

// Middleware
app.use(helmet());
app.use(cors());
app.use(mongoSanitize());
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ limit: "10mb", extended: true }));

app.use(passport.initialize());

app.use((req, res, next) => {
  // Try to get tenant from subdomain (e.g., tenant1.app.com)
  const subdomainMatch = req.hostname.split(".")[0];
  const isSubdomain =
    subdomainMatch &&
    !["www", "localhost"].includes(subdomainMatch) &&
    req.hostname.includes(".");

  // Fall back to x-tenant-id header
  const tenantId = isSubdomain ? subdomainMatch : req.headers["x-tenant-id"];

  if (!tenantId) {
    return res.status(400).json({ error: "Tenant identification required" });
  }

  req.tenantId = tenantId;
  req.tenant = { id: tenantId };
  next();
});

// Health check
app.get("/health", (req, res) => {
  res.json({ status: "OK", tenant: req.tenantId });
});

// Routes (will be added)
import authRoutes from "./routes/auth.js";
import usersRoutes from "./routes/users.js";
import tenantsRoutes from "./routes/tenants.js";
import analyticsRoutes from "./routes/analytics.js";

app.use("/api/auth", authRoutes);
app.use("/api/users", usersRoutes);
app.use("/api/tenants", tenantsRoutes);
app.use("/api/analytics", analyticsRoutes);

// Error handling
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(err.status || 500).json({
    error: err.message || "Internal Server Error",
    ...(process.env.NODE_ENV === "development" && { stack: err.stack }),
  });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

export default app;
