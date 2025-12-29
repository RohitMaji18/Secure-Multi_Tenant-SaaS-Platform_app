import express from "express"
import User from "../models/User.js"
import { authenticateToken, authorizeRole } from "../middleware/auth.js"
import UsageLog from "../models/UsageLog.js"

const router = express.Router()

// Get all users (admin only)
router.get("/", authenticateToken, authorizeRole("admin"), async (req, res) => {
  try {
    const users = await User.find({ tenantId: req.tenantId }).select("-password")
    res.json(users)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

// Create user (admin only)
router.post("/", authenticateToken, authorizeRole("admin"), async (req, res) => {
  try {
    const { email, firstName, lastName, role } = req.body

    const user = new User({
      tenantId: req.tenantId,
      email,
      firstName,
      lastName,
      role: role || "user",
      password: Math.random().toString(36).slice(-8), // Temporary password
    })

    await user.save()

    await UsageLog.create({
      tenantId: req.tenantId,
      userId: req.user.userId,
      action: "user_created",
      resourceId: user._id.toString(),
      details: { email },
    })

    res.status(201).json(user.toJSON())
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

// Update user (admin or self)
router.put("/:userId", authenticateToken, async (req, res) => {
  try {
    const { userId } = req.params
    const { firstName, lastName, role } = req.body

    // Check authorization: admin or updating self
    if (req.user.role !== "admin" && req.user.userId !== userId) {
      return res.status(403).json({ error: "Insufficient permissions" })
    }

    const user = await User.findOne({
      _id: userId,
      tenantId: req.tenantId,
    })

    if (!user) {
      return res.status(404).json({ error: "User not found" })
    }

    if (firstName) user.firstName = firstName
    if (lastName) user.lastName = lastName
    if (role && req.user.role === "admin") user.role = role

    await user.save()

    await UsageLog.create({
      tenantId: req.tenantId,
      userId: req.user.userId,
      action: "user_updated",
      resourceId: userId,
    })

    res.json(user.toJSON())
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

// Deactivate user (admin only)
router.delete("/:userId", authenticateToken, authorizeRole("admin"), async (req, res) => {
  try {
    const user = await User.findOne({
      _id: req.params.userId,
      tenantId: req.tenantId,
    })

    if (!user) {
      return res.status(404).json({ error: "User not found" })
    }

    user.isActive = false
    await user.save()

    await UsageLog.create({
      tenantId: req.tenantId,
      userId: req.user.userId,
      action: "user_deactivated",
      resourceId: req.params.userId,
    })

    res.json({ message: "User deactivated" })
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

export default router
