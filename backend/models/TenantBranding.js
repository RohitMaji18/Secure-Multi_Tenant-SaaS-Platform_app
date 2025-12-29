import mongoose from "mongoose"

const tenantBrandingSchema = new mongoose.Schema(
  {
    tenantId: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    logoUrl: {
      type: String,
      default: null,
    },
    logoKey: {
      type: String,
      default: null,
    },
    primaryColor: {
      type: String,
      default: "#0066cc",
      validate: {
        validator: (v) => /^#[0-9A-F]{6}$/i.test(v),
        message: "Invalid hex color",
      },
    },
    secondaryColor: {
      type: String,
      default: "#f0f0f0",
    },
    fonts: {
      primary: {
        type: String,
        default: "Inter",
      },
      secondary: {
        type: String,
        default: "Inter",
      },
    },
  },
  { timestamps: true },
)

export default mongoose.model("TenantBranding", tenantBrandingSchema)
