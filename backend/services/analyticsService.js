import UsageLog from "../models/UsageLog.js"
import AnalyticsReport from "../models/AnalyticsReport.js"
import axios from "axios"

export const generateWeeklyReport = async (tenantId) => {
  try {
    // Get usage data from past 7 days
    const startDate = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
    const endDate = new Date()

    const usageLogs = await UsageLog.find({
      tenantId,
      createdAt: { $gte: startDate, $lte: endDate },
    }).populate("userId", "email firstName lastName")

    // Aggregate statistics
    const totalLogins = usageLogs.filter((log) => log.action === "user_login").length
    const uniqueUsers = new Set(usageLogs.map((log) => log.userId.toString())).size

    // Feature usage breakdown
    const featureUsage = {}
    usageLogs.forEach((log) => {
      if (log.resource) {
        featureUsage[log.resource] = (featureUsage[log.resource] || 0) + 1
      }
    })

    const featureUsageArray = Object.entries(featureUsage)
      .map(([feature, count]) => ({
        featureName: feature,
        usageCount: count,
        percentage: Math.round((count / usageLogs.length) * 100),
      }))
      .sort((a, b) => b.usageCount - a.usageCount)

    // Find most active user
    const userActivity = {}
    usageLogs.forEach((log) => {
      const userId = log.userId?.toString() || "unknown"
      userActivity[userId] = (userActivity[userId] || 0) + 1
    })

    const mostActiveUserId = Object.entries(userActivity).sort((a, b) => b[1] - a[1])[0]?.[0]

    const summary = {
      totalLogins,
      uniqueUsers,
      mostActiveUser: mostActiveUserId,
      totalActions: usageLogs.length,
    }

    // Generate AI insights
    const aiProvider = process.env.OPENAI_API_KEY ? "openai" : "claude"
    const insights = await generateAIInsights(summary, featureUsageArray, aiProvider)

    // Create and save report
    const report = new AnalyticsReport({
      tenantId,
      period: { startDate, endDate },
      summary,
      featureUsage: featureUsageArray,
      insights,
      aiAnalysis: insights.join("\n"),
      generatedBy: aiProvider,
    })

    await report.save()
    return report
  } catch (error) {
    console.error("Error generating weekly report:", error)
    throw error
  }
}

export const generateAIInsights = async (summary, featureUsage, provider) => {
  const prompt = `
Based on the following SaaS platform usage data, provide 3-5 actionable insights:

Summary:
- Total Logins: ${summary.totalLogins}
- Unique Users: ${summary.uniqueUsers}
- Total Actions: ${summary.totalActions}

Feature Usage (Top 5):
${featureUsage
  .slice(0, 5)
  .map((f) => `- ${f.featureName}: ${f.usageCount} uses (${f.percentage}%)`)
  .join("\n")}

Provide insights in the format of bullet points that are actionable and specific to improving user engagement and platform usage.
`

  try {
    if (provider === "openai") {
      const response = await axios.post(
        "https://api.openai.com/v1/chat/completions",
        {
          model: "gpt-4-turbo",
          messages: [{ role: "user", content: prompt }],
          max_tokens: 500,
        },
        {
          headers: {
            Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
            "Content-Type": "application/json",
          },
        },
      )

      const content = response.data.choices[0].message.content
      return content.split("\n").filter((line) => line.trim().startsWith("-"))
    } else if (provider === "claude") {
      const response = await axios.post(
        "https://api.anthropic.com/v1/messages",
        {
          model: "claude-3-opus-20240229",
          max_tokens: 500,
          messages: [{ role: "user", content: prompt }],
        },
        {
          headers: {
            "x-api-key": process.env.CLAUDE_API_KEY,
            "Content-Type": "application/json",
          },
        },
      )

      const content = response.content[0].text
      return content.split("\n").filter((line) => line.trim().startsWith("-"))
    }
  } catch (error) {
    console.error("AI insight generation failed:", error)
    return ["Unable to generate AI insights at this time."]
  }
}

export const getTenantAnalytics = async (tenantId, period = "week") => {
  try {
    const reports = await AnalyticsReport.find({ tenantId }).sort({ createdAt: -1 }).limit(10)

    return reports
  } catch (error) {
    console.error("Error fetching analytics:", error)
    throw error
  }
}
