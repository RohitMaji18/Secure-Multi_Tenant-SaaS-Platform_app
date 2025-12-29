import express from "express"
import { generateWeeklyReport, getTenantAnalytics } from "../services/analyticsService.js"
import { authenticateToken, authorizeRole } from "../middleware/auth.js"
import UsageLog from "../models/UsageLog.js"
import AnalyticsReport from "../models/AnalyticsReport.js"

const router = express.Router()

// Get analytics summary
router.get("/summary", authenticateToken, authorizeRole("admin"), async (req, res) => {
  try {
    const reports = await getTenantAnalytics(req.tenantId)

    if (reports.length === 0) {
      return res.json({
        message: "No analytics data available yet",
        reports: [],
      })
    }

    res.json({
      lastReport: reports[0],
      recentReports: reports.slice(0, 5),
    })
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

// Get detailed usage logs
router.get("/logs", authenticateToken, authorizeRole("admin"), async (req, res) => {
  try {
    const { days = 7 } = req.query
    const startDate = new Date(Date.now() - days * 24 * 60 * 60 * 1000)

    const logs = await UsageLog.find({
      tenantId: req.tenantId,
      createdAt: { $gte: startDate },
    })
      .populate("userId", "email firstName lastName")
      .sort({ createdAt: -1 })
      .limit(100)

    res.json(logs)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

// Generate weekly report manually
router.post("/generate-report", authenticateToken, authorizeRole("admin"), async (req, res) => {
  try {
    const report = await generateWeeklyReport(req.tenantId)
    res.status(201).json({
      message: "Report generated successfully",
      report,
    })
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

// Get specific report
router.get("/reports/:reportId", authenticateToken, async (req, res) => {
  try {
    const report = await AnalyticsReport.findOne({
      _id: req.params.reportId,
      tenantId: req.tenantId,
    })

    if (!report) {
      return res.status(404).json({ error: "Report not found" })
    }

    res.json(report)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

export default router
