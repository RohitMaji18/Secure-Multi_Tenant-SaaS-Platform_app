import mongoose from "mongoose"

const analyticsReportSchema = new mongoose.Schema(
  {
    tenantId: {
      type: String,
      required: true,
      index: true,
    },
    period: {
      startDate: Date,
      endDate: Date,
    },
    summary: {
      totalLogins: Number,
      uniqueUsers: Number,
      mostActiveUser: String,
      totalActions: Number,
    },
    featureUsage: [
      {
        featureName: String,
        usageCount: Number,
        percentage: Number,
      },
    ],
    insights: [String],
    aiAnalysis: String,
    generatedBy: {
      type: String,
      enum: ["openai", "claude"],
    },
  },
  { timestamps: true },
)

analyticsReportSchema.index({ tenantId: 1, "period.startDate": -1 })

export default mongoose.model("AnalyticsReport", analyticsReportSchema)
