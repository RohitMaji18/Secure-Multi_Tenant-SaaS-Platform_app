"use client"

import { useState, useEffect } from "react"
import { useAuth } from "../context/AuthContext"
import { useBranding } from "../context/BrandingContext"
import UserList from "../components/UserList"
import BrandingSettings from "../components/BrandingSettings"
import AnalyticsCard from "../components/AnalyticsCard"

const Dashboard = () => {
  const { user, logout, getHeaders, API_URL } = useAuth()
  const { branding } = useBranding()
  const [activeTab, setActiveTab] = useState("overview")
  const [tenantInfo, setTenantInfo] = useState(null)

  useEffect(() => {
    const fetchTenantInfo = async () => {
      try {
        const response = await fetch(`${API_URL}/tenants`, {
          headers: getHeaders(),
        })
        if (response.ok) {
          const data = await response.json()
          setTenantInfo(data.tenant)
        }
      } catch (error) {
        console.error("Failed to fetch tenant info:", error)
      }
    }

    fetchTenantInfo()
  }, [API_URL, getHeaders])

  const handleLogout = async () => {
    await logout()
    window.location.href = "/login"
  }

  return (
    <div className="min-h-screen bg-gray-100">
      <header style={{ backgroundColor: branding.primaryColor }} className="text-white shadow">
        <div className="max-w-7xl mx-auto px-4 py-6 flex justify-between items-center">
          <div>
            {branding.logoUrl && (
              <img src={branding.logoUrl || "/placeholder.svg"} alt="Logo" className="h-8 w-auto inline-block mr-3" />
            )}
            <h1 className="text-2xl font-bold inline-block">{tenantInfo?.name || "SaaS Platform"}</h1>
          </div>
          <div className="flex items-center space-x-4">
            <span className="text-sm">
              {user?.firstName} {user?.lastName}
            </span>
            <button
              onClick={handleLogout}
              className="bg-white bg-opacity-20 hover:bg-opacity-30 px-4 py-2 rounded text-sm"
            >
              Logout
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="bg-white rounded-lg shadow mb-6">
          <div className="border-b border-gray-200">
            <nav className="flex -mb-px" aria-label="Tabs">
              {["overview", "users", "branding", "analytics"].map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`py-4 px-6 border-b-2 font-medium text-sm capitalize transition-colors ${
                    activeTab === tab
                      ? "border-blue-500 text-blue-600"
                      : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
                  }`}
                  style={
                    activeTab === tab ? { borderBottomColor: branding.primaryColor, color: branding.primaryColor } : {}
                  }
                >
                  {tab}
                </button>
              ))}
            </nav>
          </div>

          <div className="p-6">
            {activeTab === "overview" && (
              <div>
                <h2 className="text-xl font-bold mb-4">Welcome, {user?.firstName}!</h2>
                <div className="grid grid-cols-3 gap-4">
                  <div className="bg-gray-50 p-4 rounded">
                    <p className="text-gray-600 text-sm">Tenant ID</p>
                    <p className="text-lg font-semibold">{tenantInfo?.tenantId}</p>
                  </div>
                  <div className="bg-gray-50 p-4 rounded">
                    <p className="text-gray-600 text-sm">Subscription</p>
                    <p className="text-lg font-semibold">{tenantInfo?.subscription?.plan}</p>
                  </div>
                  <div className="bg-gray-50 p-4 rounded">
                    <p className="text-gray-600 text-sm">Status</p>
                    <p className="text-lg font-semibold">{tenantInfo?.subscription?.status}</p>
                  </div>
                </div>
              </div>
            )}

            {activeTab === "users" && user?.role === "admin" && <UserList />}
            {activeTab === "branding" && user?.role === "admin" && <BrandingSettings />}
            {activeTab === "analytics" && user?.role === "admin" && <AnalyticsCard />}

            {activeTab !== "overview" && user?.role !== "admin" && (
              <p className="text-gray-600">You don't have permission to access this section.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default Dashboard
