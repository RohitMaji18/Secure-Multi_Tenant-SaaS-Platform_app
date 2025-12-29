import cron from "node-cron"
import { generateWeeklyReport } from "../services/analyticsService.js"
import Tenant from "../models/Tenant.js"

// Run every Monday at 8 AM
export const startAnalyticsScheduler = () => {
  cron.schedule("0 8 * * 1", async () => {
    console.log("Running weekly analytics generation...")

    try {
      const tenants = await Tenant.find()

      for (const tenant of tenants) {
        try {
          await generateWeeklyReport(tenant.tenantId)
          console.log(`Generated report for tenant: ${tenant.tenantId}`)
        } catch (error) {
          console.error(`Failed to generate report for ${tenant.tenantId}:`, error)
        }
      }
    } catch (error) {
      console.error("Scheduler error:", error)
    }
  })
}
