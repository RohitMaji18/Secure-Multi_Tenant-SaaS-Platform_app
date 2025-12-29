"use client"

import { useState, useEffect } from "react"
import { useAuth } from "../context/AuthContext"

const AnalyticsCard = () => {
  const { getHeaders, API_URL } = useAuth()
  const [analytics, setAnalytics] = useState(null)
  const [loading, setLoading] = useState(true)
  const [generating, setGenerating] = useState(false)

  useEffect(() => {
    fetchAnalytics()
  }, [])

  const fetchAnalytics = async () => {
    try {
      const response = await fetch(`${API_URL}/analytics/summary`, {
        headers: getHeaders(),
      })
      if (response.ok) {
        const data = await response.json()
        setAnalytics(data)
      }
    } catch (error) {
      console.error("Failed to fetch analytics:", error)
    } finally {
      setLoading(false)
    }
  }

  const generateReport = async () => {
    setGenerating(true)
    try {
      const response = await fetch(`${API_URL}/analytics/generate-report`, {
        method: "POST",
        headers: getHeaders(),
      })

      if (response.ok) {
        await fetchAnalytics()
      }
    } catch (error) {
      console.error("Failed to generate report:", error)
    } finally {
      setGenerating(false)
    }
  }

  if (loading) return <div>Loading analytics...</div>

  const report = analytics?.lastReport

  return (
    <div className="space-y-6">
      <button
        onClick={generateReport}
        disabled={generating}
        className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:bg-gray-400"
      >
        {generating ? "Generating..." : "Generate Weekly Report"}
      </button>

      {!report ? (
        <div className="bg-gray-50 p-6 rounded">
          <p className="text-gray-600">No analytics data available yet. Generate a report to get started.</p>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-blue-50 p-4 rounded">
              <p className="text-gray-600 text-sm">Total Logins</p>
              <p className="text-2xl font-bold">{report.summary?.totalLogins || 0}</p>
            </div>
            <div className="bg-green-50 p-4 rounded">
              <p className="text-gray-600 text-sm">Unique Users</p>
              <p className="text-2xl font-bold">{report.summary?.uniqueUsers || 0}</p>
            </div>
            <div className="bg-purple-50 p-4 rounded">
              <p className="text-gray-600 text-sm">Total Actions</p>
              <p className="text-2xl font-bold">{report.summary?.totalActions || 0}</p>
            </div>
            <div className="bg-orange-50 p-4 rounded">
              <p className="text-gray-600 text-sm">Report Date</p>
              <p className="text-sm font-mono">{new Date(report.period?.startDate).toLocaleDateString()}</p>
            </div>
          </div>

          <div className="bg-gray-50 p-4 rounded">
            <h3 className="font-semibold mb-3">Feature Usage</h3>
            <div className="space-y-2">
              {report.featureUsage?.slice(0, 5).map((feature, idx) => (
                <div key={idx} className="flex justify-between items-center">
                  <span className="text-sm">{feature.featureName}</span>
                  <div className="flex items-center gap-2">
                    <div
                      className="bg-blue-200 h-2 rounded flex-1 max-w-xs"
                      style={{ width: `${feature.percentage}%` }}
                    ></div>
                    <span className="text-xs font-mono">{feature.percentage}%</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {report.insights && report.insights.length > 0 && (
            <div className="bg-yellow-50 border border-yellow-200 rounded p-4">
              <h3 className="font-semibold mb-3 text-yellow-900">AI Insights</h3>
              <ul className="space-y-2 text-sm text-yellow-800">
                {report.insights.map((insight, idx) => (
                  <li key={idx} className="flex gap-2">
                    <span className="text-yellow-600">•</span>
                    <span>{insight.replace(/^-\s*/, "")}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

export default AnalyticsCard
