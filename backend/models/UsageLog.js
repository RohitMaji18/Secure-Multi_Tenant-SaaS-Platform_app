import mongoose from "mongoose"

const usageLogSchema = new mongoose.Schema(
  {
    tenantId: {
      type: String,
      required: true,
      index: true,
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    action: {
      type: String,
      required: true,
    },
    resource: String,
    resourceId: String,
    details: mongoose.Schema.Types.Mixed,
    ipAddress: String,
    userAgent: String,
  },
  { timestamps: true },
)

// Compound index for efficient querying per tenant
usageLogSchema.index({ tenantId: 1, createdAt: -1 })
usageLogSchema.index({ tenantId: 1, userId: 1 })

export default mongoose.model("UsageLog", usageLogSchema)
