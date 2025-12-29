import express from "express"
import multer from "multer"
import TenantBranding from "../models/TenantBranding.js"
import { authenticateToken, authorizeRole } from "../middleware/auth.js"
import { uploadLogoToS3, deleteLogoFromS3 } from "../services/s3Service.js"
import UsageLog from "../models/UsageLog.js"

const router = express.Router()
const upload = multer({ storage: multer.memoryStorage() })

// Upload logo
router.post("/logo", authenticateToken, authorizeRole("admin"), upload.single("logo"), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "No file uploaded" })
    }

    let branding = await TenantBranding.findOne({ tenantId: req.tenantId })
    if (!branding) {
      branding = new TenantBranding({ tenantId: req.tenantId })
    }

    // Delete old logo if exists
    if (branding.logoKey) {
      await deleteLogoFromS3(branding.logoKey)
    }

    // Upload new logo
    const { url, key } = await uploadLogoToS3(req.file.buffer, req.file.originalname, req.tenantId)

    branding.logoUrl = url
    branding.logoKey = key
    await branding.save()

    await UsageLog.create({
      tenantId: req.tenantId,
      userId: req.user.userId,
      action: "logo_uploaded",
      details: { fileName: req.file.originalname },
    })

    res.json({
      message: "Logo uploaded successfully",
      logoUrl: url,
    })
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

// Update branding colors and fonts
router.put("/", authenticateToken, authorizeRole("admin"), async (req, res) => {
  try {
    const { primaryColor, secondaryColor, fonts } = req.body

    let branding = await TenantBranding.findOne({ tenantId: req.tenantId })
    if (!branding) {
      branding = new TenantBranding({ tenantId: req.tenantId })
    }

    if (primaryColor) branding.primaryColor = primaryColor
    if (secondaryColor) branding.secondaryColor = secondaryColor
    if (fonts) branding.fonts = fonts

    await branding.save()

    await UsageLog.create({
      tenantId: req.tenantId,
      userId: req.user.userId,
      action: "branding_updated",
      details: { primaryColor, secondaryColor },
    })

    res.json(branding)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

// Get branding
router.get("/", async (req, res) => {
  try {
    let branding = await TenantBranding.findOne({ tenantId: req.tenantId })

    if (!branding) {
      branding = new TenantBranding({ tenantId: req.tenantId })
      await branding.save()
    }

    res.json(branding)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

export default router
