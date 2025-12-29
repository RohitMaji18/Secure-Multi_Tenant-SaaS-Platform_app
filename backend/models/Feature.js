import mongoose from "mongoose"

const featureSchema = new mongoose.Schema(
  {
    tenantId: {
      type: String,
      required: true,
      index: true,
    },
    name: {
      type: String,
      required: true,
    },
    description: String,
    key: {
      type: String,
      required: true,
    },
    enabled: {
      type: Boolean,
      default: true,
    },
    usageCount: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true },
)

// Ensure unique feature keys per tenant
featureSchema.index({ tenantId: 1, key: 1 }, { unique: true })

export default mongoose.model("Feature", featureSchema)
