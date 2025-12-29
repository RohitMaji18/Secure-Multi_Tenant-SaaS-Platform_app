import express from "express";
import Tenant from "../models/Tenant.js";
import TenantBranding from "../models/TenantBranding.js";
import User from "../models/User.js";
import { authenticateToken, authorizeRole } from "../middleware/auth.js";
import UsageLog from "../models/UsageLog.js";

const router = express.Router();

// Get tenant details
router.get("/", authenticateToken, async (req, res) => {
  try {
    let tenant = await Tenant.findOne({ tenantId: req.tenantId });

    if (!tenant) {
      tenant = new Tenant({
        tenantId: req.tenantId,
        name: req.tenantId,
        email: "admin@" + req.tenantId + ".com",
      });
      await tenant.save();
    }

    const branding = await TenantBranding.findOne({ tenantId: req.tenantId });

    res.json({
      tenant,
      branding: branding || {
        tenantId: req.tenantId,
        primaryColor: "#0066cc",
      },
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update tenant settings (admin only)
router.put("/", authenticateToken, authorizeRole("admin"), async (req, res) => {
  try {
    const { name, subscription } = req.body;

    const tenant = await Tenant.findOne({ tenantId: req.tenantId });

    if (!tenant) {
      return res.status(404).json({ error: "Tenant not found" });
    }

    if (name) tenant.name = name;
    if (subscription) {
      tenant.subscription = { ...tenant.subscription, ...subscription };
    }

    await tenant.save();

    await UsageLog.create({
      tenantId: req.tenantId,
      userId: req.user.userId,
      action: "tenant_updated",
      details: { name, subscription },
    });

    res.json(tenant);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get tenant branding
router.get("/branding", async (req, res) => {
  try {
    let branding = await TenantBranding.findOne({ tenantId: req.tenantId });

    if (!branding) {
      branding = new TenantBranding({ tenantId: req.tenantId });
      await branding.save();
    }

    res.json(branding);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update branding (admin only)
router.put(
  "/branding",
  authenticateToken,
  authorizeRole("admin"),
  async (req, res) => {
    try {
      const { primaryColor, secondaryColor, fonts } = req.body;

      let branding = await TenantBranding.findOne({ tenantId: req.tenantId });

      if (!branding) {
        branding = new TenantBranding({ tenantId: req.tenantId });
      }

      if (primaryColor) branding.primaryColor = primaryColor;
      if (secondaryColor) branding.secondaryColor = secondaryColor;
      if (fonts) branding.fonts = fonts;

      await branding.save();

      await UsageLog.create({
        tenantId: req.tenantId,
        userId: req.user.userId,
        action: "branding_updated",
        details: { primaryColor, secondaryColor },
      });

      res.json(branding);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }
);

// Demo route: Create a demo tenant with sample data
router.post("/demo/create", async (req, res) => {
  try {
    const {
      tenantName = "Demo Tenant",
      tenantId = "demo-tenant-" + Date.now(),
    } = req.body;

    // Create tenant
    let tenant = await Tenant.findOne({ tenantId });

    if (!tenant) {
      tenant = new Tenant({
        tenantId,
        name: tenantName,
        email: `admin@${tenantId}.com`,
        primaryColor: "#3b82f6",
        subscription: { plan: "pro", status: "active" },
      });
      await tenant.save();
    }

    // Create demo branding
    let branding = await TenantBranding.findOne({ tenantId });
    if (!branding) {
      branding = new TenantBranding({
        tenantId,
        primaryColor: "#3b82f6",
        secondaryColor: "#e0e7ff",
        logoUrl: null,
        fonts: { primary: "Inter", secondary: "Inter" },
      });
      await branding.save();
    }

    // Create demo admin user
    const adminEmail = `admin@${tenantId}.com`;
    let adminUser = await User.findOne({ tenantId, email: adminEmail });

    if (!adminUser) {
      adminUser = new User({
        tenantId,
        email: adminEmail,
        password: "DemoPassword123!", // Default demo password
        firstName: "Demo",
        lastName: "Admin",
        role: "admin",
        isActive: true,
      });
      await adminUser.save();
    }

    // Create demo regular users
    for (let i = 1; i <= 3; i++) {
      const userEmail = `user${i}@${tenantId}.com`;
      let user = await User.findOne({ tenantId, email: userEmail });

      if (!user) {
        user = new User({
          tenantId,
          email: userEmail,
          password: "DemoPassword123!",
          firstName: `Demo User ${i}`,
          lastName: "User",
          role: "user",
          isActive: true,
        });
        await user.save();
      }

      // Log some sample usage
      for (let j = 0; j < Math.random() * 10 + 5; j++) {
        await UsageLog.create({
          tenantId,
          userId: user._id,
          action: [
            "user_login",
            "dashboard_view",
            "report_view",
            "settings_access",
          ][Math.floor(Math.random() * 4)],
          resource: ["dashboard", "analytics", "users", "settings"][
            Math.floor(Math.random() * 4)
          ],
          details: { timestamp: new Date() },
        });
      }
    }

    // Log admin user actions
    for (let j = 0; j < 15; j++) {
      await UsageLog.create({
        tenantId,
        userId: adminUser._id,
        action: [
          "user_login",
          "user_created",
          "settings_updated",
          "branding_updated",
        ][Math.floor(Math.random() * 4)],
        resource: ["users", "settings", "branding", "analytics"][
          Math.floor(Math.random() * 4)
        ],
        details: { timestamp: new Date() },
      });
    }

    res.status(201).json({
      message: "Demo tenant created successfully",
      tenantId,
      tenantName,
      adminEmail,
      demoPassword: "DemoPassword123!",
      users: [
        { email: adminEmail, role: "admin" },
        { email: `user1@${tenantId}.com`, role: "user" },
        { email: `user2@${tenantId}.com`, role: "user" },
        { email: `user3@${tenantId}.com`, role: "user" },
      ],
      branding: {
        primaryColor: "#3b82f6",
        secondaryColor: "#e0e7ff",
      },
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
