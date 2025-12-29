import express from "express"
import jwt from "jsonwebtoken"
import User from "../models/User.js"
import UsageLog from "../models/UsageLog.js"
import { authenticateToken } from "../middleware/auth.js"

const router = express.Router()

router.post("/register", async (req, res) => {
  try {
    const { email, password, firstName, lastName } = req.body

    if (!email || !password || !firstName || !lastName) {
      return res.status(400).json({ error: "Missing required fields" })
    }

    const existingUser = await User.findOne({
      tenantId: req.tenantId,
      email,
    })

    if (existingUser) {
      return res.status(409).json({ error: "User already exists" })
    }

    const user = new User({
      tenantId: req.tenantId,
      email,
      password,
      firstName,
      lastName,
      role: "user",
    })

    await user.save()

    // Log the action
    await UsageLog.create({
      tenantId: req.tenantId,
      userId: user._id,
      action: "user_registered",
      details: { email },
    })

    res.status(201).json({
      message: "User registered successfully",
      user: user.toJSON(),
    })
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body

    const user = await User.findOne({
      tenantId: req.tenantId,
      email,
    })

    if (!user || !user.isActive) {
      return res.status(401).json({ error: "Invalid credentials" })
    }

    const isPasswordValid = await user.comparePassword(password)
    if (!isPasswordValid) {
      return res.status(401).json({ error: "Invalid credentials" })
    }

    const token = jwt.sign(
      {
        userId: user._id,
        email: user.email,
        tenantId: req.tenantId,
        role: user.role,
      },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRY || "7d" },
    )

    // Update last login and log
    user.lastLogin = new Date()
    await user.save()

    await UsageLog.create({
      tenantId: req.tenantId,
      userId: user._id,
      action: "user_login",
      ipAddress: req.ip,
      userAgent: req.get("user-agent"),
    })

    res.json({
      token,
      user: user.toJSON(),
    })
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

router.post("/logout", authenticateToken, async (req, res) => {
  try {
    await UsageLog.create({
      tenantId: req.tenantId,
      userId: req.user.userId,
      action: "user_logout",
    })

    res.json({ message: "Logged out successfully" })
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

router.get("/me", authenticateToken, async (req, res) => {
  try {
    const user = await User.findById(req.user.userId)
    if (!user) {
      return res.status(404).json({ error: "User not found" })
    }
    res.json(user.toJSON())
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

export default router
